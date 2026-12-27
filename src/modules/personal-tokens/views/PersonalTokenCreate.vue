<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'PersonalTokenCreatePage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Token mint page. What a token may hold is the server's answer (`options`), grouped by subject; on
 * success the one-time secret is held locally and shown through `SecretRevealModal`, and `Done` goes
 * back to the list: there is no detail page to land on.
 */
import { computed, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useNotificationsStore, useStructureFormValidation } from '@guebbit/vue-toolkit';
import type { CreatePersonalTokenRequest } from '@types';
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { getFirstApiError } from '@/infrastructure/http/envelope.ts';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import { readApiUrl } from '@/infrastructure/runtime-config.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import CopyButton from '@/ui/molecules/CopyButton.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import FormCard from '@/ui/organisms/FormCard.vue';
import SecretRevealModal from '@/ui/organisms/SecretRevealModal.vue';
import { usePersonalTokensStore } from '../stores/own.ts';
import { permissionGroupsOf } from '../domain/permission-groups.ts';
import { personalTokenCreateSchema } from '../schemas.ts';
import { usePermissionWords } from '../composables/use-permission-words.ts';

/** Translation function and the active locale. */
const { t, locale } = useI18n();

/** The words of a permission. */
const { subjectWord, ruleWords } = usePermissionWords();

/** Toast dispatcher, used to report every outcome to the visitor. */
const { addMessage } = useNotificationsStore();

/** Router instance, for the navigation once the reveal modal is dismissed. */
const router = useRouter();

/** The viewer: the rules the server published, and whether a staff role waits for a second factor. */
const session = useSessionStore();

/** The store: what a token may hold, and the mint. */
const tokensStore = usePersonalTokensStore();

const { options } = storeToRefs(tokensStore);

const { loadOptions, createToken } = tokensStore;

/** The options read is in flight. */
const optionsLoading = ref(false);

/** The options read failed: the form is replaced by the retry. */
const optionsFailed = ref(false);

/**
 * Reads what a new token may hold.
 *
 * @returns A promise settling once the read finished, successfully or not.
 */
const fetchOptions = () => {
    optionsLoading.value = true;
    optionsFailed.value = false;
    return loadOptions()
        .catch((error: unknown) => {
            optionsFailed.value = true;
            useObservabilityStore().captureException(error);
        })
        .finally(() => {
            optionsLoading.value = false;
        });
};

// eslint-disable-next-line @typescript-eslint/no-floating-promises -- the failure is handled inside
onMounted(() => void fetchOptions());

/**
 * The select's entries: one heading per subject, then its rules; a rule the viewer holds over their
 * own records only says so.
 */
const permissionItems = computed(() =>
    permissionGroupsOf(options.value?.permissions ?? [], session.tenantAbility.rules).flatMap(
        (group) => [
            { type: 'subheader', title: subjectWord(group.subject) },
            ...group.items.map((item) => ({
                title: item.own
                    ? t('personal-token-create-page.item-own', { title: ruleWords(item.id) })
                    : ruleWords(item.id),
                value: item.id
            }))
        ]
    )
);

/**
 * The latest expiry the date picker offers, in the local `datetime-local` spelling.
 */
const latestExpiry = computed(() => {
    const iso = options.value?.maxExpiresAt;
    if (!iso) return undefined;
    const date = new Date(iso);
    // `datetime-local` wants local wall-clock time, so shift by the zone offset before slicing.
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
});

/** Reference to the mounted `FormCard`, read for its `<form>` element. */
const card = ref<InstanceType<typeof FormCard>>();

/** Form state, validation and submission wiring from the shared app-form composable. */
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
    personalTokenCreateSchema(() => options.value?.maxExpiresAt),
    {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a template ref's Vue SFC instance type (InstanceType<typeof FormCard>), even with `formElement` explicitly exposed via FormCard.vue's own defineExpose
        formElement: () => card.value?.formElement,
        revalidateOn: locale,
        onInvalid: () => addMessage(t('generic.fix-errors'))
    }
);

/** Warns before a half-typed form is lost to a navigation; `markSaved` lifts it for a save. */
const { markSaved } = useLeaveGuard(isDirty, () => session.isAuth);

/** The new secret, held only long enough to render the reveal modal. */
const revealedSecret = ref<string>();

/**
 * Reads the offending rules off a mint refusal — `details.permissions`. The generic field mapping
 * would put one sentence on the select; this names each refused rule instead.
 *
 * @param error - the rejected value from `createToken`
 * @returns the refused rules, or an empty array when the shape does not match
 */
const permissionsRefused = (error: unknown): string[] => {
    const details = getFirstApiError(error)?.details;
    if (typeof details !== 'object' || details === null) return [];
    const { permissions } = details as { permissions?: unknown };
    return Array.isArray(permissions)
        ? permissions.filter((key): key is string => typeof key === 'string')
        : [];
};

/** This form's own blocked state: a failed create blocks it in place, the typed values kept. */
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
 * Validates the form and mints the token.
 *
 * @returns A promise resolving once the flow settles.
 */
const submitForm = () => {
    clearSubmitError();
    return handleSubmit(() => {
        const data: CreatePersonalTokenRequest = {
            name: form.value.name!,
            permissions: form.value.permissions!,
            // `datetime-local` has no timezone of its own; the contract wants a real ISO instant.
            expiresAt: new Date(form.value.expiresAt!).toISOString()
        };
        return createToken(data).then((created) => {
            if (!created?.secret) return;
            // The secret is shown here or never. A warning after the page is gone is a toast.
            if (pageGone())
                warnSubmit(t('personal-token-create-page.secret-lost', { name: data.name }));
            else revealedSecret.value = created.secret;
        });
    }).catch((error: unknown) => {
        const refused = permissionsRefused(error);
        if (refused.length > 0) {
            // A server-set error: the live re-check keeps it until the permissions themselves change.
            setFieldError(
                'permissions',
                refused.map((id) =>
                    t('personal-token-create-page.error-permission-refused', {
                        permission:
                            permissionItems.value.find(
                                (item) => 'value' in item && item.value === id
                            )?.title ?? ruleWords(id)
                    })
                )
            );
            showFormErrors.value = true;
            return;
        }
        applyServerErrors(error, { onUnmapped: () => reportSubmitError(error) });
    });
};

/**
 * A command that tries the shown token: `GET /locales` answers 200 to any valid token and 401 to an
 * unknown one, whatever it may do. It carries the secret, so it lives only in the reveal dialog.
 * `readApiUrl()` is `''` when the API shares the page's origin.
 */
const curlCommand = computed(() =>
    revealedSecret.value === undefined
        ? ''
        : `curl -i -H "Authorization: Bearer ${revealedSecret.value}" ${new URL(readApiUrl() || '/', location.origin).href.replace(/\/$/, '')}/locales`
);

/** Leaves the reveal modal and returns to the list. */
const handleSecretDone = () => {
    markSaved();
    addMessage(t('personal-token-create-page.success-create'));
    revealedSecret.value = undefined;
    /** Fire-and-forget: a NavigationFailure must not convert a completed mint into an error toast. */
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
    void router.push({ name: 'PersonalTokensList' });
};
</script>

<template>
    <div id="personal-token-create-page">
        <SecretRevealModal
            :secret="revealedSecret"
            :title="t('personal-token-secret-modal.title')"
            :intro="t('personal-token-secret-modal.intro')"
            @done="handleSecretDone"
        >
            <p class="mb-2">{{ t('personal-token-secret-modal.try-intro') }}</p>
            <div class="mb-4 flex items-center gap-2">
                <code
                    class="flex-1 overflow-x-auto rounded-md bg-on-surface/5 p-3 font-mono text-sm"
                    data-test="personal-token-curl"
                >
                    {{ curlCommand }}
                </code>
                <CopyButton
                    :text="curlCommand"
                    :label="t('personal-token-secret-modal.button-copy-curl')"
                    failure-key="generic.secret-reveal-copy-failed"
                />
            </div>
        </SecretRevealModal>

        <div v-if="optionsFailed" data-test="personal-token-options-failed">
            <InlineErrorAlert
                :message="t('personal-token-create-page.options-failed')"
                class="mb-4"
            />
            <v-btn variant="tonal" data-test="personal-token-options-retry" @click="fetchOptions">
                {{ t('generic.retry') }}
            </v-btn>
        </div>

        <FormCard
            v-else
            ref="card"
            :submit-label="t('personal-token-create-page.button-submit')"
            :back-to="{ name: 'PersonalTokensList' }"
            :back-label="t('personal-token-create-page.button-go-to-list')"
            :loading="isSubmitting || optionsLoading"
            @submit="submitForm"
        >
            <v-text-field
                v-model="form.name"
                type="text"
                data-test="personal-token-name"
                :label="t('personal-token-create-page.label-name')"
                v-bind="fieldErrorProps(showFormErrors ? formErrors.name : [])"
                class="mb-2"
            />
            <v-select
                v-model="form.permissions"
                multiple
                chips
                closable-chips
                data-test="personal-token-permissions"
                :items="permissionItems"
                :loading="optionsLoading"
                :label="t('personal-token-create-page.label-permissions')"
                :hint="t('personal-token-create-page.hint-permissions')"
                persistent-hint
                v-bind="fieldErrorProps(showFormErrors ? formErrors.permissions : [])"
                class="mb-6"
            >
                <!-- A rule's words are a sentence on a phone: the chip wraps and grows. -->
                <template #chip="{ props: chipProps }">
                    <v-chip v-bind="chipProps" class="h-auto py-1 whitespace-normal" />
                </template>
            </v-select>
            <p
                v-if="session.secondFactorRequired"
                class="mb-6 text-sm"
                data-test="personal-token-second-factor"
            >
                {{ t('personal-token-create-page.note-second-factor') }}
            </p>
            <v-text-field
                v-model="form.expiresAt"
                type="datetime-local"
                :max="latestExpiry"
                data-test="personal-token-expires-at"
                :label="t('personal-token-create-page.label-expires-at')"
                :hint="t('personal-token-create-page.hint-expires-at')"
                persistent-hint
                v-bind="fieldErrorProps(showFormErrors ? formErrors.expiresAt : [])"
                class="mb-4"
            />
            <p class="mb-4 text-sm opacity-muted" data-test="personal-token-sessions-note">
                {{ t('personal-token-create-page.note-sessions') }}
            </p>

            <InlineErrorAlert :message="submitError" data-test="personal-token-create-error" />
        </FormCard>
    </div>
</template>
