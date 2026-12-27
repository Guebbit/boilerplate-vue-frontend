<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PasswordResetRequestPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Public request page: asks the backend for a reset token by email, and always shows the same
 * acknowledgement whether or not the account exists — see the e2e for the enumeration-safety
 * assertion.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import FormCard from '@/ui/organisms/FormCard.vue';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useAccountAuthStore } from '../stores/auth.ts';
import { usersSchema } from '@/modules/users';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { useSlot } from '@/kernel/slots.ts';
import { useAntibotToken, withAntibotToken } from '@/infrastructure/http/antibot.ts';
import { routerLinkI18n } from '@/i18n/router-link.ts';

/**
 * Translation function, and the currently active locale code.
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Sends the reset email. Answers the same way whether or not the address exists.
 */
const { requestPasswordReset } = useAccountAuthStore();

/**
 * The human-challenge widgets the `human-check` slot holds. `POST /account/password/reset` is always
 * guarded by `humanChallengeGate`, so they attach unconditionally rather than waiting for a first refusal.
 */
const humanChecks = useSlot('human-check');

/**
 * The solved human check, spent by the try that carries it.
 */
const { token: antibotToken, resetSignal, spendToken } = useAntibotToken();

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
} = useStructureFormValidation<{
    email?: string;
}>({ email: '' }, usersSchema.pick({ email: true }), {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a template ref's Vue SFC instance type (InstanceType<typeof FormCard>), even with `formElement` explicitly exposed via FormCard.vue's own defineExpose
    formElement: () => card.value?.formElement,
    revalidateOn: locale,
    onInvalid: () => addMessage(t('generic.fix-errors'))
});

/**
 * This submit's own blocked state — an API failure that names no field lands here instead of a
 * toast, so it stays next to the button the visitor just pressed.
 */
const {
    message: requestError,
    type: requestErrorType,
    report: reportRequestError,
    clear: clearRequestError
} = useBlockingError();

/**
 * Validates the email and asks the backend for a reset token.
 *
 * @returns A promise resolving once the flow settles: on success a toast
 *  confirms the email was sent. Invalid input is revealed, announced and focused by the toolkit
 *  before the handler runs; API failures land on the field the server named, or block the form in
 *  place ({@link requestError}).
 */
const submitForm = () => {
    clearRequestError();
    return handleSubmit(() =>
        spendToken((sent) => requestPasswordReset(form.value.email!, withAntibotToken(sent))).then(
            () => {
                addMessage(t('password-reset-request-page.success'));
            }
        )
    ).catch((error) => {
        applyServerErrors(error, { onUnmapped: () => reportRequestError(error) });
    });
};
</script>

<template>
    <div id="password-reset-request-page">
        <FormCard
            ref="card"
            size="md"
            :submit-label="t('password-reset-request-page.button-submit')"
            :loading="isSubmitting"
            :back-to="routerLinkI18n({ name: 'Login' })"
            :back-label="t('password-reset-request-page.button-go-to-login')"
            @submit="submitForm"
        >
            <v-text-field
                v-model="form.email"
                type="email"
                autocomplete="email"
                data-test="password-reset-email"
                :label="t('password-reset-request-page.label-email')"
                v-bind="fieldErrorProps(showErrors ? formErrors.email : [])"
            />
            <component
                :is="check"
                v-for="(check, index) in humanChecks"
                :key="index"
                class="mt-2"
                :reset-signal="resetSignal"
                @solved="antibotToken = $event"
            />
            <template #after-submit>
                <InlineErrorAlert
                    :message="requestError"
                    :type="requestErrorType"
                    class="mt-4"
                    data-test="password-reset-request-error"
                />
            </template>
        </FormCard>
    </div>
</template>
