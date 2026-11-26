<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PaymentPanel'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Order-page panel component: renders the payment form or the payment's fate, delegating the
 * intent/confirm/sync sequence to the payments store.
 */
import { computed, defineAsyncComponent, onMounted, ref, watch, type Component } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { formatCurrency, formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { useSlot } from '@/kernel/slots.ts';
import { withAntibotToken, isAntibotVerificationFailed } from '@/infrastructure/http/antibot.ts';
import { usePaymentsStore } from '../store.ts';
import PaymentStatusChip from './PaymentStatusChip.vue';
import TransferInstructionsPanel from './TransferInstructionsPanel.vue';
import { useAmbientError } from '@/infrastructure/utils/use-ambient-error.ts';

/**
 * The order page's payment corner: the card form while the order is payable and the deployment
 * offers `card`, the payment's fate afterwards, and — between the two — the state a real bank
 * challenge puts a customer in.
 *
 * **There is no card field, and that is the point.** A live provider tokenises the card inside an
 * iframe it owns and hands the browser an opaque reference; a card number reaching this
 * application, let alone its API, is the difference between the light PCI bracket and the heavy
 * one. The provider's widget mounts where `TestCardPicker` stands below — and in a production
 * bundle that picker is not there at all, because its test cards belong to the fake provider that
 * production does not have.
 */
const { orderId, orderPayable, payBy } = defineProps<{
    /**
     * The order this panel pays.
     */
    orderId: string;
    /**
     * The order's own `actions.pay` — whether it is still awaiting payment.
     */
    orderPayable?: boolean;
    /**
     * When the hold behind this order ends — every order that holds stock gets one,
     * card included, not only bank transfer's own `transferInstructions`. Shown here, generically,
     * wherever {@link payable} is true; `TransferInstructionsPanel` still adds its own transfer-
     * specific wording alongside it.
     */
    payBy?: string;
}>();

/**
 * Emitted when the payment settles, so the owning page can reload the order.
 */
const emit = defineEmits<
    /**
     * The money landed and the order's status moved — the parent should re-read it.
     */
    (event: 'paid') => void
>();

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The payments store, held whole: its actions and its `storeToRefs` slice are both read.
 */
const paymentsStore = usePaymentsStore();

/**
 * The order's payment, as the store last fetched it for ANY order, and whether a call is in
 * flight. `payment` below is the guarded read.
 */
const { payment: rawPayment, loading } = storeToRefs(paymentsStore);

/**
 * This panel's own payment, discarding a stale or mismatched record. The store's `payment` is one
 * shared ref: this page component reuses the same panel instance across orders (no remount on a
 * route param change alone, per `OrderTarget.vue`'s `watchOrder`), and a slow response for the PREVIOUS
 * order landing after `orderId` has already moved on must not render as this order's chip.
 */
const payment = computed(() =>
    rawPayment.value?.orderId === orderId ? rawPayment.value : undefined
);

/**
 * The methods this deployment offers, as `GET /payments/methods` last said. Empty until loaded.
 */
const { methods } = storeToRefs(paymentsStore);

/**
 * Whether the deployment takes card payments at all: `card` is listed only once a card provider is
 * configured, so a deployment with none (production, today) shows no card form.
 */
const cardOffered = computed(() => methods.value.some((method) => method.id === 'card'));

/**
 * Whether this build carries the fake provider's test cards: a development server, or an e2e build
 * (`VITE_TEST_CARDS=true`, set by `build:e2e`). Constant at build time — a production build folds
 * it to `false`, which is what lets {@link TestCardPicker} below drop out of the bundle.
 */
const HAS_TEST_CARDS = import.meta.env.DEV || import.meta.env.VITE_TEST_CARDS === 'true';

/**
 * The test-card picker, loaded lazily and only in a build that has test cards. `undefined` in a
 * production bundle: the dynamic import sits in a branch the build proves dead, so its chunk (and
 * every `pm_card_*` reference in it) is never emitted.
 */
const TestCardPicker: Component | undefined = HAS_TEST_CARDS
    ? defineAsyncComponent<Component>(() => import('./TestCardPicker.vue'))
    : undefined;

/**
 * The chosen provider method reference. Whatever the card widget in use writes here: the test-card
 * picker (which picks its own default) in a development or e2e build, a live provider's widget
 * otherwise.
 */
const paymentMethodRef = ref<string>('');

/**
 * The form shows only while paying is possible, and both halves of that are the server's answer.
 *
 * Once a payment record exists its own `actions.pay` decides, because the API already folded the
 * order's status into it — which is what flips the panel the instant money lands, before the
 * parent's re-read of the order comes back. Before any intent exists there is no payment to ask,
 * so the order's `actions.pay` stands in.
 */
const payable = computed(() => (payment.value ? payment.value.actions.pay : orderPayable));

/**
 * Whether the payment is somewhere between submitted and settled — the bank is asking for a
 * challenge, or the provider has not finished. Neither is a failure, and neither is done: the
 * panel offers the next step rather than the form again.
 */
const inFlight = computed(
    () =>
        !payment.value?.nextAction &&
        (payment.value?.status === 'requires_action' || payment.value?.status === 'processing')
);

/**
 * A refund is open on hand-paid money: nobody has confirmed it actually went back. The server's
 * `displayStatus` says a refund is open; the `manual` provider says nobody but an operator can
 * close it. Cancelling, a withdrawal or a received return all leave the payment `succeeded`
 * until then, so the panel must say why.
 */
const refundPending = computed(
    () => payment.value?.displayStatus === 'refund_pending' && payment.value.provider === 'manual'
);

/**
 * A card refund is open: the provider refused it or has not answered, and the sweep retries it.
 * Not the operator's to confirm, so it reads differently from {@link refundPending}.
 */
const cardRefundPending = computed(
    () => payment.value?.displayStatus === 'refund_pending' && payment.value.provider !== 'manual'
);

/**
 * A card refund is owed another way: the provider refused it for good or the bank sent it back, and
 * the buyer has been emailed to agree how they want the money. The server decides, per refund, and
 * sends no reason, so the page cannot (and does not) tell final from retried by itself.
 */
const owedAnotherWay = computed(
    () => payment.value?.refunds.some((refund) => refund.owedAnotherWay) === true
);

/**
 * Announces a settled payment and tells the parent to re-read the order — the one thing both the
 * confirm and the sync do when the money finally lands.
 */
const announceIfSettled = () => {
    if (payment.value?.status !== 'succeeded') return;
    addMessage(t('payments-panel.success'));
    emit('paid');
};

/**
 * This panel's own blocked state — paying and finishing at the provider are two steps of the same
 * one workflow, never shown at once, so both share the one instance rendered next to whichever
 * step is current.
 */
const {
    message: paymentError,
    report: reportPaymentError,
    clear: clearPaymentError
} = useBlockingError();

/**
 * The human-challenge widget, shown only once rung 3 has actually engaged — `paymentDeclineChallengeGate`
 * only mounts `humanChallengeGate` once this account already has a prior decline on this order,
 * never on a first attempt. Whatever the `human-check` slot holds renders there; its `solved`
 * event fills {@link antibotToken}.
 */
const humanChecks = useSlot('human-check');

/**
 * The token the human check emitted, `undefined` until the visitor solves it.
 */
const antibotToken = ref<string>();

/**
 * Whether the last confirm was refused for a missing/invalid challenge token — the signal to show
 * the human check inline instead of the generic blocked-panel message.
 */
const requiresHumanCheck = ref(false);

/**
 * Pays the order with the chosen method, notifies the result, and tells the parent to re-read the
 * order once it actually settles. A decline rejects; an in-flight answer does not, and leaves the
 * panel showing the next step. An `ANTIBOT_VERIFICATION_FAILED` refusal instead reveals
 * the human check, so the visitor solves it and presses "pay" again with the same method.
 */
const submitPayment = () => {
    clearPaymentError();
    return paymentsStore
        .payForOrder(
            orderId,
            paymentMethodRef.value,
            withAntibotToken(requiresHumanCheck.value ? antibotToken.value : undefined)
        )
        .then(() => {
            requiresHumanCheck.value = false;
            announceIfSettled();
        })
        .catch((error: unknown) => {
            if (isAntibotVerificationFailed(error)) {
                requiresHumanCheck.value = true;
                reportPaymentError(error);
                return;
            }
            reportPaymentError(error);
        });
};

/**
 * Reports back that the browser has finished at the provider — a challenge answered, or simply a
 * re-check of something still processing. With a live provider the challenge itself runs in the
 * provider's own frame first; here there is nothing to answer, so the button IS the challenge.
 */
const finishAtProvider = () => {
    if (!payment.value) return Promise.resolve();
    clearPaymentError();
    return paymentsStore
        .finishAtProvider(payment.value.id, payment.value.orderId)
        .then(announceIfSettled)
        .catch((error: unknown) => reportPaymentError(error));
};

/**
 * Toasts a background read's failure; these reads have no form to host an inline error.
 */
const onAmbientError = useAmbientError();

/**
 * Loads the offered methods once, if nothing has yet — the cart's selector may already have.
 */
onMounted(() => {
    if (methods.value.length === 0) paymentsStore.fetchMethods().catch(onAmbientError);
});

/**
 * Fetches the payment on mount AND whenever `orderId` changes — `immediate: true` covers the
 * mount case, the watch covers navigating to a different order without a remount.
 */
watch(
    () => orderId,
    (newOrderId) => paymentsStore.fetchPaymentForOrder(newOrderId).catch(onAmbientError),
    { immediate: true }
);
</script>

<template>
    <v-card class="p-4" data-test="payment-panel">
        <h3 class="mb-2 text-base font-semibold">{{ t('payments-panel.title') }}</h3>

        <!--
            Shown wherever the order is still payable, not only bank transfer's own
            TransferInstructionsPanel — a card order holds stock exactly the same way.
        -->
        <p v-if="payable && payBy" class="mb-3 text-sm opacity-75" data-test="payment-deadline">
            {{ t('payments-panel.label-deadline', { payBy: formatDateTime(payBy) }) }}
        </p>

        <!-- A waiting bank transfer: where to send the money, beside the card form when the buyer may still pay that way. -->
        <TransferInstructionsPanel
            v-if="payment?.nextAction"
            :instructions="payment.nextAction"
            class="mb-3"
        />

        <InlineErrorAlert :message="paymentError" class="mb-3" data-test="payment-panel-error" />

        <!--
            The picker's hint is the field's own `hint`, so it is wired as the field's description
            rather than sitting beside it as a paragraph a reader never connects to the input.
        -->
        <form v-if="payable" novalidate @submit.prevent="submitPayment">
            <template v-if="cardOffered && TestCardPicker">
                <TestCardPicker v-model="paymentMethodRef" :disabled="loading" />
                <template v-if="requiresHumanCheck">
                    <component
                        :is="check"
                        v-for="(check, index) in humanChecks"
                        :key="index"
                        class="mb-3"
                        @solved="antibotToken = $event"
                    />
                </template>
                <v-btn type="submit" color="primary" data-test="payment-submit" :disabled="loading">
                    {{ t('payments-panel.button-pay') }}
                </v-btn>
            </template>
            <!--
                No card on offer, or a build with no card widget: nothing here takes a card, so
                nothing pretends to. The order stays payable by whatever else the shop offers.
            -->
            <p v-else class="m-0 text-sm opacity-75" data-test="payment-card-unavailable">
                {{ t('payments-panel.card-unavailable') }}
            </p>
        </form>

        <template v-else-if="inFlight && payment">
            <div class="mb-3 flex items-center gap-3" data-test="payment-status">
                <v-chip color="info" size="small">
                    {{ t(`payments-panel.status-${payment.status}`) }}
                </v-chip>
                <span class="text-sm">
                    {{ formatCurrency(payment.amount, payment.currency) }}
                </span>
            </div>
            <p class="mb-3 text-sm opacity-75">
                {{ t(`payments-panel.explain-${payment.status}`) }}
            </p>
            <!-- The server's `sync`: only the payer, only while the provider has something to say. -->
            <v-btn
                v-if="payment.actions.sync"
                color="primary"
                data-test="payment-finish"
                :disabled="loading"
                @click="finishAtProvider"
            >
                {{ t('payments-panel.button-finish') }}
            </v-btn>
        </template>

        <template v-else-if="payment">
            <div class="flex items-center gap-3" data-test="payment-summary">
                <PaymentStatusChip :status="payment.displayStatus" />
                <span v-if="payment.cardLast4" class="text-sm opacity-75">
                    {{ t('payments-panel.label-card-ending', { last4: payment.cardLast4 }) }}
                </span>
                <span class="text-sm">
                    {{ formatCurrency(payment.amount, payment.currency) }}
                </span>
            </div>
            <!--
                Offline-only fields: `method` is `card` for anything the provider handled, so this
                only says something new when an admin recorded the money by hand.
            -->
            <p
                v-if="
                    payment.status === 'succeeded' &&
                    payment.method !== 'card' &&
                    !payment.nextAction
                "
                class="mt-2 mb-0 text-sm opacity-75"
                data-test="payment-offline-detail"
            >
                {{ t(`payments-panel.method-offline-${payment.method}`) }}
                <template v-if="payment.reference">
                    — {{ t('payments-panel.label-reference', { reference: payment.reference }) }}
                </template>
            </p>
            <p
                v-if="payment.displayStatus === 'partially_refunded'"
                class="mt-2 mb-0 text-sm"
                data-test="payment-partially-refunded"
            >
                {{
                    t('payments-panel.partially-refunded', {
                        refunded: formatCurrency(payment.amountRefunded, payment.currency),
                        total: formatCurrency(payment.amount, payment.currency)
                    })
                }}
            </p>
            <!-- An open refund wins: a partly returned hand payment is still waiting on the rest. -->
            <p v-if="refundPending" class="mt-2 mb-0 text-sm" data-test="payment-refund-pending">
                {{ t('payments-panel.refund-pending') }}
            </p>
            <p
                v-else-if="owedAnotherWay"
                class="mt-2 mb-0 text-sm"
                data-test="payment-refund-owed-another-way"
            >
                {{ t('payments-panel.refund-owed-another-way') }}
            </p>
            <p
                v-else-if="cardRefundPending"
                class="mt-2 mb-0 text-sm"
                data-test="payment-card-refund-pending"
            >
                {{ t('payments-panel.refund-card-pending') }}
            </p>
            <p
                v-else-if="payment.refunds.some((refund) => refund.settledByHand)"
                class="mt-2 mb-0 text-sm"
                data-test="payment-refunded-by-hand"
            >
                {{ t('payments-panel.refunded-by-hand') }}
            </p>
        </template>

        <p v-else class="m-0 text-sm opacity-75">{{ t('payments-panel.none') }}</p>
    </v-card>
</template>
