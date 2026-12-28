<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'UserEditPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * User-edit page: the admin form — username, role, locale, phone, website and avatar —
 * built on `useStructureFormValidation` (an empty avatar field means "leave as is"), submitting
 * multipart only when a new avatar is attached. There is no email and no password field: a
 * credential is its owner's alone, changed through their own account, never by staff.
 *
 * Each control follows the row's `actions` — the server's answer, permission and role protection
 * together: with no `update` the profile fields are disabled, with no `assignRole` the role is,
 * and the status is two buttons (`activate`, `deactivate`) that show only when the server would
 * accept the move. Status is an action, not a field of the `PATCH`.
 *
 * A role change gets one more gate than the rest: `UserAccessDialog`'s confirm step, opened on
 * Save whenever it differs from the loaded record, before anything is sent. The role is not a
 * field of the `PATCH`: it goes to its own door after the profile has saved (`submitForm`).
 * Deactivating goes through the same dialog, since it logs the account out everywhere.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { useMissingRecord } from '@/infrastructure/utils/use-missing-record.ts';
import { computed, ref } from 'vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { holdWhileSubmitting } from '@/ui/composables/use-hold-while-submitting.ts';
import { useAxiosUploadProgress } from '@/ui/composables/use-axios-upload-progress.ts';
import { useUsersStore } from '../store';
import { useUserAccessDialog } from '../composables/use-user-access-dialog.ts';
import { useUserSummary } from '../composables/use-user-summary.ts';
import { usersSchema } from '../schemas.ts';
import { useRoleOptions } from '../composables/use-role-options.ts';
import { languageOptionsFor } from '@/i18n/language-label.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { z } from 'zod';
import { Calendar, Clock, Hash, Pencil, User } from 'lucide-vue-next';
import FormImageUpload from '@/ui/molecules/FormImageUpload.vue';
import ItemDetailLayout from '@/ui/organisms/ItemDetailLayout.vue';
import CardDetail from '@/ui/organisms/CardDetail.vue';
import RecordAsideCard from '@/ui/organisms/RecordAsideCard.vue';
import type { DetailFieldRow } from '@/ui/types.ts';
import ItemDetailHero from '@/ui/organisms/ItemDetailHero.vue';
import CardMaterialStat from '@/ui/organisms/CardMaterialStat.vue';
import UserAccessDialog from '../components/UserAccessDialog.vue';
import { EMPTY_VALUE, formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { toRequestBody } from '@/infrastructure/utils/forms.ts';
import { absentIs, isAnswered } from '@/infrastructure/utils/errors.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import { useStaleRecord } from '@/infrastructure/utils/use-stale-record.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { imageUploadSchema } from '@/infrastructure/utils/uploads.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useDialogStore } from '@/ui/dialog.ts';

/**
 * Generic i18n/notifications helpers.
 */
const i18n = useI18n();

/** The translator and the viewing locale; `te` is read off `i18n` inside an arrow. */
const { t, locale } = i18n;

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * User id route param.
 */
const { id } = defineProps<{
    id?: string;
}>();

/**
 * User store APIs and references.
 */
const { watchUser, updateUser, activateUser, deactivateUser, applyAccessChange } = useUsersStore();

/**
 * Whether a call is in flight.
 */
const { loading } = storeToRefs(useUsersStore());

/**
 * What a 404 or 403 on the routed record does: the Error page, not a page left on its placeholders.
 */
const onMissingRecord = useMissingRecord();

/**
 * The user being edited, read again at every opening and whenever the route id changes. Taken by
 * its id, not as the store's selection: a read that fails drops the selection, and with it what the
 * form is compared to.
 */
const userWatch = watchUser(() => id, {
    onError: onMissingRecord,
    // A list row or a create's answer has no version: this read brings text and ETag together.
    staleTime: 0
});

const { data: currentUser } = userWatch;

/**
 * Whether the account never loaded: a later read that fails leaves the one on screen.
 */
const loadFailed = computed(() => !currentUser.value && Boolean(userWatch.error.value));

/**
 * Reads the account again. Never rejects: the watcher reports the failure (`onError`).
 */
const retryLoad = () => userWatch.refetch();

/**
 * Edit form data model — every editable field the record has: the row/detail
 * `UserAccessDialog` shortcuts are conveniences on top of this form, never a replacement for it.
 */
interface UserEditForm {
    username?: string;
    role?: string;
    locale?: string;
    phone?: string;
    website?: string;
    imageUpload?: File;
}

/**
 * Validation schema of the edit form, where the avatar is an optional replacement (an empty
 * field means "leave it as it is"). `username`/`phone`/`website` are picked
 * from `usersSchema` rather than re-declared, so this form's rules cannot drift from the create
 * form's; `role` is re-declared plain (`usersSchema`'s own is `nullish`, one shade
 * looser than this form's `string | undefined` needs) and `locale` has no field rule to share (a
 * closed set of codes, enforced by the select's own options, not by string validation).
 *
 * Built once. Its messages are thunks resolved at parse time, so it speaks the active language
 * without being rebuilt — see `../schemas.ts`.
 */
const editSchema = usersSchema.pick({ username: true, phone: true, website: true }).extend({
    role: z.string().optional(),
    locale: z.string().optional(),
    imageUpload: imageUploadSchema
});

/**
 * Toolkit form bindings.
 */
const formElement = ref<HTMLFormElement>();

/**
 * Form state, validation and submission wiring from the shared app-form composable.
 */
const formState = useStructureFormValidation<UserEditForm>({}, editSchema, {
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
 * Warns before a half-typed form is lost to a navigation.
 */
useLeaveGuard(isDirty, () => session.isAuth);

/**
 * Avatar upload progress, shown by `FormImageUpload` while a multipart save is in flight.
 */
const { progress: uploadProgress, trackUpload } = useAxiosUploadProgress();

/**
 * Fills the form from the record, and again when the record changes under it, but never over words
 * not saved yet. `role` falls back to `''` (the record's own least-privileged default) rather than
 * `undefined`, so `roleChanged` in `submitForm` compares against a concrete baseline instead of two
 * `undefined`s that would always look equal.
 */
const { conflict, saved, refused } = holdWhileSubmitting(
    formState,
    () =>
        currentUser.value
            ? {
                  username: currentUser.value.username,
                  role: currentUser.value.role ?? '',
                  locale: currentUser.value.locale ?? undefined,
                  phone: currentUser.value.phone ?? undefined,
                  website: currentUser.value.website ?? undefined
              }
            : undefined,
    () => currentUser.value?.id,
    // A save thought lost was taken: say so, and drop what its error left on screen.
    () => {
        clearStale();
        clearSubmitError();
        addMessage(t('user-edit-page.success-update'));
    }
);

/**
 * What the signed-in admin may do to THIS account — the row's `actions`. Absent (still loading)
 * reads as nothing allowed, so no control flickers on before the answer is in.
 */
const rowActions = computed(() => currentUser.value?.actions);

/**
 * The signed-in admin's own session, for the leave guard.
 */
const session = useSessionStore();

/**
 * The server's list of roles the caller may assign, as select items.
 */
const { grantableRoles, roleOptions } = useRoleOptions();

/**
 * Whether the role select is offered: the server says the role may be changed on this account
 * (`assignRole`), and the caller may assign at least one role at all.
 */
const canEditRole = computed(() => !!rowActions.value?.assignRole && grantableRoles().length > 0);

/**
 * The locale select's options: the languages this build can switch to.
 */
const localeOptions = computed(() =>
    languageOptionsFor(locale.value, { t: (key) => t(key), te: (key) => i18n.te(key) })
);

/**
 * `UserAccessDialog`'s open state and target, plus the promise-returning `request()` this page's
 * Save button awaits when the role changed, and the Deactivate button always — see
 * `use-user-access-dialog.ts`. Every request here passes `skipPicker: true`: the values were
 * already chosen above, so the dialog only needs to run its confirm step.
 */
const {
    isOpen: accessDialogOpen,
    target: accessDialogTarget,
    options: accessDialogOptions,
    request: requestAccessConfirmation,
    confirm: confirmAccessChange,
    cancel: cancelAccessChange
} = useUserAccessDialog();

/**
 * Hero heading and subheading, role and status chip labels for the routed user.
 */
const { heroTitle, heroDescription, userRole, userStatus } = useUserSummary(
    currentUser,
    () => id,
    'user-edit-page.page-title'
);

/**
 * This form's own blocked state — a save that failed blocks the visitor from proceeding past this
 * one submit button, so it renders through {@link InlineErrorAlert} next to it rather than a toast
 * — see docs/understand/request-flow.md.
 */
const {
    message: submitError,
    report: reportSubmitError,
    warn: warnSubmit,
    clear: clearSubmitError
} = useBlockingError();

/**
 * The user changed since it was loaded: a save answered 412, or a re-read moved a field under
 * unsaved words. "Reload latest" drops those words for the server's copy, read again, which also
 * refreshes the `ETag` the next save sends (`infrastructure/http/etag.ts`). A failed read drops
 * nothing: the watcher reports it (`onError`).
 */
const {
    isStale,
    handle: handleStaleSave,
    reloadLatest,
    clear: clearStale
} = useStaleRecord(
    { warn: warnSubmit, clear: clearSubmitError },
    () =>
        userWatch.refetch().then(() => {
            if (!userWatch.error.value) resetForm();
        }),
    conflict
);

/**
 * Whether the page was left while a write was still travelling.
 */
const pageGone = usePageGone();

/**
 * Sends one user's `PATCH`, with the picked image when there is one, behind the upload bar.
 *
 * @param userId - The routed user.
 * @param body - The merging `PATCH` body.
 * @param imageUpload - The picked replacement image, when there is one.
 * @returns The store's update promise.
 */
const sendUserUpdate = (
    userId: string,
    body: Omit<Parameters<typeof updateUser>[1], 'imageUpload'>,
    imageUpload?: File
) =>
    trackUpload(imageUpload, (options) =>
        updateUser(userId, { ...body, imageUpload }, { requestOptions: options })
    );

/**
 * After a save: the record is the form's new start, and the served `imageUrl` is back in it, so the
 * local File has done its job — holding it would re-upload the same bytes on the next save.
 *
 * @param sent - The form's values as they were sent.
 */
const onUserSaved = (sent: Omit<UserEditForm, 'imageUpload'>) => {
    form.value.imageUpload = undefined;
    saved(sent);
    addMessage(t('user-edit-page.success-update'));
};

/**
 * Validates the form and persists the user changes.
 *
 * A `role` that differs from the loaded record goes through `UserAccessDialog`'s confirm step
 * first — cancelling it leaves the form exactly as it was, still editable, nothing sent.
 * Confirmed, the profile `PATCH` goes first (skipped when no profile field or image changed), then
 * the role door: `assign-role`, or `revoke-role` for the empty "no staff role" choice. An unchanged
 * role never reaches the door, so an editor who may not assign roles can still save the profile.
 * A page left before the door is reached sends no role, and says so.
 *
 * @returns A promise resolving once the flow settles: a success toast, or the
 *  revealed validation errors when the input is invalid. API failures block the form in place
 *  ({@link submitError}). A conflicted form, or a missing route id or record, sends nothing.
 */
const submitForm = () => {
    if (conflict.value) return Promise.resolve();
    // Read at the press: the route may move on while the question or a write is held.
    const userId = id;
    clearSubmitError();
    clearStale();
    // What a failure told after leaving names: the step under way, as earlier ones are stored.
    let failedText = t('user-edit-page.error-save');
    return handleSubmit(() => {
        const target = currentUser.value;
        if (!userId || !target) return;
        const { username, role, locale, phone, website, imageUpload } = form.value;

        const roleChanged = role !== (target.role ?? '');

        const accepted = roleChanged
            ? requestAccessConfirmation(
                  {
                      id: userId,
                      name: target.username,
                      role: target.role,
                      active: target.active,
                      actions: target.actions
                  },
                  { skipPicker: true, chosenRole: role }
              ).then((result) => !!result)
            : Promise.resolve(true);

        return accepted.then((wasAccepted) => {
            // Nothing was sent, but the press was noted as one.
            if (!wasAccepted) {
                refused();
                return;
            }
            /**
             * The loaded record is the baseline: only what the admin changed is sent, and an
             * emptied locale/phone/website becomes `null` (clear) rather than a 422-bound `''`.
             */
            return toRequestBody('UpdateUserByIdBody', { username, locale, phone, website }, target)
                .then((body) =>
                    Object.keys(body).length === 0 && !imageUpload
                        ? undefined
                        : sendUserUpdate(userId, body, imageUpload).then(() => {
                              // Stored, whatever the role door answers: not to be sent again.
                              form.value.imageUpload = undefined;
                              saved({ username, locale, phone, website });
                          })
                )
                .then(() => {
                    // Left since the press: the role is part of what they agreed to lose.
                    if (roleChanged && pageGone()) {
                        warnSubmit(t('user-edit-page.warning-role-not-sent'));
                        return;
                    }
                    if (roleChanged) failedText = t('user-target-page.error-access');
                    return (
                        roleChanged
                            ? applyAccessChange(userId, { role: role || null })
                            : Promise.resolve()
                    ).then(() => onUserSaved({ username, role, locale, phone, website }));
                });
        });
    }).catch((error: unknown) => {
        // The server said no: nothing of that request was stored.
        if (isAnswered(error) && !absentIs(error, 412, 502, 504)) refused();
        // A page that is gone has no field to put it under.
        if (pageGone()) reportSubmitError(error, failedText);
        else if (!handleStaleSave(error))
            applyServerErrors(error, { onUnmapped: () => reportSubmitError(error) });
    });
};

/**
 * Removes the account's picture after confirmation: `imageUrl: null` is what the API reads as
 * "remove it", the same door the owner's own remove uses. A refusal (403, 412) shows in place.
 *
 * @returns A promise settling once the dialog closes and, if accepted, the call has finished.
 */
const handleRemoveAvatar = singleFlight(() => {
    const userId = id;
    if (!userId) return Promise.resolve();
    return useDialogStore()
        .confirm({ message: t('user-edit-page.avatar-confirm-remove'), color: 'error' })
        .then((accepted) => {
            if (!accepted) return;
            // A conflict still standing keeps its warning and "Reload latest": Save stays locked.
            if (!conflict.value) {
                clearSubmitError();
                clearStale();
            }
            return updateUser(userId, { imageUrl: null })
                .then(() => addMessage(t('user-edit-page.avatar-success-remove')))
                .catch((error: unknown) => {
                    if (!handleStaleSave(error)) reportSubmitError(error);
                });
        });
});

/**
 * Activates the account — no confirm step: it only lets the owner sign in again.
 *
 * @returns A promise settling once the call has finished; a failure blocks the form in place.
 */
const handleActivate = () => {
    if (!id) return Promise.resolve();
    if (!conflict.value) clearSubmitError();
    return activateUser(id)
        .then(() => addMessage(t('user-edit-page.success-activate')))
        .catch((error: unknown) => reportSubmitError(error));
};

/**
 * Deactivates the account after `UserAccessDialog`'s confirm step, which says it ends every
 * session the account holds.
 *
 * @returns A promise settling once the dialog closes and, if accepted, the call has finished; a
 *  failure blocks the form in place.
 */
const handleDeactivate = () => {
    const userId = id;
    const target = currentUser.value;
    if (!userId || !target) return Promise.resolve();
    if (!conflict.value) clearSubmitError();
    return requestAccessConfirmation(
        {
            id: userId,
            name: target.username,
            role: target.role,
            active: target.active,
            actions: target.actions
        },
        { skipPicker: true, chosenActive: false }
    ).then((result) =>
        result
            ? deactivateUser(userId)
                  .then(() => addMessage(t('user-edit-page.success-deactivate')))
                  .catch((error: unknown) =>
                      // Once the page is gone, the toast has to name the action.
                      reportSubmitError(
                          error,
                          pageGone() ? t('user-edit-page.error-deactivate') : undefined
                      )
                  )
            : undefined
    );
};

/**
 * The rows of the aside summary card: identity and timestamps, formatted for display.
 */
const asideFields = computed<DetailFieldRow[]>(() => [
    { label: t('user-target-page.label-id'), value: id, icon: Hash },
    {
        label: t('user-target-page.label-created-at'),
        value: formatDateTime(currentUser.value?.createdAt),
        icon: Calendar
    },
    {
        label: t('user-target-page.label-updated-at'),
        value: formatDateTime(currentUser.value?.updatedAt),
        icon: Clock
    }
]);
</script>

<template>
    <div id="user-edit-page">
        <ItemDetailLayout accent="secondary" :failed="loadFailed" @retry="retryLoad">
            <template #hero>
                <ItemDetailHero :title="heroTitle" :description="heroDescription" :eyebrow="id">
                    <template #icon><Pencil :size="32" /></template>
                </ItemDetailHero>
            </template>

            <template #stats>
                <CardMaterialStat
                    :title="t('user-target-page.label-id')"
                    :value="id ?? EMPTY_VALUE"
                />
                <CardMaterialStat
                    :title="t('user-target-page.label-role')"
                    :value="userRole"
                    accent="secondary"
                />
                <CardMaterialStat
                    :title="t('user-target-page.label-active')"
                    :value="userStatus"
                    accent="tertiary"
                />
            </template>

            <CardDetail :title="t('generic.details')" :subtitle="t('user-edit-page.page-title')">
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
                            v-model="form.username"
                            type="text"
                            data-test="user-edit-username"
                            :label="t('user-edit-page.label-username')"
                            :disabled="!rowActions?.update"
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.username : [])"
                        />
                        <v-text-field
                            v-model="form.phone"
                            type="tel"
                            autocomplete="tel"
                            data-test="user-edit-phone"
                            :label="t('user-edit-page.label-phone')"
                            :disabled="!rowActions?.update"
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.phone : [])"
                        />
                        <v-text-field
                            v-model="form.website"
                            type="url"
                            autocomplete="url"
                            data-test="user-edit-website"
                            :label="t('user-edit-page.label-website')"
                            :disabled="!rowActions?.update"
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.website : [])"
                        />
                        <v-select
                            v-model="form.locale"
                            :items="localeOptions"
                            data-test="user-edit-locale"
                            :label="t('user-edit-page.label-locale')"
                            :disabled="!rowActions?.update"
                        />
                        <div class="flex flex-wrap gap-x-8">
                            <!-- One list, not a free-text field: the server's `grantableRoles`, plus the
                             account's current role so the select can still show it. -->
                            <v-select
                                v-model="form.role"
                                :items="roleOptions(currentUser?.role)"
                                data-test="user-edit-role"
                                :label="t('user-edit-page.label-role')"
                                :disabled="!canEditRole"
                            />
                        </div>
                        <div class="flex flex-wrap gap-2">
                            <v-btn
                                v-if="rowActions?.deactivate"
                                variant="tonal"
                                color="error"
                                data-test="user-edit-deactivate"
                                :disabled="isSubmitting || loading"
                                @click="handleDeactivate"
                            >
                                {{ t('user-edit-page.button-deactivate') }}
                            </v-btn>
                            <v-btn
                                v-if="rowActions?.activate"
                                variant="tonal"
                                color="success"
                                data-test="user-edit-activate"
                                :disabled="isSubmitting || loading"
                                @click="handleActivate"
                            >
                                {{ t('user-edit-page.button-activate') }}
                            </v-btn>
                        </div>
                        <FormImageUpload
                            v-model="form.imageUpload"
                            data-test="user-edit-avatar"
                            :current-image-url="currentUser?.imageUrl"
                            v-bind="fieldErrorProps(showFormErrors ? formErrors.imageUpload : [])"
                            :progress="uploadProgress"
                            :disabled="isSubmitting || !rowActions?.update"
                        />
                        <v-btn
                            v-if="currentUser?.imageUrl && rowActions?.update"
                            variant="text"
                            color="error"
                            class="self-start"
                            data-test="user-edit-avatar-remove"
                            :disabled="isSubmitting || loading"
                            @click="handleRemoveAvatar"
                        >
                            {{ t('user-edit-page.avatar-button-remove') }}
                        </v-btn>

                        <InlineErrorAlert
                            :message="submitError"
                            :type="isStale ? 'warning' : 'error'"
                            data-test="user-edit-submit-error"
                        />
                        <v-btn
                            v-if="isStale"
                            variant="tonal"
                            color="warning"
                            data-test="user-edit-reload-latest"
                            :loading="loading"
                            @click="reloadLatest"
                        >
                            {{ t('generic.action-reload-latest') }}
                        </v-btn>

                        <div class="flex flex-wrap gap-2">
                            <v-btn
                                type="submit"
                                color="primary"
                                data-test="user-edit-submit"
                                :disabled="
                                    isSubmitting || loading || conflict || !rowActions?.update
                                "
                            >
                                {{ t('user-edit-page.button-submit') }}
                            </v-btn>
                            <v-btn variant="tonal" @click="resetForm">
                                {{ t('user-edit-page.reset-form') }}
                            </v-btn>
                        </div>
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
                    <template #icon><User :size="28" /></template>
                </RecordAsideCard>
            </template>

            <template #actions>
                <v-btn
                    v-if="id"
                    color="secondary"
                    :to="routerLinkI18n({ name: 'UserTarget', params: { id } })"
                >
                    {{ t('user-edit-page.button-go-to-details') }}
                </v-btn>
                <v-btn variant="tonal" :to="routerLinkI18n({ name: 'UsersList' })">
                    {{ t('user-edit-page.button-go-to-list') }}
                </v-btn>
            </template>
        </ItemDetailLayout>

        <UserAccessDialog
            v-model="accessDialogOpen"
            :target="accessDialogTarget"
            :options="accessDialogOptions"
            @confirm="confirmAccessChange"
            @cancel="cancelAccessChange"
        />
    </div>
</template>
