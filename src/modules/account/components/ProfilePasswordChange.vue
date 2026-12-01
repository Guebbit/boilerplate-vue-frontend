<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProfilePasswordChange'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Collapsible live-password-change form: a zod schema built once (with a `superRefine` for the
 * confirm-match check) feeds `useStructureFormValidation`, and the toggle keeps the profile page from opening
 * with three forms visible at once.
 *
 * A rejected submit (e.g. a wrong current password) blocks the form in place
 * (`useBlockingError`) instead of toasting — see docs/understand/request-flow.md. The breach check
 * (`usePasswordBreachCheck`) is advisory only — it never blocks this submit.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { ref, useId, watch, type ComponentPublicInstance } from 'vue';
import { useI18n } from 'vue-i18n';
import { z } from 'zod';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useAccountProfileStore } from '../stores/profile.ts';
import { useAccountSessionsStore } from '../stores/sessions.ts';
import PasswordStrengthMeter from './PasswordStrengthMeter.vue';
import { usersPasswordSchema } from '@/modules/users';
import { usePasswordBreachCheck } from '../composables/use-password-breach-check.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';

/**
 * The live password change: proves the current password, no email round-trip — unlike the reset
 * flow. Collapsed behind a toggle so the profile page does not open with three forms visible at
 * once.
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Changes the visitor's password.
 */
const { changePassword } = useAccountProfileStore();

/**
 * Refetches the device-sessions list after a password change  — a live password change
 * revokes every OTHER session server-side, so the panel showing them would otherwise go stale the
 * moment this form succeeds.
 */
const { fetchSessions } = useAccountSessionsStore();

/**
 * Whether the form below is open. While it is, its errors show instantly.
 */
const showChangePassword = ref(false);

/**
 * The form's id, for the toggle's `aria-controls`.
 */
const passwordFormId = useId();

/**
 * The form element, so `useStructureFormValidation` can focus the first invalid field on submit.
 */
const passwordFormElement = ref<HTMLFormElement>();

/**
 * The toggle button, where focus goes when the form closes under the keyboard.
 */
const toggleButton = ref<ComponentPublicInstance>();

/**
 * Form state, error surface and submit handler, from the toolkit's form validation.
 */
const {
    form: passwordForm,
    formErrors: passwordErrors,
    showFormErrors: showPasswordErrors,
    isSubmitting: isSubmittingPassword,
    handleSubmit: handlePasswordSubmit,
    applyServerErrors,
    resetForm
} = useStructureFormValidation(
    {
        currentPassword: '',
        password: '',
        passwordConfirm: ''
    },
    z
        .object({
            currentPassword: z
                .string()
                .min(1, { error: () => t('profile-page.current-password-required') }),
            password: usersPasswordSchema,
            passwordConfirm: z
                .string()
                .min(1, { error: () => t('users-form.password-confirm-required') })
        })
        // `superRefine` runs at parse time, so this `t()` is already lazy and needs no thunk
        .superRefine(({ passwordConfirm, password }, ctx) => {
            if (passwordConfirm !== password)
                ctx.addIssue({
                    code: 'custom',
                    message: t('users-form.password-dont-match'),
                    path: ['passwordConfirm']
                });
        }),
    {
        formElement: passwordFormElement,
        revalidateOn: locale,
        onInvalid: () => addMessage(t('generic.fix-errors'))
    }
);

/**
 * Advisory breach check for the NEW password field — never a submit gate, see `@module`.
 */
const { breached: passwordBreached, check: checkPasswordBreach } = usePasswordBreachCheck();

// Debounced inside the composable — this fires on every keystroke, the check itself does not.
watch(
    () => passwordForm.value.password,
    (password) => checkPasswordBreach(password)
);

/**
 * This form's own blocked state — a wrong current password or any other failure stays on the
 * form instead of joining the toast queue.
 */
const {
    message: passwordChangeError,
    report: reportPasswordChangeError,
    clear: clearPasswordChangeError
} = useBlockingError();

/**
 * The signed-in person, to tell whether the one who submitted is still here when the answer lands.
 */
const session = useSessionStore();

/**
 * Empties and closes the form: the success path, and the person leaving while it is open (Profile
 * can stay mounted for the next one, with the last one's password still in it). `resetForm` also
 * hides the field and server errors; focus goes to the toggle first so it is not lost with the
 * hidden form.
 */
const closeForm = () => {
    resetForm();
    clearPasswordChangeError();
    if (passwordFormElement.value?.contains(document.activeElement))
        // Narrowing cast: a Vuetify button's root element is the native `<button>`.
        (toggleButton.value?.$el as HTMLElement | undefined)?.focus();
    showChangePassword.value = false;
};

useResetOnViewerChange(closeForm);

/**
 * Submits the password change — the current password is the proof, so a wrong one comes back
 * as a validation error from the API rather than a silent success.
 *
 * @returns A promise resolving once the change settles; success is toasted, a failure blocks the
 *  form in place ({@link passwordChangeError}).
 */
const submitPasswordChange = () =>
    /**
     * `handleSubmit` is the gate: an invalid form shows its messages and focuses the first one
     * rather than sitting behind a button that cannot be pressed.
     */
    handlePasswordSubmit(({ currentPassword, password, passwordConfirm }) => {
        clearPasswordChangeError();
        const asked = session.viewer?.id;
        return changePassword(currentPassword, password, passwordConfirm)
            .then(() => {
                // The change lands, then the person moves during the refetch: nothing to say to B.
                if (session.viewer?.id !== asked) return;
                addMessage(t('profile-page.success-password-change'));
                closeForm();
                /**
                 * Best-effort, and isolated from this form's own error handling below: the change
                 * itself already succeeded, and a failed (or synchronously throwing) refresh here
                 * must only leave the sessions panel stale, never surface as this form's error.
                 */
                Promise.resolve()
                    .then(() => fetchSessions())
                    .catch(() => undefined);
            })
            .catch((error: unknown) => {
                // A late failure of the person who left must not mark the next one's form.
                if (session.viewer?.id !== asked) return;
                applyServerErrors(error, { onUnmapped: () => reportPasswordChangeError(error) });
            });
    });
</script>

<template>
    <v-divider class="my-6" />

    <v-btn
        ref="toggleButton"
        variant="tonal"
        color="secondary"
        data-test="toggle-change-password"
        :aria-expanded="showChangePassword ? 'true' : 'false'"
        :aria-controls="passwordFormId"
        @click="showChangePassword = !showChangePassword"
    >
        {{ t('profile-page.button-change-password') }}
    </v-btn>

    <v-expand-transition>
        <form
            v-show="showChangePassword"
            :id="passwordFormId"
            ref="passwordFormElement"
            novalidate
            class="mt-4"
            @submit.prevent="submitPasswordChange"
        >
            <v-text-field
                v-model="passwordForm.currentPassword"
                type="password"
                autocomplete="current-password"
                data-test="current-password"
                :label="t('profile-page.label-current-password')"
                v-bind="
                    fieldErrorProps(
                        showPasswordErrors ? (passwordErrors.currentPassword ?? []) : []
                    )
                "
                class="mb-2"
            />
            <v-text-field
                v-model="passwordForm.password"
                type="password"
                autocomplete="new-password"
                data-test="new-password"
                :label="t('profile-page.label-password')"
                v-bind="fieldErrorProps(showPasswordErrors ? (passwordErrors.password ?? []) : [])"
                class="mb-2"
            />
            <PasswordStrengthMeter :password="passwordForm.password ?? ''" />
            <!-- Advisory only, never a submit gate — the four password-SET paths remain the
                 actual authority, checked again server-side regardless of this warning. -->
            <v-alert
                v-if="passwordBreached"
                type="warning"
                density="compact"
                variant="tonal"
                class="mb-2"
                data-test="password-breach-warning"
            >
                {{ t('users-form.password-breached-warning') }}
            </v-alert>
            <v-text-field
                v-model="passwordForm.passwordConfirm"
                type="password"
                autocomplete="new-password"
                data-test="new-password-confirm"
                :label="t('profile-page.label-passwordConfirm')"
                v-bind="
                    fieldErrorProps(
                        showPasswordErrors ? (passwordErrors.passwordConfirm ?? []) : []
                    )
                "
            />
            <v-btn
                type="submit"
                color="primary"
                class="mt-2"
                data-test="submit-password-change"
                :loading="isSubmittingPassword"
                :disabled="isSubmittingPassword"
            >
                {{ t('profile-page.button-submit-password') }}
            </v-btn>

            <InlineErrorAlert
                :message="passwordChangeError"
                class="mt-2"
                data-test="password-change-error"
            />
        </form>
    </v-expand-transition>
</template>
