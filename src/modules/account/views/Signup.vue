<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'SignupPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Signup form: the zod schema chains a password-confirm `.refine` onto the shared
 * `usersSchema`/`usersPasswordSchema` rules, and a picked avatar is sent as a
 * follow-up `PATCH /account` once signup has opened the session (`POST /account/signup` takes no
 * file), wrapped in `trackUpload` so `FormImageUpload` can show real upload progress. The breach check
 * (`usePasswordBreachCheck`) is advisory only — it never blocks this submit.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import FormCard from '@/ui/organisms/FormCard.vue';
import { ref, watch } from 'vue';
import { z } from 'zod';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { getCookie } from '@guebbit/js-toolkit';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useAxiosUploadProgress } from '@/ui/composables/use-axios-upload-progress.ts';
import { useAccountAuthStore } from '../stores/auth.ts';
import { useCredentialStore } from '../stores/credential.ts';
import OAuthButtons from '../components/OAuthButtons.vue';
import TermsAcceptanceCheckbox from '../components/TermsAcceptanceCheckbox.vue';
import { usePostLoginRedirect } from '../composables/use-post-login-redirect.ts';
import FormImageUpload from '@/ui/molecules/FormImageUpload.vue';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { useSlot } from '@/kernel/slots.ts';
import { usersSchema, usersPasswordSchema } from '@/modules/users';
import { signupPasswordConfirmSchema } from '../schemas.ts';
import { usePasswordBreachCheck } from '../composables/use-password-breach-check.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import { imageUploadSchema } from '@/infrastructure/utils/uploads.ts';
import { useAntibotToken, withAntibotToken } from '@/infrastructure/http/antibot.ts';
import { BROWSER_STORAGE_NAME } from '@/infrastructure/browser-storage.ts';
import { routerLinkI18n } from '@/i18n/router-link.ts';

/**
 * UI logics
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The current route and the router, for the sign-in ending of a sign-up that signed nobody in.
 */
const route = useRoute();

const router = useRouter();

/**
 * Whether the person has left this page by the time the answer lands.
 */
const pageGone = usePageGone();

/**
 * Where a fresh session lands — the same ending both login steps use, so a signup that now
 * carries a session honours `?continue=` exactly as they do.
 */
const { redirectAfterLogin } = usePostLoginRedirect();

/**
 * Form logics
 */
interface UserSignupForm {
    email?: string;
    password?: string;
    passwordConfirm?: string;
    termsAccepted?: boolean;
    analyticsConsent?: boolean;
    imageUpload?: File;
}

/**
 * Built once, with thunked messages so the wording is chosen at parse time — see
 * `@/modules/users/schemas.ts`. `revalidateOn` re-translates errors already on screen.
 */
const signupSchema = usersSchema
    .pick({ email: true })
    .extend({
        password: usersPasswordSchema,
        passwordConfirm: signupPasswordConfirmSchema,
        /**
         * The only required checkbox — the contract's own `enum: [true]` on `termsAccepted`
         * enforces this server-side too, so a client that skipped this refine would still 422.
         */
        termsAccepted: z.boolean().refine((value) => value, {
            error: () => t('signup-page.error-terms-required')
        }),
        // Optional, unlike `termsAccepted`: nothing to refine, unchecked is a legal answer.
        analyticsConsent: z.boolean(),
        imageUpload: imageUploadSchema
    })
    .refine((data) => data.password === data.passwordConfirm, {
        error: () => t('users-form.password-dont-match'),
        path: ['passwordConfirm']
    });

/**
 * Reference to the mounted `FormCard`, read for its `<form>` element.
 */
const card = ref<InstanceType<typeof FormCard>>();

/**
 * Form state, error surface and submit handler, from the toolkit's form validation.
 */
const {
    form,
    formErrors,
    showFormErrors: showErrors,
    isSubmitting,
    handleSubmit,
    applyServerErrors
} = useStructureFormValidation<UserSignupForm>(
    {
        email: '',
        password: '',
        passwordConfirm: '',
        termsAccepted: false,
        analyticsConsent: false
    },
    signupSchema,
    {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a template ref's Vue SFC instance type (InstanceType<typeof FormCard>), even with `formElement` explicitly exposed via FormCard.vue's own defineExpose
        formElement: () => card.value?.formElement,
        revalidateOn: locale,
        onInvalid: () => addMessage(t('generic.fix-errors'))
    }
);

/**
 * Advisory breach check for the password field — never a submit gate, see `@module`.
 */
const { breached: passwordBreached, check: checkPasswordBreach } = usePasswordBreachCheck();

// Debounced inside the composable — this fires on every keystroke, the check itself does not.
watch(
    () => form.value.password,
    (password) => checkPasswordBreach(password ?? '')
);

/**
 * Profile image upload progress, shown by `FormImageUpload` while the avatar upload that follows
 * signup is in flight.
 */
const { progress: uploadProgress, trackUpload } = useAxiosUploadProgress();

/**
 * Creates the account, then stores its avatar as the follow-up call.
 */
const { signup, setAvatarAfterSignup } = useAccountAuthStore();

/**
 * The human-challenge widgets the `human-check` slot holds — rendered only once a provider is
 * active. `POST /account/signup` is always guarded by `humanChallengeGate`, so they attach
 * unconditionally rather than waiting for a first refusal, unlike the login/payment retries.
 */
const humanChecks = useSlot('human-check');

/**
 * The solved human check, spent by the try that carries it.
 */
const { token: antibotToken, resetSignal, spendToken } = useAntibotToken();

/**
 * This submit's own blocked state — an API failure that names no field lands here instead of a
 * toast, so it stays next to the button the visitor just pressed.
 */
const {
    message: signupError,
    type: signupErrorType,
    report: reportSignupError,
    clear: clearSignupError
} = useBlockingError();

/**
 * Stores the avatar picked on the form, if any. The account already exists by now, so a failed
 * upload must not fail the signup: it is reported, and the profile page is where to retry.
 *
 * @returns A promise that always resolves.
 */
const uploadPickedAvatar = () => {
    const { imageUpload } = form.value;
    if (!imageUpload) return Promise.resolve();
    return trackUpload(imageUpload, (options) => setAvatarAfterSignup(imageUpload, options)).catch(
        () => {
            addMessage(t('signup-page.avatar-upload-failed'));
        }
    );
};

/**
 * The signed-in ending: the picked picture, then wherever the visitor was heading.
 */
const enter = () =>
    uploadPickedAvatar()
        // Left: the jump's guard would have taken up the new session, and there may be no jump.
        .then(() => (pageGone() ? useCredentialStore().restore() : undefined))
        .then(() => redirectAfterLogin())
        /**
         * `handleSubmit`'s callback must resolve `void`; `addMessage` now returns the new
         * message's id (vue-toolkit 5), which this call site has no use for.
         */
        .then(() => {
            addMessage(t('signup-page.success-email-code-sent'));
        });

/**
 * The ending of an answer that signed nobody in: the sign-in page, with a neutral sentence.
 */
const askToSignIn = () => {
    addMessage(t('signup-page.success-sign-in-to-go-on'));
    if (pageGone()) return Promise.resolve();
    return router.push(routerLinkI18n({ name: 'Login', query: route.query })).then(() => undefined);
};

/**
 * Validates the form and registers the account.
 *
 * Signup DOES log the user in — `POST /account/signup` sets the session cookies, so the router's
 * own restore guard mints the access token on the way to `Home`, the same bootstrap the OAuth
 * callback relies on. The new account holds `unverified`: it browses freely and is stopped at the
 * till, where `AppVerificationBanner` has been warning it since the first page. An answer that left
 * no `isAuth` hint signed nobody in (a repeated send, answered like the first), so the page goes to
 * sign-in, keeping `?continue=`, and does not say that the account is ready.
 *
 * @returns A promise resolving once the flow settles. Invalid input is revealed, announced and
 *  focused by the toolkit before the handler runs; API failures land on the field the server
 *  named (a taken email, most often) or block the form in place ({@link signupError}) when it
 *  named none.
 */
const submitForm = () => {
    clearSignupError();
    return handleSubmit(() =>
        spendToken((sent) =>
            // No username field on this form: the store defaults it to the email address.
            signup(
                {
                    email: form.value.email!,
                    password: form.value.password!,
                    passwordConfirm: form.value.passwordConfirm!,
                    /**
                     * Validated by `signupSchema` above — `true` by the time submission is
                     * allowed to reach here at all.
                     */
                    termsAccepted: form.value.termsAccepted as true,
                    analyticsConsent: form.value.analyticsConsent
                },
                withAntibotToken(sent)
            )
        ).then(() => (getCookie(BROWSER_STORAGE_NAME.isAuth) ? enter() : askToSignIn()))
    ).catch((error) => {
        applyServerErrors(error, { onUnmapped: () => reportSignupError(error) });
    });
};
</script>

<template>
    <div id="signup-page">
        <FormCard
            ref="card"
            size="md"
            :submit-label="t('signup-page.button-submit')"
            :loading="isSubmitting"
            @submit="submitForm"
        >
            <v-text-field
                v-model="form.email"
                type="email"
                autocomplete="email"
                :label="t('signup-page.label-email')"
                v-bind="fieldErrorProps(showErrors ? formErrors.email : [])"
                class="mb-2"
            />
            <v-text-field
                v-model="form.password"
                type="password"
                autocomplete="new-password"
                :label="t('signup-page.label-password')"
                v-bind="fieldErrorProps(showErrors ? formErrors.password : [])"
                class="mb-2"
            />
            <PasswordStrengthMeter :password="form.password ?? ''" />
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
                v-model="form.passwordConfirm"
                type="password"
                autocomplete="new-password"
                :label="t('users-form.label-passwordConfirm')"
                v-bind="fieldErrorProps(showErrors ? formErrors.passwordConfirm : [])"
            />
            <FormImageUpload
                v-model="form.imageUpload"
                v-bind="fieldErrorProps(showErrors ? formErrors.imageUpload : [])"
                :progress="uploadProgress"
                :disabled="isSubmitting"
                class="mt-2"
            />
            <TermsAcceptanceCheckbox
                v-model="form.termsAccepted"
                data-test="signup-terms-accepted"
                v-bind="fieldErrorProps(showErrors ? formErrors.termsAccepted : [])"
            />
            <!-- Opt-in, unlike the checkbox above: unchecked is a fully valid submission, so
                     there is no error-messages binding — `analyticsConsent` cannot fail validation. -->
            <v-checkbox
                v-model="form.analyticsConsent"
                data-test="signup-analytics-consent"
                :label="t('signup-page.text-analytics-consent')"
            />
            <component
                :is="check"
                v-for="(check, index) in humanChecks"
                :key="index"
                class="mb-2"
                :reset-signal="resetSignal"
                @solved="antibotToken = $event"
            />
            <template #after-submit>
                <InlineErrorAlert
                    :message="signupError"
                    :type="signupErrorType"
                    class="mt-4"
                    data-test="signup-error"
                />
            </template>
            <template #footer>
                <OAuthButtons />
            </template>
        </FormCard>
    </div>
</template>
