<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'LoginPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Login form: email/password validated against a schema built from the shared `usersSchema`. A
 * plain account redirects through `usePostLoginRedirect`; an account with two-factor armed hands
 * the challenge to `useAccountTwoFactorStore` and pushes `TwoFactorChallenge` instead — see the store's
 * `LoginOutcome` for the branch this reads.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import FormCard from '@/ui/organisms/FormCard.vue';
import { ref } from 'vue';
import { RouterLink, useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Eye, EyeOff } from 'lucide-vue-next';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useAccountAuthStore } from '../stores/auth.ts';
import { useAccountTwoFactorStore } from '../stores/two-factor.ts';
import { useAccountDeletionRestoreStore } from '../stores/deletion-restore.ts';
import OAuthButtons from '../components/OAuthButtons.vue';
import { usePostLoginRedirect } from '../composables/use-post-login-redirect.ts';
import { usersSchema } from '@/modules/users';
import { loginPasswordSchema } from '../schemas.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import {
    useAntibotToken,
    withAntibotToken,
    isAntibotVerificationFailed
} from '@/infrastructure/http/antibot.ts';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useSlot } from '@/kernel/slots.ts';
import type { LoginRequest } from '@types';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';

/**
 * UI logics
 */
const { t, locale } = useI18n();

/**
 * The password toggle's size: a finger's 44 px on a phone, compact from `sm` up.
 */
const toggleSize = useTouchFriendlySize();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Router instance, for the navigations this file performs.
 */
const router = useRouter();

/**
 * Whether the person has left this page by the time the answer lands.
 */
const pageGone = usePageGone();

/**
 * Current route, read for its params, query and name.
 */
const route = useRoute();

/**
 * Sends the visitor wherever they were headed before the login wall.
 */
const { redirectAfterLogin } = usePostLoginRedirect();

/**
 * Form logics.
 *
 * Login only needs the email rule from the shared user schema, plus the login operation's password bounds.
 * Built once: its messages are thunks, so it already speaks the active language at parse time
 * (see `@/modules/users/schemas.ts`). `revalidateOn` is what re-translates an error already on
 * screen, which no schema shape can do — `formErrors` holds resolved strings by then.
 */
const loginSchema = usersSchema.pick({ email: true }).extend({
    password: loginPasswordSchema
});

/**
 * Whether the password field shows its plaintext.
 */
const showPassword = ref(false);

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
} = useStructureFormValidation<
    // The contract's `remember` is a tier; the form's is the checkbox the store maps to one.
    Omit<LoginRequest, 'remember'> & {
        remember?: boolean;
    }
>(
    {
        email: '',
        password: '',
        remember: false
    },
    loginSchema,
    {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a template ref's Vue SFC instance type (InstanceType<typeof FormCard>), even with `formElement` explicitly exposed via FormCard.vue's own defineExpose
        formElement: () => card.value?.formElement,
        revalidateOn: locale,
        onInvalid: () => addMessage(t('generic.fix-errors'))
    }
);

/**
 * This submit's own blocked state — a 401 that names no field lands here instead of a toast, so
 * it stays next to the button the visitor just pressed rather than fading with the toast queue.
 */
const {
    message: loginError,
    type: loginErrorType,
    report: reportLoginError,
    clear: clearLoginError
} = useBlockingError();

/**
 * The human-challenge widget, shown only once rung 3 has actually engaged — `POST /account/login`
 * only mounts `humanChallengeGate` behind `loginChallengeGate`, which delegates to it once the
 * per-identity failure budget is mostly spent, never on an honest first attempt. Whatever
 * the `human-check` slot holds renders there; its `solved` event fills {@link antibotToken}.
 */
const humanChecks = useSlot('human-check');

/**
 * The solved human check, spent by the try that carries it.
 */
const { token: antibotToken, resetSignal, spendToken } = useAntibotToken();

/**
 * Whether the last attempt was refused for a missing/invalid challenge token — the signal to show
 * the human check inline instead of the generic blocked-form message.
 */
const requiresHumanCheck = ref(false);

/**
 * Validates the form and authenticates the user.
 *
 * @returns A promise resolving once the outcome settles: a plain session redirects (see
 *  `usePostLoginRedirect`); an account with 2FA armed hands the challenge to the two-factor store
 *  and pushes `TwoFactorChallenge` instead; an account in the grace of its own deletion hands the
 *  restore offer to the deletion store and pushes `AccountRestoreChallenge`. Invalid input is revealed, announced and focused by
 *  the toolkit before the handler is ever reached; API failures are attached to the field the
 *  server named, or blocked in place ({@link loginError}) when it named none. An
 *  `ANTIBOT_VERIFICATION_FAILED` refusal instead reveals the human check and leaves the form
 *  filled in, so the visitor solves it and presses submit again.
 */
const submitForm = () => {
    clearLoginError();
    return handleSubmit(() =>
        spendToken((sent) =>
            useAccountAuthStore().login(
                form.value.email,
                form.value.password,
                form.value.remember,
                withAntibotToken(sent)
            )
        )
            .then((outcome) => {
                requiresHumanCheck.value = false;
                // Nobody is signed in yet, so for whoever left, the next step is not opened.
                if (pageGone() && outcome.kind !== 'session') return;
                if (outcome.kind === 'deletion-pending') {
                    useAccountDeletionRestoreStore().begin(outcome, form.value.remember ?? false);
                    return router.push(
                        routerLinkI18n({ name: 'AccountRestoreChallenge', query: route.query })
                    );
                }
                if (outcome.kind === 'mfa') {
                    useAccountTwoFactorStore().beginLoginChallenge(
                        outcome,
                        form.value.remember ?? false
                    );
                    return router.push(
                        routerLinkI18n({ name: 'TwoFactorChallenge', query: route.query })
                    );
                }
                return redirectAfterLogin();
            })
            // Discard the NavigationFailure: handleSubmit's handler resolves with nothing
            .then(() => undefined)
    ).catch((error) => {
        if (isAntibotVerificationFailed(error)) {
            requiresHumanCheck.value = true;
            reportLoginError(error);
            return;
        }
        // A 401 names no field, so it blocks the form. A 422 that names `email` lands under it.
        applyServerErrors(error, { onUnmapped: () => reportLoginError(error) });
    });
};
</script>

<template>
    <div id="login-page">
        <FormCard
            ref="card"
            size="md"
            :submit-label="t('login-page.button-submit')"
            :loading="isSubmitting"
            @submit="submitForm"
        >
            <v-text-field
                v-model="form.email"
                type="email"
                autocomplete="email"
                :label="t('login-page.label-email')"
                v-bind="fieldErrorProps(showErrors ? formErrors.email : [])"
                class="mb-2"
            />
            <v-text-field
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                :label="t('login-page.label-password')"
                v-bind="fieldErrorProps(showErrors ? formErrors.password : [])"
            >
                <template #append-inner>
                    <v-btn
                        icon
                        variant="text"
                        :size="toggleSize"
                        :aria-label="t('login-page.label-toggle-password')"
                        @click="showPassword = !showPassword"
                    >
                        <EyeOff v-if="showPassword" :size="18" aria-hidden="true" />
                        <Eye v-else :size="18" aria-hidden="true" />
                    </v-btn>
                </template>
            </v-text-field>
            <div class="flex flex-wrap items-center justify-between gap-2">
                <v-checkbox
                    v-model="form.remember"
                    :label="t('login-page.label-remember')"
                    hide-details
                    density="compact"
                />
                <RouterLink
                    :to="routerLinkI18n({ name: 'PasswordResetRequest' })"
                    class="inline-flex min-h-11 items-center text-sm text-link underline sm:min-h-0"
                >
                    {{ t('login-page.link-password-reset') }}
                </RouterLink>
            </div>
            <template v-if="requiresHumanCheck">
                <component
                    :is="check"
                    v-for="(check, index) in humanChecks"
                    :key="index"
                    class="mt-2"
                    :reset-signal="resetSignal"
                    @solved="antibotToken = $event"
                />
            </template>
            <template #after-submit>
                <InlineErrorAlert
                    :message="loginError"
                    :type="loginErrorType"
                    class="mt-4"
                    data-test="login-error"
                />
            </template>
            <template #footer>
                <OAuthButtons />
            </template>
        </FormCard>
    </div>
</template>
