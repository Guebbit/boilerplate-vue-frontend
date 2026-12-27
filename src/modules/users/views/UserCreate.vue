<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'UserCreatePage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * User-create page. Builds a form on `useStructureFormValidation`, submitting multipart when
 * an avatar is attached and JSON otherwise (the branch itself lives in the
 * users store). There is no password field: a credential is its owner's alone, so the new owner
 * is emailed a link to choose theirs, and the form says so.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { useUsersStore } from '../store';
import { usersSchema } from '../schemas.ts';
import { useRoleOptions } from '../composables/use-role-options.ts';
import { languageOptionsFor } from '@/i18n/language-label.ts';
import { z } from 'zod';
import FormCard from '@/ui/organisms/FormCard.vue';
import FormImageUpload from '@/ui/molecules/FormImageUpload.vue';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { imageUploadSchema } from '@/infrastructure/utils/uploads.ts';
import { useAxiosUploadProgress } from '@/ui/composables/use-axios-upload-progress.ts';

/**
 * Generics
 */
const i18n = useI18n();

/** The translator and the viewing locale; `te` is read off `i18n` inside an arrow. */
const { t, locale } = i18n;

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Router instance, for the navigations this file performs.
 */
const router = useRouter();

/**
 * Users store
 */
const { createUser } = useUsersStore();

/**
 * The server's list of roles the caller may assign, as select items.
 */
const { grantableRoles, roleOptions } = useRoleOptions();

/**
 * Form definition
 */
interface UserCreateForm {
    email?: string;
    username?: string;
    role?: string;
    active?: boolean;
    locale?: string;
    imageUpload?: File;
}

/**
 * Built once: the messages inside are thunks, resolved in the active language at parse time.
 */
const createSchema = usersSchema.pick({ email: true, username: true }).extend({
    role: z.string().optional(),
    active: z.boolean().optional(),
    locale: z.string().optional(),
    imageUpload: imageUploadSchema
});

/**
 * Reference to the mounted `FormCard`, read for its `<form>` element.
 */
const card = ref<InstanceType<typeof FormCard>>();

/**
 * Form state, validation and submission wiring from the shared app-form composable.
 *
 * `active` starts on because the API's `CreateUserRequest.active` defaults to true: the switch
 * shows what an omitted value would do.
 */
const {
    form,
    formErrors,
    showFormErrors: showErrors,
    isDirty,
    isSubmitting,
    handleSubmit,
    applyServerErrors
} = useStructureFormValidation<UserCreateForm>({ active: true }, createSchema, {
    /**
     * The `<form>` lives in `FormCard`; read through a getter so the element is resolved when a
     * failed submit actually needs it, not while the card is still mounting.
     */
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a template ref's Vue SFC instance type (InstanceType<typeof FormCard>), even with `formElement` explicitly exposed via FormCard.vue's own defineExpose
    formElement: () => card.value?.formElement,
    revalidateOn: locale,
    onInvalid: () => addMessage(t('generic.fix-errors'))
});

/**
 * The signed-in viewer's session, read by the leave guard to tell a forced sign-out from a choice.
 */
const session = useSessionStore();

/**
 * Warns before a half-typed form is lost to a navigation; `markSaved` lifts it for a save.
 */
const { markSaved } = useLeaveGuard(isDirty, () => session.isAuth);

/**
 * Avatar upload progress, shown by `FormImageUpload` while the multipart create is in flight.
 */
const { progress: uploadProgress, trackUpload } = useAxiosUploadProgress();

/**
 * The locale select's options: the languages this build can switch to, named in the language
 * currently on screen.
 */
const localeOptions = computed(() =>
    languageOptionsFor(locale.value, { t: (key) => t(key), te: (key) => i18n.te(key) })
);

/**
 * This form's own blocked state — a create that failed blocks the visitor from proceeding past
 * this one submit button, so it renders through {@link InlineErrorAlert} next to it rather than a
 * toast — see docs/understand/request-flow.md.
 */
const {
    message: submitError,
    report: reportSubmitError,
    clear: clearSubmitError
} = useBlockingError(() => t('user-create-page.error-create'));

/**
 * Whether the page was left while the create was still travelling.
 */
const pageGone = usePageGone();

/**
 * Validates the form and creates the user.
 *
 * @returns A promise resolving once the flow settles: on success a toast is
 *  shown and the new user's detail page is opened, unless the person has moved on; on invalid
 *  input the errors are revealed; API failures block the form in place ({@link submitError}).
 */
const submitForm = () => {
    clearSubmitError();
    return handleSubmit(() =>
        trackUpload(form.value.imageUpload, (options) =>
            createUser(
                {
                    email: form.value.email!,
                    username: form.value.username!,
                    role: form.value.role,
                    active: form.value.active,
                    locale: form.value.locale,
                    imageUpload: form.value.imageUpload
                },
                { requestOptions: options }
            )
        ).then((newUser) => {
            if (!newUser) return;
            markSaved();
            addMessage(t('user-create-page.success-create'));
            /** Fire-and-forget: a NavigationFailure must not convert a completed create into an error toast. */
            if (!pageGone())
                // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
                void router.push(
                    routerLinkI18n({ name: 'UserTarget', params: { id: newUser.id } })
                );
        })
    ).catch((error: unknown) => {
        // A page that is gone has no field to put it under.
        if (pageGone()) reportSubmitError(error);
        else applyServerErrors(error, { onUnmapped: () => reportSubmitError(error) });
    });
};
</script>

<template>
    <div id="user-create-page">
        <FormCard
            ref="card"
            :submit-label="t('user-create-page.button-submit')"
            :back-to="{ name: 'UsersList' }"
            :back-label="t('user-create-page.button-go-to-list')"
            :loading="isSubmitting"
            lock-fields
            @submit="submitForm"
        >
            <v-text-field
                v-model="form.email"
                type="email"
                data-test="user-email"
                :label="t('user-create-page.label-email')"
                v-bind="fieldErrorProps(showErrors ? formErrors.email : [])"
                class="mb-2"
            />
            <v-text-field
                v-model="form.username"
                type="text"
                data-test="user-username"
                :label="t('user-create-page.label-username')"
                v-bind="fieldErrorProps(showErrors ? formErrors.username : [])"
                class="mb-2"
            />
            <p class="mb-4 opacity-75" data-test="user-setup-email-note">
                {{ t('user-create-page.note-setup-email') }}
            </p>
            <FormImageUpload
                v-model="form.imageUpload"
                v-bind="fieldErrorProps(showErrors ? formErrors.imageUpload : [])"
                :progress="uploadProgress"
                :disabled="isSubmitting"
                class="mb-4"
            />
            <div class="grid gap-x-4 sm:grid-cols-2">
                <!-- One list, not a free-text field: the server's `grantableRoles`. Hidden when the
                     caller may assign none: the account is then a plain customer. -->
                <v-select
                    v-if="grantableRoles().length > 0"
                    v-model="form.role"
                    :items="roleOptions()"
                    :label="t('user-create-page.label-role')"
                    data-test="user-role"
                />
                <v-select
                    v-model="form.locale"
                    :items="localeOptions"
                    :label="t('user-create-page.label-locale')"
                    data-test="user-locale"
                />
                <v-switch
                    v-model="form.active"
                    :label="t('user-create-page.label-active')"
                    data-test="user-active"
                />
            </div>

            <InlineErrorAlert :message="submitError" data-test="user-create-submit-error" />
        </FormCard>
    </div>
</template>
