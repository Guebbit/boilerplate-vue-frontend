<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'WebhookCreatePage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Webhook subscription create page. Builds a form on `useStructureFormValidation`; on success the
 * new secret is held locally and shown through `SecretRevealModal` before the visitor
 * ever reaches the new subscription's detail page — the store itself never caches it, see
 * `store.ts`. An answer with no secret (a repeat) goes to that page at once, with a notice.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { useWebhooksStore } from '../store';
import {
    eventOptionProps,
    eventOptions,
    nextEventChoice,
    type EventOption
} from '../domain/event-options.ts';
import { webhookCreateSchema } from '../schemas.ts';
import FormCard from '@/ui/organisms/FormCard.vue';
import SecretRevealModal from '@/ui/organisms/SecretRevealModal.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import { toRequestBody } from '@/infrastructure/utils/forms.ts';

/**
 * Generics
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Router instance, for the navigation once the reveal modal is dismissed.
 */
const router = useRouter();

/**
 * Webhooks store actions and event catalogue for the `eventTypes` multiselect.
 */
const { createSubscription, fetchEventCatalog } = useWebhooksStore();

/** Reactive event catalogue and its loading flag. */
const { eventCatalog, loadingEventCatalog } = storeToRefs(useWebhooksStore());

// eslint-disable-next-line @typescript-eslint/no-floating-promises -- the read resolves into the composable's error state instead of rejecting
onMounted(() => void fetchEventCatalog());

/**
 * Reference to the mounted `FormCard`, read for its `<form>` element.
 */
const card = ref<InstanceType<typeof FormCard>>();

/**
 * Form state, validation and submission wiring from the shared app-form composable.
 */
const {
    form,
    formErrors,
    showFormErrors: showErrors,
    isDirty,
    isSubmitting,
    handleSubmit,
    applyServerErrors
} = useStructureFormValidation<{ url?: string; description?: string; eventTypes?: string[] }>(
    {},
    webhookCreateSchema,
    {
        /**
         * The `<form>` lives in `FormCard`; read through a getter so the element is resolved when
         * a failed submit actually needs it, not while the card is still mounting.
         */
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a template ref's Vue SFC instance type (InstanceType<typeof FormCard>), even with `formElement` explicitly exposed via FormCard.vue's own defineExpose
        formElement: () => card.value?.formElement,
        revalidateOn: locale,
        onInvalid: () => addMessage(t('generic.fix-errors'))
    }
);

/**
 * The options of the events field, "All events" first.
 */
const options = computed(() => eventOptions(eventCatalog.value));

/**
 * The words of one option: the event's name, or "All events" for `*`.
 *
 * @param entry - an option, or the bare name of a chosen value the catalogue has not brought yet
 */
const eventTitle = (entry: EventOption | string): string => {
    const name = typeof entry === 'string' ? entry : entry.name;
    return name === '*' ? t('webhooks-form.event-types-all') : name;
};

/**
 * Takes a pick from the events field.
 *
 * @param picked - what the select emits
 */
const pickEventTypes = (picked: string[]) => {
    form.value.eventTypes = nextEventChoice(form.value.eventTypes ?? [], picked);
};

/**
 * The signed-in viewer's session, read by the leave guard to tell a forced sign-out from a choice.
 */
const session = useSessionStore();

/**
 * Warns before a half-typed form is lost to a navigation; `markSaved` lifts it for a save.
 */
const { markSaved } = useLeaveGuard(isDirty, () => session.isAuth);

/**
 * The id of the subscription just created, once the reveal modal is on screen — held so `Done`
 * knows where to navigate.
 */
const createdSubscriptionId = ref<string>();

/**
 * The newly minted secret, held only long enough to render the reveal modal. Never sent anywhere
 * but this component; the store's own cache never sees it (`store.ts`'s `createSubscription`).
 */
const revealedSecret = ref<string>();

/**
 * This form's own blocked state — a single dedicated submit, so a failed create blocks it in
 * place rather than joining a toast queue the visitor may have looked away from.
 */
const {
    message: submitError,
    report: reportSubmitError,
    warn: warnSubmit,
    clear: clearSubmitError
} = useBlockingError();

/**
 * Whether the page was left while the secret was still on its way.
 */
const pageGone = usePageGone();

/**
 * Opens a subscription's detail page, without asking about the form left behind.
 *
 * @param id - the one the create answered with
 */
const openSubscription = (id: string) => {
    markSaved();
    /** Fire-and-forget: a NavigationFailure must not convert a completed create into an error toast. */
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
    void router.push(routerLinkI18n({ name: 'WebhookTarget', params: { id } }));
};

/**
 * Validates the form and creates the subscription. On success the secret-reveal modal takes over
 * the page; the visitor is only sent to the new subscription's detail page once they dismiss it.
 * With no secret to show, or no page to show it on, a notice says where it can be read.
 *
 * @returns A promise resolving once the flow settles: on success the reveal modal is shown; on
 *  invalid input the errors are revealed; an API failure blocks the form in place
 *  ({@link submitError}).
 */
const submitForm = () => {
    clearSubmitError();
    return handleSubmit(() =>
        // Create has nothing to clear, so its schema is not nullable: an empty description is omitted.
        toRequestBody('CreateWebhookSubscriptionBody', {
            url: form.value.url,
            description: form.value.description,
            eventTypes: form.value.eventTypes
        })
            .then((body) => createSubscription(body))
            .then((created) => {
                if (!created) return;
                const gone = pageGone();
                if (created.secret && !gone) {
                    createdSubscriptionId.value = created.id;
                    revealedSecret.value = created.secret;
                    return;
                }
                const notice = t('webhook-create-page.secret-not-shown', { url: created.url });
                // With the page gone, `warn` toasts it for the same person only, and nobody moves.
                if (gone) {
                    warnSubmit(notice);
                    return;
                }
                addMessage(notice);
                openSubscription(created.id);
            })
    ).catch((error: unknown) => {
        applyServerErrors(error, { onUnmapped: () => reportSubmitError(error) });
    });
};

/**
 * Leaves the reveal modal and opens the new subscription's detail page.
 */
const handleSecretDone = () => {
    addMessage(t('webhook-create-page.success-create'));
    const id = createdSubscriptionId.value;
    revealedSecret.value = undefined;
    if (id) openSubscription(id);
};
</script>

<template>
    <div id="webhook-create-page">
        <SecretRevealModal
            :secret="revealedSecret"
            :title="t('webhook-secret-modal.title')"
            :intro="t('webhook-secret-modal.intro')"
            @done="handleSecretDone"
        />

        <FormCard
            ref="card"
            :submit-label="t('webhook-create-page.button-submit')"
            :back-to="{ name: 'WebhooksList' }"
            :back-label="t('webhook-create-page.button-go-to-list')"
            :loading="isSubmitting"
            @submit="submitForm"
        >
            <v-text-field
                v-model="form.url"
                type="url"
                data-test="webhook-url"
                :label="t('webhook-create-page.label-url')"
                :hint="t('webhook-create-page.hint-url')"
                persistent-hint
                v-bind="fieldErrorProps(showErrors ? formErrors.url : [])"
                class="mb-4"
            />
            <v-text-field
                v-model="form.description"
                type="text"
                data-test="webhook-description"
                :label="t('webhook-create-page.label-description')"
                v-bind="fieldErrorProps(showErrors ? formErrors.description : [])"
                class="mb-2"
            />
            <v-select
                :model-value="form.eventTypes"
                data-test="webhook-event-types"
                multiple
                chips
                :items="options"
                :item-title="eventTitle"
                item-value="name"
                :item-props="eventOptionProps"
                :loading="loadingEventCatalog"
                :label="t('webhook-create-page.label-event-types')"
                v-bind="fieldErrorProps(showErrors ? formErrors.eventTypes : [])"
                @update:model-value="pickEventTypes"
            >
                <!-- "All events" in words is long on a phone: the chip wraps and grows. -->
                <template #chip="{ props: chipProps }">
                    <v-chip v-bind="chipProps" class="h-auto py-1 whitespace-normal" />
                </template>
            </v-select>

            <InlineErrorAlert :message="submitError" data-test="webhook-create-error" />
        </FormCard>
    </div>
</template>
