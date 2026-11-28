<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'OrderEditPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Order-edit page. Loads one order by route id, exposes an email-only edit form built on
 * `useStructureFormValidation`, and the operator's cancel/refund/override actions — each gated
 * on the `actions` the server attaches to the loaded record. `status` is not a form field: it
 * moves only through the cancel and override actions below.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { useMissingRecord } from '@/infrastructure/utils/use-missing-record.ts';
import { computed, ref } from 'vue';
import { getCurrentLocale } from '@/i18n';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { exclusiveRunner } from '@/infrastructure/http/single-flight.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { holdWhileSubmitting } from '@/ui/composables/use-hold-while-submitting.ts';
import { useOrdersStore } from '../store.ts';
import { ordersSchema } from '../schemas.ts';
import { useOrderHero } from '../composables/use-order-hero.ts';
import {
    useOrderRefund,
    OrderDisputes,
    PaidOutsideFields,
    RecordOfflinePaymentForm
} from '@/modules/payments';
import ShippingAddressForm from '../components/ShippingAddressForm.vue';
import BillingAddressForm from '../components/BillingAddressForm.vue';
import { z } from 'zod';
import type { OrderStatus, PaidOutside } from '@types';
import { isWholeOrder } from '../domain/whole-order.ts';
import { Calendar, Clock, Package, Pencil, ShoppingCart } from 'lucide-vue-next';
import ItemDetailLayout from '@/ui/organisms/ItemDetailLayout.vue';
import CardDetail from '@/ui/organisms/CardDetail.vue';
import RecordAsideCard from '@/ui/organisms/RecordAsideCard.vue';
import type { DetailFieldRow } from '@/ui/types.ts';
import ItemDetailHero from '@/ui/organisms/ItemDetailHero.vue';
import CardMaterialStat from '@/ui/organisms/CardMaterialStat.vue';
import { EMPTY_VALUE, formatDateTime, formatCurrency } from '@/infrastructure/utils/formatters.ts';
import {
    NON_NEGATIVE_DECIMAL,
    compareDecimals,
    normalizeAmount
} from '@/infrastructure/utils/money.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useStaleRecord } from '@/infrastructure/utils/use-stale-record.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';

/**
 * Generic utility hooks.
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Route order id.
 */
const { id } = defineProps<{
    id?: string;
}>();

/**
 * Orders store APIs and references.
 */
const { watchOrder, fetchOrder, updateOrder, cancelOrder, overrideStatus } = useOrdersStore();

/**
 * Correct-status form state, cleared after every submit.
 */
const overrideTo = ref<OrderStatus>();

/** Free-text reason for the status correction. */
const overrideReason = ref('');

/**
 * The override door's own blocked state — its own dedicated select/textarea/button, so it
 * blocks in place rather than joining a toast queue the operator may have looked away from.
 */
const {
    message: overrideError,
    report: reportOverrideError,
    clear: clearOverrideError
} = useBlockingError();

/**
 * Submits the correction. The status/actions refresh comes from the store: `overrideStatus`
 * writes through `updateTarget`, which replaces both the cached record and its query-cache entry
 * — every other page's `watchOrder` reads the new status too, no separate forced fetch needed
 * here.
 *
 * @returns A promise resolving once the correction lands. A missing route id or target status
 *  is a no-op — the submit button is disabled until both are set.
 */
const runOverride = () => {
    if (!id || !overrideTo.value) return Promise.resolve();
    clearOverrideError();
    return overrideStatus(id, overrideTo.value, overrideReason.value)
        .then(() => {
            overrideTo.value = undefined;
            overrideReason.value = '';
            addMessage(t('order-edit-page.override-done'));
        })
        .catch((error: unknown) => reportOverrideError(error));
};

/**
 * The order being displayed, and whether it is in flight.
 */
const { currentOrder, loading } = storeToRefs(useOrdersStore());

/**
 * The order once the whole record is in. A list-seeded row is an `OrderListItem`, a preview with no
 * items, addresses or email: detail-only parts read this and wait for the full read.
 */
const detail = computed(() =>
    currentOrder.value && isWholeOrder(currentOrder.value) ? currentOrder.value : undefined
);

/**
 * The order's own `actions.overrideStatus` — every status `POST /orders/{id}/override-status` would
 * currently accept for this caller. Empty for anyone without `override:Order`, or once the
 * order has left every overridable status — the server's answer, not a locally filtered copy.
 */
const overrideTargets = computed(() => currentOrder.value?.actions.overrideStatus ?? []);

/**
 * Whether the correction door renders at all.
 */
const canOverride = computed(() => overrideTargets.value.length > 0);

/**
 * The select's own options, off {@link overrideTargets} directly — no status this caller could not
 * actually reach is ever offered.
 */
const overrideStatusOptions = computed(() =>
    overrideTargets.value.map((value) => ({ value, label: t(`orders-form.status-${value}`) }))
);

/**
 * The money half of the operator's actions — `payments` answers for it, this page only asks.
 */
const {
    canRefund,
    canRecordLateTransfer,
    settleable,
    refund,
    cancelNotice,
    settle,
    refreshPayment,
    refundLoading
} = useOrderRefund(computed(() => id));

/**
 * The operator's money actions, and whether each is still open.
 *
 * Both halves are the server's answer: the order says whether it can be canceled, the payment
 * whether money can come back. "Cancel and refund" is the two calls, which is why it needs both —
 * and why all three grey out on their own terms rather than on a rule spelled out here.
 */
const canCancel = computed(() => currentOrder.value?.actions.cancel === true);

/**
 * The order's own `actions.correctAddress`: staff may still redirect it (it has an address and
 * nothing has shipped), so the form is never offered for a call the API would refuse.
 */
const canCorrectAddress = computed(() => currentOrder.value?.actions.correctAddress === true);

/**
 * The order's own `actions.correctBilling`: staff may still change who it is invoiced to (any
 * status, until retention erased the order's data), so the form is never offered for a call the
 * API would refuse.
 */
const canCorrectBilling = computed(() => currentOrder.value?.actions.correctBilling === true);

/**
 * Whether both halves of "cancel and refund" are available, which is what the combined
 * button needs.
 */
const canCancelAndRefund = computed(() => canCancel.value && canRefund.value);

/**
 * The session, asked whether recording money is this account's to do: `create:Payment`, which
 * the manager (an order editor, not a payment one) does not hold.
 */
const session = useSessionStore();

/**
 * Whether the operator may record a payment by hand on this order — the order's own
 * `actions.recordPayment` (still awaiting payment, key held, rank reaching the buyer), or the
 * payment's `actions.recordLateTransfer` (a transfer after a cancel) — and the viewer may record a
 * payment at all. An in-flight card charge is a narrower case these flags do not see; the API's
 * own 409 for it surfaces as that form's toast.
 */
const canRecordOffline = computed(
    () =>
        (currentOrder.value?.actions.recordPayment === true || canRecordLateTransfer.value) &&
        session.can('create', 'Payment')
);

/**
 * The offline-payment refresh's own blocked state. The form's own submit failures surface inside
 * `RecordOfflinePaymentForm` itself; this only covers the forced re-fetch that follows a success.
 */
const {
    message: offlinePaymentRefreshError,
    report: reportOfflinePaymentRefreshError,
    clear: clearOfflinePaymentRefreshError
} = useBlockingError();

/**
 * Reloads the order once money has been recorded by hand — its status moved `pending → paid`
 * server-side, which the form's own state does not reflect. Forced: `watchOrder`'s cache still
 * holds the pre-payment record, same as the correction door's own forced re-fetch above.
 */
const onOfflinePaymentRecorded = () => {
    if (!id) return;
    clearOfflinePaymentRefreshError();
    void fetchOrder(id, { forced: true }).catch((error: unknown) =>
        reportOfflinePaymentRefreshError(error)
    );
};

/**
 * Reloads the order once its address was replaced: `actions` (and so the form itself) must read
 * the new record, and the cached copy still holds the old address.
 */
const onAddressCorrected = onOfflinePaymentRecorded;

/**
 * Reloads the order once its billing address was replaced. The invoice is cancelled and reissued by
 * the server off an event, a moment after the answer, so the history and the documents are read
 * again with the order.
 */
const onBillingCorrected = onOfflinePaymentRecorded;

/**
 * The three money-action buttons' own blocked state — cancel-only and cancel-and-refund are the
 * same {@link runCancel} call with a different flag, and refund-only sits in the same "actions"
 * section right beside them, so one blocked state covers all three rather than one per button.
 */
const {
    message: actionsError,
    report: reportActionsError,
    clear: clearActionsError
} = useBlockingError();

/**
 * The gate the three money actions share: these requests carry no `Idempotency-Key`, so a second
 * press while one runs must join it, not reach the server as a second cancel that comes back 409.
 */
const runExclusive = exclusiveRunner();

/**
 * Cancels the order, with or without returning the money. The order re-read is the store's own
 * `updateTarget` write; the payment is a sibling record the order's cache entry knows nothing
 * about, so it needs its own re-read here — otherwise "Refund only" stays enabled on a payment
 * that a `withRefund` cancel already settled.
 *
 * @param withRefund - Whether the money goes back with the cancellation.
 * @returns A promise resolving once the order and its payment are re-read.
 */
const runCancel = (withRefund: boolean) => runExclusive(() => cancelOnce(withRefund));

/**
 * The cancel itself, behind {@link runCancel}'s gate.
 *
 * @param withRefund - Whether the money goes back with the cancellation.
 * @returns A promise resolving once the order and its payment are re-read.
 */
const cancelOnce = (withRefund: boolean) => {
    if (!id) return Promise.resolve();
    clearActionsError();
    return cancelOrder(id, withRefund)
        .then(() =>
            refreshPayment().then(() =>
                withRefund
                    ? addMessage(cancelNotice('order-edit-page.cancel-refund-done'))
                    : addMessage(t('order-edit-page.cancel-done'))
            )
        )
        .catch((error: unknown) => reportActionsError(error));
};

/**
 * The partial-refund field's raw text. Empty means "everything still refundable"; a decimal is a
 * goodwill amount in the payment's own currency.
 */
const refundAmountText = ref('');

/**
 * The partial amount typed, read in the viewer's number format as plain decimal text, or
 * `undefined` for a full refund. The server refuses more places than the currency has.
 */
const refundAmount = computed(
    () => normalizeAmount(refundAmountText.value, getCurrentLocale()) || undefined
);

/**
 * Whether the typed amount is unusable (not a positive decimal) — blocks the refund button and
 * shows the field's error.
 */
const refundAmountInvalid = computed(
    () =>
        refundAmount.value !== undefined &&
        !(
            NON_NEGATIVE_DECIMAL.test(refundAmount.value) &&
            compareDecimals(refundAmount.value, '0') > 0
        )
);

/**
 * Staff's statement that the refund was already paid outside the app (cash, a transfer), or
 * `undefined` for an ordinary refund. Sent with "Refund only" and cleared once it landed.
 */
const paidOutside = ref<PaidOutside>();

/**
 * Returns the money without touching the order's status — all of it, or the typed part. On a
 * hand-paid payment this only opens the refund and {@link runSettle} confirms it, unless
 * {@link paidOutside} says the money is already back.
 *
 * @returns A promise resolving once the payment is re-read, which is what greys the control out.
 */
const runRefund = () => runExclusive(refundOnce);

/**
 * Confirms that one hand-paid refund was returned outside the application, after an explicit
 * question: nothing is sent, so the click is the operator's word.
 *
 * @param refundId - A record from `settleable`.
 * @param amount - Its amount, for the question.
 * @returns A promise resolving once the viewer answered and, if they accepted, the call finished.
 */
const runSettle = (refundId: string, amount: string) =>
    runExclusive(() =>
        useDialogStore()
            .confirm({
                message: t('order-edit-page.confirm-mark-returned', { amount }),
                color: 'error'
            })
            .then((accepted) => {
                if (!accepted) return undefined;
                clearActionsError();
                return settle(refundId).then(() =>
                    addMessage(t('order-edit-page.mark-returned-done'))
                );
            })
            .catch((error: unknown) => reportActionsError(error))
    );

/**
 * The refund itself, behind {@link runRefund}'s gate.
 *
 * @returns A promise resolving once the refund and the re-read are done.
 */
const refundOnce = () => {
    clearActionsError();
    return refund(refundAmount.value, paidOutside.value)
        .then((notice) => {
            refundAmountText.value = '';
            paidOutside.value = undefined;
            if (notice) addMessage(notice.text, notice.type);
        })
        .catch((error: unknown) => reportActionsError(error));
};

/**
 * Order edit form model. `status` is not editable here — it moves only through the cancel and
 * override actions below, never a field on this form. See `boilerplate-node-backend/docs/understand/tactical-ddd.md`.
 */
interface OrderEditForm {
    email?: string;
}

/**
 * Validation schema for order updates. The email rule is `ordersSchema`'s own, so the edit form
 * cannot drift from it; an emptied field reads as "unchanged".
 */
const editSchema = z.object({
    email: z.preprocess((v) => (v === '' ? undefined : v), ordersSchema.shape.email)
});

/**
 * Toolkit-managed form state.
 */
const formElement = ref<HTMLFormElement>();

/**
 * Form state, validation and submission wiring from the shared app-form composable.
 */
const {
    form,
    formErrors,
    showFormErrors,
    isDirty,
    isSubmitting,
    resetForm,
    handleSubmit,
    activateAutoHydrate,
    applyServerErrors
} = useStructureFormValidation<OrderEditForm>({}, editSchema, {
    formElement,
    revalidateOn: locale,
    onInvalid: () => addMessage(t('generic.fix-errors'))
});

/**
 * Warns before a half-typed form is lost to a navigation; `markSaved` lifts it for a save.
 */
const { markSaved } = useLeaveGuard(isDirty, () => session.isAuth);

/**
 * Auto-hydrate the form from the fetched record once it resolves.
 */
activateAutoHydrate(
    holdWhileSubmitting(isSubmitting, () =>
        detail.value ? { email: detail.value.email } : undefined
    )
);

/**
 * Hero heading, subheading and translated status.
 */
const { heroTitle, heroDescription, orderStatus } = useOrderHero(
    currentOrder,
    () => id,
    'order-edit-page.page-title'
);

/**
 * The edit form's own blocked state — a failed save blocks this specific form, separate from
 * the operator's action buttons below it.
 */
const {
    message: formError,
    report: reportFormError,
    warn: warnFormError,
    clear: clearFormError
} = useBlockingError();

/**
 * The save came back 412: the order moved since it was loaded (an action, a payment, another
 * operator). "Reload latest" re-reads it past the store's cache, which re-hydrates the form and
 * refreshes the `ETag` the next save sends (`infrastructure/http/etag.ts`).
 */
const {
    isStale,
    handle: handleStaleSave,
    reloadLatest,
    clear: clearStale
} = useStaleRecord({ warn: warnFormError, clear: clearFormError }, () =>
    id ? fetchOrder(id, { forced: true }) : Promise.resolve()
);

/**
 * Validates the form and persists the order changes.
 *
 * Sends `email` only when it actually differs from the loaded record — an unconditional resend
 * is a no-op on the server (`<paired-backend>/src/modules/orders/services/crud.ts`'s `update` merges it either way), but it
 * still writes the document and audits `ORDER_UPDATED` every time staff opens and saves the form
 * without touching anything, the same "diff against the hydrated record" rule the account form
 * follows.
 * @returns A promise resolving once the flow settles: a success toast, or the
 *  revealed validation errors when the input is invalid. An API failure blocks the form in
 *  place ({@link formError}). A missing route id is a no-op.
 */
const submitForm = () => {
    clearFormError();
    clearStale();
    return handleSubmit(() => {
        if (!id) return;
        const email = form.value.email || undefined;
        const changes = email === detail.value?.email ? {} : { email };

        return updateOrder(id, changes).then(() => {
            markSaved();
            addMessage(t('order-edit-page.success-update'));
        });
    }).catch((error) => {
        if (handleStaleSave(error)) return;
        applyServerErrors(error, { onUnmapped: () => reportFormError(error) });
    });
};

/**
 * What a 404 or 403 on the routed record does: the Error page, not a page left on its placeholders.
 */
const onMissingRecord = useMissingRecord();

/**
 * Selects and (re)fetches the order whenever the route id changes. `useOrderRefund` reads the
 * payment on the same id, because the refund controls are a fact about money the order record does
 * not carry.
 */
watchOrder(() => id, { onError: onMissingRecord });

/**
 * The rows of the aside summary card: identity and timestamps, formatted for display.
 */
const asideFields = computed<DetailFieldRow[]>(() => [
    {
        label: t('order-target-page.label-date'),
        value: formatDateTime(currentOrder.value?.createdAt),
        icon: Calendar
    },
    {
        label: t('order-target-page.label-updated-at'),
        value: formatDateTime(detail.value?.updatedAt),
        icon: Clock
    },
    {
        label: t('order-target-page.label-items'),
        value: detail.value?.items.length ?? 0,
        icon: Package
    }
]);
</script>

<template>
    <div id="order-edit-page">
        <ItemDetailLayout accent="tertiary">
            <template #hero>
                <ItemDetailHero :title="heroTitle" :description="heroDescription" :eyebrow="id">
                    <template #icon><Pencil :size="32" /></template>
                </ItemDetailHero>
            </template>

            <template #stats>
                <CardMaterialStat
                    :title="t('order-target-page.label-order-id')"
                    :value="id ?? EMPTY_VALUE"
                />
                <CardMaterialStat
                    :title="t('order-target-page.label-status')"
                    :value="orderStatus"
                    accent="secondary"
                />
                <CardMaterialStat
                    :title="t('order-target-page.label-total')"
                    :value="
                        currentOrder
                            ? formatCurrency(currentOrder.totalPrice, currentOrder.currency)
                            : EMPTY_VALUE
                    "
                    accent="tertiary"
                />
            </template>

            <CardDetail :title="t('generic.details')" :subtitle="t('order-edit-page.page-title')">
                <form
                    ref="formElement"
                    novalidate
                    class="flex flex-col gap-2"
                    @submit.prevent="submitForm"
                >
                    <fieldset
                        :disabled="loading"
                        class="m-0 flex min-w-0 flex-col gap-2 border-0 p-0"
                    >
                        <v-text-field
                            v-model="form.email"
                            data-test="order-edit-email"
                            type="email"
                            :label="t('order-edit-page.label-email')"
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.email : [])"
                        />

                        <div class="flex flex-wrap gap-2">
                            <v-btn
                                type="submit"
                                color="primary"
                                :disabled="isSubmitting || loading"
                            >
                                {{ t('order-edit-page.button-submit') }}
                            </v-btn>
                            <v-btn variant="tonal" @click="resetForm">
                                {{ t('order-edit-page.reset-form') }}
                            </v-btn>
                        </div>

                        <InlineErrorAlert
                            :message="formError"
                            :type="isStale ? 'warning' : 'error'"
                            data-test="order-edit-form-error"
                        />
                        <v-btn
                            v-if="isStale"
                            variant="tonal"
                            color="warning"
                            data-test="order-edit-reload-latest"
                            :loading="loading"
                            @click="reloadLatest"
                        >
                            {{ t('generic.action-reload-latest') }}
                        </v-btn>
                    </fieldset>
                </form>

                <!--
                    Money coming in another way — cash, a transfer — while the order can still
                    reach `paid`, or a transfer landed after its cancel. Own section: it is not a cancel/refund action, and it needs three
                    fields the buttons below have no room for.
                -->
                <div v-if="canRecordOffline && id" class="mt-6 border-t pt-5">
                    <h3 class="text-lg font-semibold">
                        {{ t('order-edit-page.record-offline-title') }}
                    </h3>
                    <p class="mt-1 mb-3 opacity-75">
                        {{ t('order-edit-page.record-offline-hint') }}
                    </p>
                    <RecordOfflinePaymentForm
                        :order-id="id"
                        :late-transfer="canRecordLateTransfer"
                        @recorded="onOfflinePaymentRecorded"
                    />

                    <InlineErrorAlert
                        :message="offlinePaymentRefreshError"
                        class="mt-3"
                        data-test="order-edit-offline-payment-error"
                    />
                </div>

                <!--
                    The operator's three money actions. Each is disabled on the server's own
                    answer — the order's `actions.cancel` and the payment's `actions.refund` —
                    rather than on a rule spelled out here, so a control is never offered for a
                    call the API would refuse.
                -->
                <div class="mt-6 border-t pt-5">
                    <OrderDisputes v-if="id" :order-id="id" />
                    <h3 class="text-lg font-semibold">{{ t('order-edit-page.actions-title') }}</h3>
                    <p class="mt-1 mb-3 opacity-75">{{ t('order-edit-page.actions-hint') }}</p>

                    <v-text-field
                        v-model="refundAmountText"
                        inputmode="decimal"
                        :label="t('order-edit-page.label-refund-amount')"
                        :hint="t('order-edit-page.hint-refund-amount')"
                        v-bind="
                            fieldErrorProps(
                                refundAmountInvalid
                                    ? [t('order-edit-page.error-refund-amount')]
                                    : []
                            )
                        "
                        persistent-hint
                        class="mb-3 max-w-72"
                        data-test="refund-amount"
                    />

                    <!-- Only "Refund only" reads it: "Cancel and refund" still goes to the card. -->
                    <PaidOutsideFields v-model="paidOutside" class="mb-3" />

                    <div class="flex flex-wrap gap-2">
                        <v-btn
                            variant="tonal"
                            color="warning"
                            data-test="button-cancel-only"
                            :disabled="!canCancel || loading"
                            @click="runCancel(false)"
                        >
                            {{ t('order-edit-page.button-cancel-only') }}
                        </v-btn>
                        <v-btn
                            variant="tonal"
                            color="warning"
                            data-test="button-refund-only"
                            :disabled="
                                !canRefund || loading || refundLoading || refundAmountInvalid
                            "
                            @click="runRefund"
                        >
                            {{ t('order-edit-page.button-refund-only') }}
                        </v-btn>
                        <v-btn
                            variant="flat"
                            color="error"
                            data-test="button-cancel-and-refund"
                            :disabled="!canCancelAndRefund || loading"
                            @click="runCancel(true)"
                        >
                            {{ t('order-edit-page.button-cancel-and-refund') }}
                        </v-btn>
                    </div>

                    <!--
                        Hand-paid money opened but not yet confirmed back: one button per record the
                        server names in `actions.settleRefundByHand`. No amount field — the record has its own.
                    -->
                    <div v-if="settleable.length > 0" class="mt-3 flex flex-wrap gap-2">
                        <v-btn
                            v-for="record in settleable"
                            :key="record.id"
                            variant="tonal"
                            color="success"
                            :data-test="`button-mark-returned-${record.id}`"
                            :disabled="loading || refundLoading"
                            @click="
                                runSettle(record.id, formatCurrency(record.amount, record.currency))
                            "
                        >
                            {{
                                t('order-edit-page.button-mark-returned', {
                                    amount: formatCurrency(record.amount, record.currency)
                                })
                            }}
                        </v-btn>
                    </div>

                    <InlineErrorAlert
                        :message="actionsError"
                        class="mt-3"
                        data-test="order-edit-actions-error"
                    />
                </div>

                <!--
                    Staff redirecting an unshipped order: the form a held `incorrect_address`
                    group needs. Offered only on the server's own `actions.correctAddress`.
                -->
                <div v-if="canCorrectAddress && id" class="mt-6 border-t pt-5">
                    <h3 class="text-lg font-semibold">
                        {{ t('order-edit-page.shipping-address-title') }}
                    </h3>
                    <p class="mt-1 mb-3 opacity-75">
                        {{ t('order-edit-page.shipping-address-hint') }}
                    </p>
                    <ShippingAddressForm
                        :key="JSON.stringify(detail?.shippingAddress)"
                        :order-id="id"
                        :address="detail?.shippingAddress"
                        @corrected="onAddressCorrected"
                    />
                </div>

                <!--
                    Staff correcting who the order is invoiced to: an invoice already issued is
                    cancelled and reissued by the server. Offered only on the server's own
                    `actions.correctBilling`.
                -->
                <div v-if="canCorrectBilling && id" class="mt-6 border-t pt-5">
                    <h3 class="text-lg font-semibold">
                        {{ t('order-edit-page.billing-address-title') }}
                    </h3>
                    <p class="mt-1 mb-3 opacity-75">
                        {{ t('order-edit-page.billing-address-hint') }}
                    </p>
                    <BillingAddressForm
                        :key="JSON.stringify(detail?.billingAddress)"
                        :order-id="id"
                        :address="detail?.billingAddress"
                        @corrected="onBillingCorrected"
                    />
                </div>

                <!--
                    The admin-only correction door: PUT /orders/:id carries no status field, so
                    this is the only way onto processing/shipped/delivered outside the ordinary
                    flow. Gated on the `override:Order` permission, not on any order-state
                    flag, since the whole point is bypassing the ordinary rule.
                -->
                <div v-if="canOverride" class="mt-6 border-t pt-5">
                    <h3 class="text-lg font-semibold">{{ t('order-edit-page.override-title') }}</h3>
                    <p class="mt-1 mb-3 opacity-75">{{ t('order-edit-page.override-hint') }}</p>

                    <v-select
                        v-model="overrideTo"
                        data-test="override-status-select"
                        :label="t('order-edit-page.label-status')"
                        :items="overrideStatusOptions"
                        item-title="label"
                        item-value="value"
                    />
                    <v-textarea
                        v-model="overrideReason"
                        data-test="override-reason"
                        :label="t('order-edit-page.label-override-reason')"
                        rows="2"
                    />
                    <v-btn
                        color="warning"
                        variant="flat"
                        data-test="button-override"
                        :disabled="!overrideTo || !overrideReason || loading"
                        @click="runOverride"
                    >
                        {{ t('order-edit-page.button-override') }}
                    </v-btn>

                    <InlineErrorAlert
                        :message="overrideError"
                        class="mt-3"
                        data-test="order-edit-override-error"
                    />
                </div>
            </CardDetail>

            <template #aside>
                <RecordAsideCard
                    :title="heroTitle"
                    :description="heroDescription"
                    accent="tertiary"
                    :fields="asideFields"
                >
                    <template #icon><ShoppingCart :size="28" /></template>
                </RecordAsideCard>
            </template>

            <template #actions>
                <v-btn
                    v-if="id"
                    color="secondary"
                    :to="routerLinkI18n({ name: 'OrderTarget', params: { id } })"
                >
                    {{ t('order-edit-page.button-go-to-details') }}
                </v-btn>
                <v-btn variant="tonal" :to="routerLinkI18n({ name: 'OrdersList' })">
                    {{ t('order-edit-page.button-go-to-list') }}
                </v-btn>
            </template>
        </ItemDetailLayout>
    </div>
</template>
