<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'WebhookEditPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Webhook subscription edit page. Loads its own record by route id (see `store.ts`'s
 * `watchSubscription`; a 404 or 403 leaves for the Error page) and exposes a
 * url/description/eventTypes form built on `useStructureFormValidation`. No secret-ring actions
 * and no on/off switch here — those live on the detail page, same split `users` keeps its
 * irreversible/audited actions off the plain field-edit form.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { computed, onMounted, ref } from 'vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { holdWhileSubmitting } from '@/ui/composables/use-hold-while-submitting.ts';
import { useWebhooksStore } from '../store';
import {
    eventOptionProps,
    eventOptions,
    isStreamLocked,
    nextEventChoice,
    shownEventTypes,
    type EventOption
} from '../domain/event-options.ts';
import { useMissingRecord } from '@/infrastructure/utils/use-missing-record.ts';
import { webhookEditSchema } from '../schemas.ts';
import { Calendar, Clock, Hash, Pencil, Webhook } from 'lucide-vue-next';
import ItemDetailLayout from '@/ui/organisms/ItemDetailLayout.vue';
import CardDetail from '@/ui/organisms/CardDetail.vue';
import RecordAsideCard from '@/ui/organisms/RecordAsideCard.vue';
import type { DetailFieldRow } from '@/ui/types.ts';
import ItemDetailHero from '@/ui/organisms/ItemDetailHero.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { formatText, formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { toRequestBody } from '@/infrastructure/utils/forms.ts';
import { absentIs, isAnswered } from '@/infrastructure/utils/errors.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useStaleRecord } from '@/infrastructure/utils/use-stale-record.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';

/**
 * Generic i18n/notifications helpers.
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Subscription id route param.
 */
const { id } = defineProps<{
    id?: string;
}>();

/**
 * Webhooks store actions and event catalogue for the `eventTypes` multiselect.
 */
const { watchSubscription, updateSubscription, fetchEventCatalog } = useWebhooksStore();

/** Reactive event catalogue and the two loading flags. */
const { eventCatalog, loadingEventCatalog, loadingSubscriptions } = storeToRefs(useWebhooksStore());

/**
 * The subscription being edited, read again whenever the route id changes; a missing or forbidden
 * one leaves for the Error page. Taken by its id, not as the store's selection: a read that fails
 * drops the selection, and with it what the form is compared to.
 */
const subscriptionWatch = watchSubscription(() => id, { onError: useMissingRecord() });

const { data: currentSubscription } = subscriptionWatch;

/**
 * Whether it never loaded: a later read that fails leaves the one on screen.
 */
const loadFailed = computed(
    () => !currentSubscription.value && Boolean(subscriptionWatch.error.value)
);

/**
 * Reads the subscription again. Never rejects: the watcher reports the failure (`onError`).
 */
const retryLoad = () => subscriptionWatch.refetch();

// eslint-disable-next-line @typescript-eslint/no-floating-promises -- the read resolves into the composable's error state instead of rejecting
onMounted(() => void fetchEventCatalog());

/**
 * Whether the stored filter names an event the caller may not read: the server refuses a change of
 * url or events then, so both fields lock (a description-only save still works).
 */
const streamLocked = computed(() =>
    isStreamLocked(currentSubscription.value?.eventTypes ?? [], eventCatalog.value)
);

/**
 * Edit form data model.
 */
interface WebhookEditForm {
    url?: string;
    description?: string;
    eventTypes?: string[];
}

/**
 * Toolkit form bindings.
 */
const formElement = ref<HTMLFormElement>();

/**
 * Form state, validation and submission wiring from the shared app-form composable.
 */
const formState = useStructureFormValidation<WebhookEditForm>({}, webhookEditSchema, {
    formElement,
    revalidateOn: locale,
    onInvalid: () => addMessage(t('generic.fix-errors'))
});

const {
    form,
    formErrors,
    showFormErrors,
    isDirty,
    isSubmitting,
    resetForm,
    handleSubmit,
    applyServerErrors
} = formState;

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
 * Warns before a half-typed form is lost to a navigation.
 */
useLeaveGuard(isDirty, () => session.isAuth);

/**
 * The record as the form shows it: what fills the form, and what a save is diffed against, so a
 * `*` stored beside names is not sent back as a change.
 */
const shownSubscription = computed(() => {
    const record = currentSubscription.value;
    return record && { ...record, eventTypes: shownEventTypes(record.eventTypes) };
});

/**
 * Fills the form from the record, and again when the record changes under it, but never over words
 * not saved yet.
 */
const { conflict, saved, refused } = holdWhileSubmitting(
    formState,
    // Typed as the form: its `eventTypes` are the plain strings the select holds.
    (): WebhookEditForm | undefined =>
        shownSubscription.value
            ? {
                  url: shownSubscription.value.url,
                  description: shownSubscription.value.description,
                  eventTypes: shownSubscription.value.eventTypes
              }
            : undefined,
    () => currentSubscription.value?.id,
    // A save thought lost was taken: say so, and drop what its error left on screen.
    () => {
        clearStale();
        clearFormError();
        addMessage(t('webhook-edit-page.success-update'));
    }
);

/**
 * Hero heading.
 *
 * @returns The subscription's URL, the route id while loading, or the generic page title as a
 *  last resort.
 */
const heroTitle = computed(
    () => currentSubscription.value?.url ?? id ?? t('webhook-edit-page.page-title')
);

/**
 * Hero subheading.
 *
 * @returns The subscription's description, or the empty-value glyph when unknown.
 */
const heroDescription = computed(() => formatText(currentSubscription.value?.description));

/**
 * This form's own blocked state — a failed save blocks this specific form, separate from the
 * secret-ring and delete actions on the detail page.
 */
const {
    message: formError,
    report: reportFormError,
    warn: warnFormError,
    clear: clearFormError
} = useBlockingError(() => t('webhook-edit-page.error-save'));

/**
 * Whether the page was left while a save was still travelling.
 */
const pageGone = usePageGone();

/**
 * The subscription changed since it was loaded (a peer edited its events, say): a save answered
 * 412, or a re-read moved a field under unsaved words. "Reload latest" drops those words for the
 * server's copy, read again, which also refreshes the `ETag` the next save sends. A failed read
 * drops nothing: the watcher reports it (`onError`).
 */
const {
    isStale,
    handle: handleStaleSave,
    reloadLatest,
    clear: clearStale
} = useStaleRecord(
    { warn: warnFormError, clear: clearFormError },
    () =>
        subscriptionWatch.refetch().then(() => {
            if (!subscriptionWatch.error.value) resetForm();
        }),
    conflict
);

/**
 * Validates the form and persists the subscription changes.
 *
 * {@link toRequestBody} turns a hand-cleared `description` (Vuetify gives `''`) into the `null`
 * the contract spells "clear" — the raw empty string would be a 422.
 *
 * @returns A promise resolving once the flow settles: a success toast, or the revealed
 *  validation errors when the input is invalid. An API failure blocks the form in place
 *  ({@link formError}). A conflicted form or a missing route id sends nothing.
 */
const submitForm = () => {
    if (conflict.value) return Promise.resolve();
    clearFormError();
    clearStale();
    return handleSubmit(() => {
        if (!id) return;
        const { url, description, eventTypes } = form.value;
        return toRequestBody(
            'UpdateWebhookSubscriptionBody',
            { url, description, eventTypes },
            shownSubscription.value
        )
            .then((body) => updateSubscription(id, body))
            .then(() => {
                saved({ url, description, eventTypes });
                addMessage(t('webhook-edit-page.success-update'));
            });
    }).catch((error: unknown) => {
        // The server said no: nothing of that request was stored.
        if (isAnswered(error) && !absentIs(error, 412, 502, 504)) refused();
        // A page that is gone has no field to put it under.
        if (pageGone()) reportFormError(error);
        else if (!handleStaleSave(error))
            applyServerErrors(error, { onUnmapped: () => reportFormError(error) });
    });
};

/**
 * The rows of the aside summary card: identity and timestamps, formatted for display.
 */
const asideFields = computed<DetailFieldRow[]>(() => [
    { label: t('webhook-target-page.label-id'), value: id, icon: Hash },
    {
        label: t('webhook-target-page.label-created-at'),
        value: formatDateTime(currentSubscription.value?.createdAt),
        icon: Calendar
    },
    {
        label: t('webhook-target-page.label-updated-at'),
        value: formatDateTime(currentSubscription.value?.updatedAt),
        icon: Clock
    }
]);
</script>

<template>
    <div id="webhook-edit-page">
        <ItemDetailLayout accent="secondary" :failed="loadFailed" @retry="retryLoad">
            <template #hero>
                <ItemDetailHero :title="heroTitle" :description="heroDescription" :eyebrow="id">
                    <template #icon><Pencil :size="32" /></template>
                </ItemDetailHero>
            </template>

            <CardDetail :title="t('generic.details')" :subtitle="t('webhook-edit-page.page-title')">
                <form
                    ref="formElement"
                    novalidate
                    class="flex flex-col gap-2"
                    @submit.prevent="submitForm"
                >
                    <fieldset
                        :disabled="loadingSubscriptions"
                        class="m-0 flex min-w-0 flex-col gap-2 border-0 p-0"
                    >
                        <v-text-field
                            v-model="form.url"
                            type="url"
                            data-test="webhook-url"
                            :disabled="streamLocked"
                            :hint="
                                streamLocked ? t('webhook-edit-page.hint-stream-locked') : undefined
                            "
                            :persistent-hint="streamLocked"
                            :label="t('webhook-edit-page.label-url')"
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.url : [])"
                        />
                        <v-text-field
                            v-model="form.description"
                            type="text"
                            data-test="webhook-description"
                            :label="t('webhook-edit-page.label-description')"
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.description : [])"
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
                            :disabled="streamLocked"
                            :loading="loadingEventCatalog"
                            :label="t('webhook-edit-page.label-event-types')"
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.eventTypes : [])"
                            @update:model-value="pickEventTypes"
                        >
                            <!-- "All events" in words is long on a phone: the chip wraps and grows. -->
                            <template #chip="{ props: chipProps }">
                                <v-chip v-bind="chipProps" class="h-auto py-1 whitespace-normal" />
                            </template>
                        </v-select>

                        <div class="flex flex-wrap gap-2">
                            <v-btn
                                type="submit"
                                color="primary"
                                :disabled="isSubmitting || loadingSubscriptions || conflict"
                            >
                                {{ t('webhook-edit-page.button-submit') }}
                            </v-btn>
                            <v-btn variant="tonal" @click="resetForm">
                                {{ t('webhook-edit-page.reset-form') }}
                            </v-btn>
                        </div>

                        <InlineErrorAlert
                            :message="formError"
                            :type="isStale ? 'warning' : 'error'"
                            data-test="webhook-edit-form-error"
                        />
                        <v-btn
                            v-if="isStale"
                            variant="tonal"
                            color="warning"
                            data-test="webhook-reload-latest"
                            :loading="loadingSubscriptions"
                            @click="reloadLatest"
                        >
                            {{ t('generic.action-reload-latest') }}
                        </v-btn>
                    </fieldset>
                </form>
            </CardDetail>

            <template #aside>
                <RecordAsideCard
                    :title="heroTitle"
                    :description="heroDescription"
                    accent="secondary"
                    :fields="asideFields"
                >
                    <template #icon><Webhook :size="28" /></template>
                </RecordAsideCard>
            </template>

            <template #actions>
                <v-btn
                    v-if="id"
                    color="secondary"
                    :to="routerLinkI18n({ name: 'WebhookTarget', params: { id } })"
                >
                    {{ t('webhook-edit-page.button-go-to-details') }}
                </v-btn>
                <v-btn variant="tonal" :to="routerLinkI18n({ name: 'WebhooksList' })">
                    {{ t('webhook-edit-page.button-go-to-list') }}
                </v-btn>
            </template>
        </ItemDetailLayout>
    </div>
</template>
