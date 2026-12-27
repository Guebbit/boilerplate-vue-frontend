<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ApiKeyCreatePage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Credential mint page. Builds a form on `useStructureFormValidation`; on success the one-time
 * secret is held locally and shown through `SecretRevealModal` — there is no detail page to land
 * on afterwards, unlike webhooks' redirect to its subscription's own page, so `Done` goes back to
 * the list.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { useApiKeysStore } from '../store';
import { apiKeyCreateSchema } from '../schemas.ts';
import FormCard from '@/ui/organisms/FormCard.vue';
import SecretRevealModal from '@/ui/organisms/SecretRevealModal.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { getFirstApiError } from '@/infrastructure/http/envelope.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import { readApiUrl } from '@/infrastructure/runtime-config.ts';
import CopyButton from '@/ui/molecules/CopyButton.vue';
import type { CreateApiKeyRequest } from '@types';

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
 * The store: its mint action, and the expiry ceiling the list last published.
 */
const apiKeysStore = useApiKeysStore();

const { maxExpiresAt } = storeToRefs(apiKeysStore);

const { mintCredential } = apiKeysStore;

/**
 * The latest expiry the date picker offers, from the server's `maxExpiresAt` (set once the list
 * has loaded) in the local `datetime-local` spelling. Absent, the picker is unbounded and the
 * server's 422 on the field is the guard.
 */
const latestExpiry = computed(() => {
    const iso = maxExpiresAt.value;
    if (!iso) return undefined;
    const date = new Date(iso);
    // `datetime-local` wants local wall-clock time, so shift by the zone offset before slicing.
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
});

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
    showFormErrors,
    isDirty,
    isSubmitting,
    handleSubmit,
    applyServerErrors,
    setFieldError
} = useStructureFormValidation<{ name?: string; permissions?: string[]; expiresAt?: string }>(
    {},
    apiKeyCreateSchema,
    {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a template ref's Vue SFC instance type (InstanceType<typeof FormCard>), even with `formElement` explicitly exposed via FormCard.vue's own defineExpose
        formElement: () => card.value?.formElement,
        revalidateOn: locale,
        onInvalid: () => addMessage(t('generic.fix-errors'))
    }
);

/**
 * The signed-in viewer's session, read by the leave guard to tell a forced sign-out from a choice.
 */
const session = useSessionStore();

/**
 * Warns before a half-typed form is lost to a navigation; `markSaved` lifts it for a save.
 */
const { markSaved } = useLeaveGuard(isDirty, () => session.isAuth);

/**
 * The newly minted secret, held only long enough to render the reveal modal. Never sent anywhere
 * but this component; the store's own cache never sees it (`store.ts`'s `mintCredential`).
 */
const revealedSecret = ref<string>();

/**
 * Reads the offending permission keys off a mint refusal — `details.permissions`, beside
 * `details.field: 'permissions'`. The generic field mapping would put one sentence on the
 * combobox; this names each refused key instead. `applyServerErrors` stays the fallback for
 * anything else the endpoint might refuse.
 *
 * @param error - the rejected value from `mintCredential`
 * @returns the refused permission keys, or an empty array when the shape does not match
 */
const permissionsRefused = (error: unknown): string[] => {
    const details = getFirstApiError(error)?.details;
    if (typeof details !== 'object' || details === null) return [];
    const { permissions } = details as { permissions?: unknown };
    return Array.isArray(permissions)
        ? permissions.filter((key): key is string => typeof key === 'string')
        : [];
};

/**
 * This form's own blocked state — a single dedicated submit, so a failed mint blocks it in place
 * rather than joining a toast queue the visitor may have looked away from.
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
 * Validates the form and mints the credential. On success the secret-reveal modal takes over the
 * page; a refusal naming specific permission keys lands on the combobox, anything else falls
 * through to `applyServerErrors` and then blocks the form in place ({@link submitError}).
 *
 * @returns A promise resolving once the flow settles.
 */
const submitForm = () => {
    clearSubmitError();
    return handleSubmit(() => {
        const data: CreateApiKeyRequest = {
            name: form.value.name!,
            permissions: form.value.permissions!,
            // `datetime-local` has no timezone of its own; the contract wants a real ISO instant.
            expiresAt: new Date(form.value.expiresAt!).toISOString()
        };
        return mintCredential(data).then((created) => {
            if (!created?.secret) return;
            // The secret is shown here or never. A warning after the page is gone is a toast.
            if (pageGone()) warnSubmit(t('api-key-create-page.secret-lost', { name: data.name }));
            else revealedSecret.value = created.secret;
        });
    }).catch((error: unknown) => {
        const refused = permissionsRefused(error);
        if (refused.length > 0) {
            // A server-set error: the live re-check keeps it until the permissions themselves change.
            setFieldError(
                'permissions',
                refused.map((key) => t('api-key-create-page.error-permission-refused', { key }))
            );
            showFormErrors.value = true;
            return;
        }
        applyServerErrors(error, { onUnmapped: () => reportSubmitError(error) });
    });
};

/**
 * A command that tries the shown key: `GET /locales` is the one call where any valid key answers
 * 200 and an unknown one 401, whatever the key may do. It carries the secret, so it lives only in
 * the reveal dialog: computed from the held secret, never stored, logged or put in a URL.
 * `readApiUrl()` is `''` when the API shares the page's origin.
 */
const curlCommand = computed(() =>
    revealedSecret.value === undefined
        ? ''
        : `curl -i -H "Authorization: Bearer ${revealedSecret.value}" ${new URL(readApiUrl() || '/', location.origin).href.replace(/\/$/, '')}/locales`
);

/**
 * Leaves the reveal modal and returns to the credentials list.
 */
const handleSecretDone = () => {
    markSaved();
    addMessage(t('api-key-create-page.success-create'));
    revealedSecret.value = undefined;
    /** Fire-and-forget: a NavigationFailure must not convert a completed mint into an error toast. */
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
    void router.push({ name: 'ApiKeysList' });
};
</script>

<template>
    <div id="api-key-create-page">
        <SecretRevealModal
            :secret="revealedSecret"
            :title="t('api-key-secret-modal.title')"
            :intro="t('api-key-secret-modal.intro')"
            @done="handleSecretDone"
        >
            <p class="mb-2">{{ t('api-key-secret-modal.try-intro') }}</p>
            <div class="mb-4 flex items-center gap-2">
                <code
                    class="flex-1 overflow-x-auto rounded-md bg-on-surface/5 p-3 font-mono text-sm"
                    data-test="api-key-curl"
                >
                    {{ curlCommand }}
                </code>
                <CopyButton
                    :text="curlCommand"
                    :label="t('api-key-secret-modal.button-copy-curl')"
                    failure-key="generic.secret-reveal-copy-failed"
                />
            </div>
        </SecretRevealModal>

        <FormCard
            ref="card"
            :submit-label="t('api-key-create-page.button-submit')"
            :back-to="{ name: 'ApiKeysList' }"
            :back-label="t('api-key-create-page.button-go-to-list')"
            :loading="isSubmitting"
            @submit="submitForm"
        >
            <v-text-field
                v-model="form.name"
                type="text"
                data-test="api-key-name"
                :label="t('api-key-create-page.label-name')"
                v-bind="fieldErrorProps(showFormErrors ? formErrors.name : [])"
                class="mb-2"
            />
            <v-combobox
                v-model="form.permissions"
                multiple
                chips
                closable-chips
                data-test="api-key-permissions"
                :label="t('api-key-create-page.label-permissions')"
                :hint="t('api-key-create-page.hint-permissions')"
                persistent-hint
                v-bind="fieldErrorProps(showFormErrors ? formErrors.permissions : [])"
                class="mb-2"
            />
            <p class="mb-4 text-sm opacity-muted" data-test="api-key-fixed-permissions">
                {{ t('api-key-create-page.note-permissions-fixed') }}
            </p>
            <v-text-field
                v-model="form.expiresAt"
                type="datetime-local"
                :max="latestExpiry"
                data-test="api-key-expires-at"
                :label="t('api-key-create-page.label-expires-at')"
                :hint="t('api-key-create-page.hint-expires-at')"
                persistent-hint
                v-bind="fieldErrorProps(showFormErrors ? formErrors.expiresAt : [])"
                class="mb-4"
            />

            <InlineErrorAlert :message="submitError" data-test="api-key-create-error" />
        </FormCard>
    </div>
</template>
