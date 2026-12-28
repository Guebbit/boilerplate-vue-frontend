<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'NoteEditPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * In any module: an edit screen shows the cached record at once by route id and reads it again at
 * opening, sends only what changed, and says so when the record moved under it (412, with "reload
 * latest").
 * Here: title, body and a cover; the status is not a field but the server's own moves (Publish
 * saves unsaved words first), and the form is read-only when the row's `actions.update` is false.
 * @see docs/understand/request-flow-strategies.md#conditional-writes
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { Calendar, Clock, NotebookPen, Pencil } from 'lucide-vue-next';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { holdWhileSubmitting } from '@/ui/composables/use-hold-while-submitting.ts';
import { useNoteStore } from '../store';
import { noteFormSchema } from '../schemas.ts';
import { provideNote } from '../provided.ts';
import NoteStatusActions from '../components/NoteStatusActions.vue';
import { useNoteTransition } from '../composables/use-note-transition.ts';
import { useStaleRecord } from '@/infrastructure/utils/use-stale-record.ts';
import { absentIs, isAnswered } from '@/infrastructure/utils/errors.ts';
import ItemDetailLayout from '@/ui/organisms/ItemDetailLayout.vue';
import CardDetail from '@/ui/organisms/CardDetail.vue';
import RecordAsideCard from '@/ui/organisms/RecordAsideCard.vue';
import type { DetailFieldRow } from '@/ui/types.ts';
import ItemDetailHero from '@/ui/organisms/ItemDetailHero.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import FormImageUpload from '@/ui/molecules/FormImageUpload.vue';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { toRequestBody } from '@/infrastructure/utils/forms.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useMissingRecord } from '@/infrastructure/utils/use-missing-record.ts';
import { useAxiosUploadProgress } from '@/ui/composables/use-axios-upload-progress.ts';

/**
 * Generic i18n and notification helpers.
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Route note id.
 */
const { id } = defineProps<{
    id?: string;
}>();

/**
 * Store actions.
 */
const { watchNote, updateNote, setCover, fetchNote } = useNoteStore();

/**
 * Whether the store is busy with the note.
 */
const { loading } = storeToRefs(useNoteStore());

/**
 * What a 404 or 403 on the routed record does: the Error page, not a form left empty.
 */
const onMissingRecord = useMissingRecord();

/**
 * The note being edited, read again at every opening and whenever the route id changes. Taken by
 * its id, not as the store's selection: a read that fails drops the selection, and with it what the
 * form is compared to.
 */
const { data: currentNote, error: loadError } = watchNote(() => id, {
    onError: onMissingRecord,
    // A list row or a create's answer has no version: this read brings text and ETag together.
    staleTime: 0
});

/**
 * Edit form data model.
 */
interface NoteEditForm {
    title?: string;
    body?: string;
    imageUpload?: File;
}

/**
 * The `<form>` element, for focusing the first invalid field.
 */
const formElement = ref<HTMLFormElement>();

/**
 * Form state, validation and submission wiring from the shared form composable.
 */
const formState = useStructureFormValidation<NoteEditForm>({}, noteFormSchema, {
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
 * The signed-in viewer's session, read by the leave guard to tell a forced sign-out from a choice.
 */
const session = useSessionStore();

/**
 * Warns before a half-typed form is lost to a navigation.
 */
useLeaveGuard(isDirty, () => session.isAuth);

/**
 * Whether the last save sent was the first half of "Save and publish": landing without an answer,
 * it was not followed by the publish.
 */
let publishAfterLanding = false;

/**
 * Fills the form from the record, and again when the record changes under it, but never over words
 * not saved yet. A save thought lost and found stored is told as done.
 */
const { conflict, saved, refused } = holdWhileSubmitting(
    formState,
    () =>
        currentNote.value
            ? {
                  title: currentNote.value.title,
                  body: currentNote.value.body
              }
            : undefined,
    () => currentNote.value?.id,
    () => {
        clearStale();
        clearFormError();
        if (publishAfterLanding) warnFormError(t('note-edit-page.error-publish-after-save'));
        else addMessage(t('note-edit-page.success-update'));
    }
);

/**
 * Hero heading.
 *
 * @returns The note's title, the route id while loading, or the page title as a last resort.
 */
const heroTitle = computed(() => currentNote.value?.title ?? id ?? t('note-edit-page.page-title'));

/**
 * Upload progress for the cover, bound to the picker's bar.
 */
const { progress: uploadProgress, trackUpload } = useAxiosUploadProgress();

/**
 * This form's own blocked state: a failed save blocks this form in place.
 */
const {
    message: formError,
    report: reportFormError,
    warn: warnFormError,
    clear: clearFormError
} = useBlockingError(() => t('note-edit-page.error-save'));

/**
 * The note changed since it was loaded: a save answered 412, or a re-read moved a field under
 * unsaved words. "Reload latest" drops those words for the server's copy, read past the cache,
 * which also refreshes the `ETag` the next save sends.
 */
const {
    isStale,
    handle: handleStaleSave,
    reloadLatest,
    clear: clearStale
} = useStaleRecord(
    { warn: warnFormError, clear: clearFormError },
    () => (id ? fetchNote(id, { forced: true }).then(resetForm) : Promise.resolve()),
    conflict
);

/**
 * Whether the server lets this caller edit this row. The route's coarse `meta.can` let them in; the
 * row has the final say, and a read-only caller sees the form disabled and told why.
 *
 * @returns `false` only when the record says so; true while it loads.
 */
const mayEdit = computed(() => currentNote.value?.actions.update !== false);

/**
 * Whether the page was left while a save was still travelling.
 */
const pageGone = usePageGone();

/**
 * Validates the form and saves it: the changed fields as one JSON PATCH, then the cover, if one
 * was picked, as its own upload.
 *
 * `toRequestBody` diffs against the loaded record, so only what the visitor changed is sent.
 *
 * @param thenPublish - Whether the caller publishes once this is saved.
 * @returns Whether it was saved. Invalid input reveals its errors, an API failure blocks the form
 *  in place, and a conflicted form or a missing id sends nothing.
 */
const submitForm = (thenPublish = false): Promise<boolean> => {
    if (conflict.value) return Promise.resolve(false);
    clearFormError();
    clearStale();
    // What to call the failure: the save's own, or the cover's once the text is in.
    let refusalText: string | undefined;
    return handleSubmit(() => {
        if (!id) return;
        publishAfterLanding = thenPublish;
        const { title, body, imageUpload } = form.value;
        return toRequestBody('UpdateNoteByIdBody', { title, body }, currentNote.value).then(
            (changes) =>
                updateNote(id, changes)
                    .then(() => {
                        saved({ title, body });
                        if (!imageUpload) return;
                        if (Object.keys(changes).length > 0)
                            refusalText = t('note-edit-page.error-cover');
                        return trackUpload(imageUpload, (options) =>
                            setCover(id, imageUpload, options)
                        );
                    })
                    .then(() => {
                        /**
                         * The served `imageUrl` is back in the record, so the picked file has done
                         * its job; holding it would only re-upload the same bytes.
                         */
                        form.value.imageUpload = undefined;
                        addMessage(t('note-edit-page.success-update'));
                    })
        );
    }).catch((error: unknown) => {
        // An answer that says what became of it: nothing was stored. A 412 may follow a stored
        // first try, and a gateway's 502 or 504 says nothing.
        if (isAnswered(error) && !absentIs(error, 412, 502, 504)) refused();
        if (refusalText) reportFormError(error, refusalText);
        // A page that is gone has no field to put it under.
        else if (pageGone()) reportFormError(error);
        else if (!handleStaleSave(error))
            applyServerErrors(error, { onUnmapped: () => reportFormError(error) });
        return false;
    });
};

/**
 * The status door: the same composable the detail screen uses. The buttons render the moves the
 * server lists for this caller, so an editor cannot offer what the row would refuse.
 */
const { changeStatus, busy, error: statusError } = useNoteTransition(() => id);

/**
 * Whether "Save and publish" is still saving: the status buttons wait from the press on.
 */
const publishing = ref(false);

/**
 * Publish puts text online, so it saves what is on screen first; a refused save publishes none.
 */
const saveAndPublish = singleFlight(() => {
    publishing.value = true;
    return submitForm(true)
        .then((done) =>
            done ? changeStatus('publish', t('note-edit-page.error-publish-after-save')) : undefined
        )
        .finally(() => {
            publishing.value = false;
        });
});

provideNote({
    note: currentNote,
    busy: computed(() => busy.value ?? (publishing.value ? 'publish' : undefined)),
    unsaved: isDirty,
    locked: conflict,
    changeStatus: (event) =>
        event === 'publish' && isDirty.value ? saveAndPublish() : changeStatus(event)
});

/**
 * Whether the note never loaded: a later read that fails leaves the one on screen.
 */
const loadFailed = computed(() => !currentNote.value && Boolean(loadError.value));

/**
 * Reads the note again, past the cache. Its failure is not reported here: the watcher of the same
 * read already does (`onError`).
 */
const retryLoad = () => (id ? fetchNote(id, { forced: true }).catch(() => undefined) : undefined);

/**
 * The timestamps of the aside summary card, formatted for display.
 */
const asideFields = computed<DetailFieldRow[]>(() => [
    {
        label: t('note-target-page.label-created-at'),
        value: formatDateTime(currentNote.value?.createdAt),
        icon: Calendar
    },
    {
        label: t('note-target-page.label-updated-at'),
        value: formatDateTime(currentNote.value?.updatedAt),
        icon: Clock
    }
]);
</script>

<template>
    <div id="note-edit-page">
        <ItemDetailLayout accent="secondary" :failed="loadFailed" @retry="retryLoad">
            <template #hero>
                <ItemDetailHero :title="heroTitle" description="" :eyebrow="id">
                    <template #icon><Pencil :size="32" /></template>
                </ItemDetailHero>
            </template>

            <CardDetail :title="t('generic.details')" :subtitle="t('note-edit-page.page-title')">
                <form
                    ref="formElement"
                    novalidate
                    class="flex flex-col gap-2"
                    @submit.prevent="submitForm()"
                >
                    <v-alert
                        v-if="!mayEdit"
                        type="info"
                        variant="tonal"
                        class="mb-2"
                        data-test="note-read-only"
                    >
                        {{ t('note-edit-page.read-only') }}
                    </v-alert>
                    <fieldset
                        :disabled="loading || !mayEdit"
                        class="m-0 flex min-w-0 flex-col gap-2 border-0 p-0"
                    >
                        <p class="text-sm opacity-80" data-test="required-note">
                            {{ t('generic.required-note') }}
                        </p>
                        <v-text-field
                            v-model="form.title"
                            type="text"
                            data-test="note-title"
                            required
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.title : [])"
                        >
                            <template #label>
                                {{ t('note-edit-page.label-title') }}
                                <span aria-hidden="true">*</span>
                            </template>
                        </v-text-field>
                        <v-textarea
                            v-model="form.body"
                            data-test="note-body"
                            required
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.body : [])"
                            rows="6"
                        >
                            <template #label>
                                {{ t('note-edit-page.label-body') }}
                                <span aria-hidden="true">*</span>
                            </template>
                        </v-textarea>
                        <FormImageUpload
                            v-model="form.imageUpload"
                            :current-image-url="currentNote?.imageUrl"
                            :label="t('note-edit-page.label-cover')"
                            :progress="uploadProgress"
                            :disabled="isSubmitting"
                            :error-messages="showFormErrors ? formErrors.imageUpload : []"
                            class="mt-2"
                        />

                        <div class="flex flex-wrap gap-2">
                            <v-btn
                                type="submit"
                                color="primary"
                                data-test="note-submit"
                                :disabled="isSubmitting || loading || conflict"
                            >
                                {{ t('note-edit-page.button-submit') }}
                            </v-btn>
                            <v-btn variant="tonal" @click="resetForm">
                                {{ t('note-edit-page.reset-form') }}
                            </v-btn>
                        </div>

                        <InlineErrorAlert
                            :message="formError"
                            :type="isStale ? 'warning' : 'error'"
                            data-test="note-edit-form-error"
                        />
                        <!-- A failed re-read is already told by the watcher's `onError`, as for
                             "Try again": the click only swallows the rejection. -->
                        <v-btn
                            v-if="isStale"
                            variant="tonal"
                            color="warning"
                            data-test="note-reload-latest"
                            :loading="loading"
                            @click="reloadLatest().catch(() => undefined)"
                        >
                            {{ t('generic.action-reload-latest') }}
                        </v-btn>
                    </fieldset>
                </form>
            </CardDetail>

            <template #aside>
                <RecordAsideCard
                    :title="heroTitle"
                    description=""
                    accent="secondary"
                    :fields="asideFields"
                >
                    <template #icon><NotebookPen :size="28" /></template>
                    <div
                        v-if="
                            currentNote?.actions.publish ||
                            currentNote?.actions.archive ||
                            currentNote?.actions.unarchive
                        "
                    >
                        <h3 class="mb-3 text-lg font-semibold">
                            {{ t('note-target-page.section-status') }}
                        </h3>
                        <NoteStatusActions />
                        <InlineErrorAlert
                            :message="statusError"
                            class="mt-3"
                            data-test="note-edit-status-error"
                        />
                    </div>
                </RecordAsideCard>
            </template>
        </ItemDetailLayout>
    </div>
</template>
