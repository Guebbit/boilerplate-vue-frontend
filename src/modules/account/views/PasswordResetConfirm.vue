<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PasswordResetConfirmPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Public confirm page for a password reset: the emailed one-time token is the credential, and
 * the zod schema chains a `.refine` to check the two password fields match before the store is
 * called. The breach check (`usePasswordBreachCheck`) is advisory only — it never blocks this
 * submit, and works unauthenticated same as this page itself. Not on `LinkTokenConfirmCard`: a
 * multi-field form with a cross-field rule and server field errors.
 *
 * A link that is dead (used, too old, replaced) is a 422 naming no field: trying again never works,
 * so the form then offers "Forgot password?" for a new one.
 *
 * Two modes, one token and one endpoint. `setup` (the `account-setup` route, from the mail staff
 * trigger when they create an account) always shows the unticked Terms box. `reset` shows it only
 * once the API answers 422 naming `termsAccepted`: an account that never accepted (staff created
 * it) and asked for a reset instead. The tick is sent only when the box is shown.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import FormCard from '@/ui/organisms/FormCard.vue';
import { computed, ref, watch } from 'vue';
import { z } from 'zod';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useAccountAuthStore } from '../stores/auth.ts';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter.vue';
import TermsAcceptanceCheckbox from '../components/TermsAcceptanceCheckbox.vue';
import { usersPasswordSchema } from '@/modules/users';
import { resetPasswordConfirmSchema } from '../schemas.ts';
import { usePasswordBreachCheck } from '../composables/use-password-breach-check.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { isAnswered } from '@/infrastructure/utils/errors.ts';
import { readLinkToken, useLinkTokenCleanup } from '@/infrastructure/utils/use-link-token.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';

/**
 * Form state: the one-time token (prefilled from the email link) plus the new
 * password and its confirmation.
 */
interface PasswordResetConfirmForm {
    token?: string;
    password?: string;
    passwordConfirm?: string;
    termsAccepted?: boolean;
}

/**
 * Which door the visitor came through: the plain reset link, or the setup link of a staff-created
 * account.
 */
const { mode = 'reset' } = defineProps<{ mode?: 'reset' | 'setup' }>();

/**
 * Translation function, and the currently active locale code.
 */
const { t, locale } = useI18n();

/**
 * Current route, read for its params, query and name.
 */
const route = useRoute();

/**
 * Router instance, for the navigations this file performs.
 */
const router = useRouter();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Sets the new password against the emailed token.
 */
const { confirmPasswordReset } = useAccountAuthStore();

/**
 * Whether the API said this account holds no Terms record, so a reset needs the tick too.
 */
const termsRequired = ref(false);

/**
 * Whether the Terms box is on screen: always on the setup page, on the reset page once asked for.
 */
const showTerms = computed(() => mode === 'setup' || termsRequired.value);

/**
 * The form fields a rejection names.
 *
 * @param error - the rejected value, as caught
 */
const namedFields = (error: unknown): string[] =>
    // A single `as`: the rejection is the API's problem body, which only narrows by shape here.
    ((error as { errors?: { field?: string }[] } | null)?.errors ?? []).flatMap(
        ({ field }) => field ?? []
    );

/**
 * Whether the last refusal was of the link itself: a 422 naming no field.
 */
const linkIsDead = ref(false);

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
} = useStructureFormValidation<PasswordResetConfirmForm>(
    {
        token: readLinkToken(route),
        password: '',
        passwordConfirm: '',
        termsAccepted: false
    },
    z
        .object({
            token: z
                .string()
                .min(1, { error: () => t('password-reset-confirm-page.token-required') }),
            password: usersPasswordSchema,
            passwordConfirm: resetPasswordConfirmSchema,
            termsAccepted: z.boolean()
        })
        .refine((data) => data.password === data.passwordConfirm, {
            error: () => t('users-form.password-dont-match'),
            path: ['passwordConfirm']
        })
        // Only while the box is shown: otherwise the field is not on the form and cannot be ticked.
        .refine((data) => !showTerms.value || data.termsAccepted, {
            error: () => t('signup-page.error-terms-required'),
            path: ['termsAccepted']
        }),
    {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a template ref's Vue SFC instance type (InstanceType<typeof FormCard>), even with `formElement` explicitly exposed via FormCard.vue's own defineExpose
        formElement: () => card.value?.formElement,
        revalidateOn: locale,
        onInvalid: () => addMessage(t('generic.fix-errors'))
    }
);

/**
 * Advisory breach check for the new password field — never a submit gate, see `@module`.
 */
const { breached: passwordBreached, check: checkPasswordBreach } = usePasswordBreachCheck();

// Debounced inside the composable — this fires on every keystroke, the check itself does not.
watch(
    () => form.value.password,
    (password) => checkPasswordBreach(password ?? '')
);

/**
 * This submit's own blocked state — a spent or unknown token names no field, so it lands here
 * instead of a toast, next to the button the visitor just pressed.
 */
const {
    message: confirmError,
    type: confirmErrorType,
    report: reportConfirmError,
    clear: clearConfirmError
} = useBlockingError();

/**
 * The token is the only credential for this action; it must not linger in the URL (a `#token=` fragment) for every
 * pageview and observability event after mount to carry to Umami, Faro and browser history.
 * A newer link pasted over the page replaces the code, and what the older one said goes with it.
 */
useLinkTokenCleanup(route, router, (token) => {
    form.value.token = token;
    clearConfirmError();
    linkIsDead.value = false;
});

/**
 * Validates the form and sets the new password.
 *
 * @returns A promise resolving once the flow settles: on success a toast is
 *  shown and the user is sent to `Login`. Invalid input is revealed, announced and focused by the
 *  toolkit before the handler runs; API failures land on the field the server named, or block the
 *  form in place ({@link confirmError}).
 */
const submitForm = () => {
    clearConfirmError();
    linkIsDead.value = false;
    // The code this press spends: a newer link may replace it before the answer lands.
    const sent = form.value.token;
    // The page the press was made on: whether the person has left it is asked when the answer lands.
    const askedFrom = route.name;
    return handleSubmit(() =>
        confirmPasswordReset(
            form.value.token!,
            form.value.password!,
            form.value.passwordConfirm!,
            showTerms.value ? true : undefined
        )
            .then(() => {
                addMessage(t('password-reset-confirm-page.success'));
                // Who left is not moved. Asked of the route: the page is also taken off when the answer
                // itself ends the session, and nobody left then.
                if (route.name !== askedFrom) return;
                return router.push(routerLinkI18n({ name: 'Login' }));
            })
            /**
             * Swallows `router.push`'s resolved value: it is a `NavigationFailure | undefined`,
             * which the submit handler's `Promise<void>` will not take, and a failed navigation is
             * the router's own `onError` to report rather than this form's.
             */
            .then(() => undefined)
    ).catch((error) => {
        // A refusal of a code no longer on the page says nothing about the one that is.
        if (form.value.token !== sent) return;
        if (namedFields(error).includes('termsAccepted')) termsRequired.value = true;
        linkIsDead.value =
            isAnswered(error) && error.status === 422 && namedFields(error).length === 0;
        applyServerErrors(error, { onUnmapped: () => reportConfirmError(error) });
    });
};
</script>

<template>
    <div id="password-reset-confirm-page">
        <FormCard
            ref="card"
            size="md"
            :submit-label="
                mode === 'setup'
                    ? t('account-setup-page.button-submit')
                    : t('password-reset-confirm-page.button-submit')
            "
            :loading="isSubmitting"
            :back-to="routerLinkI18n({ name: 'Login' })"
            :back-label="t('password-reset-confirm-page.button-go-to-login')"
            @submit="submitForm"
        >
            <v-text-field
                v-model="form.token"
                :label="t('password-reset-confirm-page.label-token')"
                v-bind="fieldErrorProps(showErrors ? formErrors.token : [])"
                class="mb-2"
            />
            <v-text-field
                v-model="form.password"
                type="password"
                autocomplete="new-password"
                :label="t('password-reset-confirm-page.label-password')"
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
                :label="t('password-reset-confirm-page.label-password-confirm')"
                v-bind="fieldErrorProps(showErrors ? formErrors.passwordConfirm : [])"
            />
            <TermsAcceptanceCheckbox
                v-if="showTerms"
                v-model="form.termsAccepted"
                data-test="password-reset-terms-accepted"
                v-bind="fieldErrorProps(showErrors ? formErrors.termsAccepted : [])"
            />
            <template #after-submit>
                <InlineErrorAlert
                    :message="confirmError"
                    :type="confirmErrorType"
                    class="mt-4"
                    data-test="password-reset-confirm-error"
                />
                <div v-if="linkIsDead" class="mt-2 flex justify-center">
                    <RouterLink
                        :to="routerLinkI18n({ name: 'PasswordResetRequest' })"
                        class="inline-flex min-h-11 items-center text-sm text-link underline sm:min-h-0"
                        data-test="password-reset-confirm-forgot"
                    >
                        {{ t('login-page.link-password-reset') }}
                    </RouterLink>
                </div>
            </template>
        </FormCard>
    </div>
</template>
