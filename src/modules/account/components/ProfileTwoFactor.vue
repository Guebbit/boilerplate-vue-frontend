<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProfileTwoFactor'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The account's 2FA panel: armed methods (each removable, an armed one also replaceable), what
 * could still be added, and the backup-codes count. Every mutation needs a code from an existing
 * factor — collected through one shared dialog, `openCodePrompt` below — on top of the fresh-auth
 * the route already demands, which `ReauthDialog.vue` handles before any of these calls are ever
 * reached.
 *
 * A wrong code, or any other failure, blocks that shared dialog in place (`useBlockingError`)
 * rather than toasting — the dialog itself never closes on failure, so the message stays where
 * the visitor is looking. See docs/understand/request-flow.md.
 */
import { DIALOG_MAX_WIDTH } from '@/ui/organisms/dialog-width.ts';
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue';
import { storeToRefs } from 'pinia';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useI18n } from 'vue-i18n';
import { useFullscreenDialog } from '@/ui/composables/use-fullscreen-dialog.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { useAccountTwoFactorStore } from '../stores/two-factor.ts';
import { useMethodLabel } from '../composables/use-method-label.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import TwoFactorEnroll from './TwoFactorEnroll.vue';
import TwoFactorBackupCodes from './TwoFactorBackupCodes.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import type { TwoFactorSetup } from '@types';
import { useReturnFocus } from '@/ui/composables/use-return-focus.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Whether the dialog fills the screen: it does on a phone, see `useFullscreenDialog`.
 */
const fullscreen = useFullscreenDialog();

/**
 * The buttons' size: compact from `sm` up, a finger's 44 px below it.
 */
const actionSize = useTouchFriendlySize();

/**
 * Translates a second-factor method name into its label.
 */
const { methodLabel } = useMethodLabel();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The two-factor store, held whole: its actions and its `storeToRefs` slice are both read.
 */
const twoFactor = useAccountTwoFactorStore();

/**
 * Two-factor state: what is armed, and whether a code-guarded mutation is in flight.
 */
const { status, mutatingWithCode, sendingCode, secondsUntilResend } = storeToRefs(twoFactor);

onMounted(twoFactor.fetchStatus);

/**
 * The method currently open in `TwoFactorEnroll.vue`, or `undefined` when the dialog is closed.
 */
const enrolling = ref<string>();

/**
 * Hands focus back to the control that opened the enrolment dialog once it closes.
 */
useReturnFocus(() => enrolling.value !== undefined);

/**
 * The one-time backup codes to reveal, from either a first-factor confirm or a regenerate — held
 * here, not in the store: this is the same "never park a secret in a store" idiom `api-keys`/
 * `webhooks` use for their own secrets.
 */
const revealedBackupCodes = ref<string[]>();

/**
 * The panel's heading, where the focus goes when the backup-codes dialog closes. The button that
 * asked for the codes, the confirm button of the enrolment or code window, left with that window.
 */
const heading = useTemplateRef<HTMLElement>('heading');

/**
 * Closes `TwoFactorEnroll.vue`, opening the backup-codes reveal when the account held no codes as the method was armed.
 *
 * @param backupCodes - The codes `TwoFactorEnroll.vue`'s `close` event carried, if any.
 */
const handleEnrollClose = (backupCodes?: string[]) => {
    enrolling.value = undefined;
    pendingSetup.value = undefined;
    if (backupCodes) revealedBackupCodes.value = backupCodes;
};

/**
 * Dismisses the backup-codes reveal, and drops any leftover resend cooldown from the enrollment
 * that led to it.
 */
const handleBackupCodesDone = () => {
    revealedBackupCodes.value = undefined;
    twoFactor.clearSetup();
    return nextTick(() => heading.value?.focus());
};

/**
 * The setup answer the code prompt obtained, handed to `TwoFactorEnroll.vue` so the dialog opens
 * on it instead of starting a second setup. `undefined` for the account's first factor, which the
 * dialog starts itself. Emptied when the dialog closes: it holds the setup secret.
 */
const pendingSetup = ref<TwoFactorSetup>();

/**
 * Opens enrollment for one method. The account's FIRST factor needs only the fresh password the
 * route already demands, so its dialog just opens. Once anything is armed a replace, or a second
 * method, must prove a factor first (a code or a backup code): that goes through the shared code
 * prompt, and a REPLACE is confirmed before it: the old app stays armed until the new one is
 * confirmed, and the confirm swaps them. Whether it
 * replaces is read off `status` rather than passed in: the two lists below already agree with it,
 * and a flag at the call site is one more thing that can disagree.
 *
 * @param method - Wire name of the method to enroll or re-enroll.
 */
const openEnroll = (method: string) => {
    const anyArmed = (status.value?.methods.length ?? 0) > 0;
    if (!anyArmed) {
        pendingSetup.value = undefined;
        enrolling.value = method;
        return;
    }
    const alreadyArmed = status.value?.methods.some((row) => row.method === method) ?? false;
    if (!alreadyArmed) {
        startCodePrompt({ kind: 'enroll', method });
        return;
    }
    useDialogStore()
        .confirm({
            message: t('two-factor.confirm-reenroll', { method: methodLabel(method) }),
            color: 'warning'
        })
        .then((accepted) => {
            if (accepted) startCodePrompt({ kind: 'enroll', method });
        })
        .catch((error: unknown) => notifyErrorMessages(addMessage, error));
};

/**
 * One shared code prompt for every mutation that needs to prove an existing factor: removing one
 * method, dropping every method at once, minting a fresh set of backup codes, or starting an
 * enrollment while another factor is armed. `kind` says which
 * action {@link submitCode} performs.
 */
type CodePromptRequest =
    | { kind: 'remove'; method: string }
    | { kind: 'disable' }
    | { kind: 'regenerate' }
    | { kind: 'enroll'; method: string };

/**
 * The pending code prompt, if one is open — a method removal and a re-enrolment both ask
 * for a code before they proceed.
 */
const codePrompt = ref<CodePromptRequest>();

/**
 * Hands focus back to the control that opened the code prompt once it closes.
 */
useReturnFocus(() => codePrompt.value !== undefined);

/**
 * The code being typed into that prompt. Cleared each time the prompt opens.
 */
const codeInput = ref('');

/**
 * The code prompt's own blocked state — a wrong code, or any other failure, stays in the dialog
 * for another try rather than joining the toast queue, since the dialog never closes on failure.
 */
const {
    message: codePromptError,
    report: reportCodePromptError,
    clear: clearCodePromptError
} = useBlockingError();

/**
 * Opens the code prompt for a request, clearing whatever the last one left in it.
 *
 * @param request - What {@link codePrompt} becomes.
 */
const startCodePrompt = (request: CodePromptRequest) => {
    clearCodePromptError();
    codePrompt.value = request;
    codeInput.value = '';
};

/**
 * Confirms the destructive intent, then opens the code prompt for it.
 *
 * @param request - What is being confirmed and, on accept, what {@link codePrompt} becomes.
 */
const openCodePrompt = (request: { message: string; next: CodePromptRequest }) =>
    useDialogStore()
        .confirm({ message: request.message, color: 'error' })
        .then((accepted) => {
            if (accepted) startCodePrompt(request.next);
        });

/**
 * @param method - The armed method a row's "Remove" button names.
 * @returns Nothing; opens {@link codePrompt} after confirmation. The confirmation copy differs
 *  for the account's LAST factor, where removing it also discards the backup codes.
 */
const handleRemove = (method: string) =>
    openCodePrompt({
        message:
            (status.value?.methods.length ?? 0) <= 1
                ? t('two-factor.confirm-remove-last')
                : t('two-factor.confirm-remove', { method: methodLabel(method) }),
        next: { kind: 'remove', method }
    });

/**
 * @returns Nothing; opens {@link codePrompt} after confirmation.
 */
const handleDisableAll = () =>
    openCodePrompt({ message: t('two-factor.confirm-disable-all'), next: { kind: 'disable' } });

/**
 * @returns Nothing; opens {@link codePrompt} after confirmation — regenerating discards the
 *  current set, so this warns before minting a new one.
 */
const handleRegenerate = () =>
    openCodePrompt({
        message: t('two-factor.confirm-regenerate-codes'),
        next: { kind: 'regenerate' }
    });

/**
 * Runs the mutation a code-prompt request names, and says what to toast on success —
 * `undefined` for a regenerate or an enrollment, since the screen each opens IS the feedback.
 *
 * @param request - The pending {@link codePrompt} value.
 * @param code - The code just typed into the prompt.
 * @returns A promise resolving with the toast message, or `undefined`.
 */
const runCodePromptMutation = (
    request: CodePromptRequest,
    code: string
): Promise<string | undefined> => {
    if (request.kind === 'remove')
        return twoFactor
            .removeMethod(request.method, code)
            .then(() => t('two-factor.success-removed', { method: methodLabel(request.method) }));
    if (request.kind === 'disable')
        return twoFactor.disableAll(code).then(() => t('two-factor.success-disabled'));
    if (request.kind === 'enroll')
        // Started HERE, not in the dialog: a wrong code must stay in this prompt for another try.
        return twoFactor.setupMethod(request.method, code).then((payload) => {
            pendingSetup.value = payload;
            enrolling.value = request.method;
            return undefined;
        });
    return twoFactor.regenerateBackupCodes(code).then((result) => {
        revealedBackupCodes.value = result?.backupCodes;
        return undefined;
    });
};

/** A request of the code prompt is out: it stays until the server answers, and sends nothing more. */
const promptBusy = computed(() => mutatingWithCode.value || sendingCode.value);

/**
 * Submits the code prompt's pending mutation.
 *
 * @returns Nothing; success is toasted (when there is one) and the prompt closes. A wrong code,
 *  or any other failure, blocks the dialog in place ({@link codePromptError}) and stays open for
 *  another try — the confirmation already happened, no reason to lose it.
 */
const submitCode = () => {
    if (promptBusy.value || !codePrompt.value || !codeInput.value) return;
    const request = codePrompt.value;
    clearCodePromptError();
    return runCodePromptMutation(request, codeInput.value)
        .then((toastMessage) => {
            if (toastMessage) addMessage(toastMessage);
            codePrompt.value = undefined;
        })
        .catch((error) => reportCodePromptError(error));
};

/**
 * The armed method that can mail a code to a signed-in caller, if any — what an account whose only
 * factor is delivered needs, since it has no device to read one off. The server's own `delivers`
 * flag decides, never a check on the method name. None while the server says the emailed codes are
 * off: a code mailed then would not work.
 */
const deliveredMethod = computed(() =>
    status.value?.factorsOff ? undefined : status.value?.methods.find((row) => row.delivers)?.method
);

/**
 * Mails a code for the prompt that is open, so the caller can prove themselves without spending a
 * backup code. A refusal stays in the prompt, where the visitor is looking.
 *
 * @returns Nothing; the answer starts the resend countdown this button reads.
 */
const sendProofCode = () => {
    if (promptBusy.value || !deliveredMethod.value) return;
    clearCodePromptError();
    return twoFactor
        .sendMethodCode(deliveredMethod.value)
        .then(() => addMessage(t('two-factor.code-sent')))
        .catch((error: unknown) => reportCodePromptError(error));
};

/**
 * Rows to offer an "Add" button for — the server's own `enrollable` flag decides, never a check
 * on the method name, so a method this deployment adds later needs no code change here.
 */
const availableToEnroll = computed(() => status.value?.available.filter((row) => row.enrollable));

/**
 * The rest: rows the server refused to offer, rendered as its own `reason` and nothing else.
 */
const unavailable = computed(() => status.value?.available.filter((row) => !row.enrollable));
</script>

<template>
    <div>
        <v-divider class="my-6" />

        <div class="mb-4 flex items-center justify-between">
            <h2 ref="heading" tabindex="-1" class="text-lg font-semibold">
                {{ t('two-factor.panel-title') }}
            </h2>
            <v-chip :color="status?.enabled ? 'success' : undefined" size="small">
                {{
                    status?.enabled
                        ? t('two-factor.panel-status-on')
                        : t('two-factor.panel-status-off')
                }}
            </v-chip>
        </div>
        <p class="mb-4 opacity-80">{{ t('two-factor.panel-intro') }}</p>

        <div v-if="status?.methods.length" class="mb-4" data-test="two-factor-armed">
            <h3 class="mb-2 text-sm font-semibold uppercase opacity-muted">
                {{ t('two-factor.armed-title') }}
            </h3>
            <v-list density="compact">
                <v-list-item v-for="row in status.methods" :key="row.method">
                    <v-list-item-title>
                        {{ methodLabel(row.method) }}
                        <span v-if="row.target" class="opacity-muted">— {{ row.target }}</span>
                    </v-list-item-title>
                    <template #append>
                        <v-btn
                            v-if="!row.delivers"
                            variant="text"
                            :size="actionSize"
                            :data-test="`two-factor-replace-${row.method}`"
                            @click="openEnroll(row.method)"
                        >
                            {{
                                t('two-factor.button-replace-named', {
                                    method: methodLabel(row.method)
                                })
                            }}
                        </v-btn>
                        <v-btn
                            variant="text"
                            color="error"
                            :size="actionSize"
                            :aria-label="
                                t('two-factor.button-remove-named', {
                                    method: methodLabel(row.method)
                                })
                            "
                            :data-test="`two-factor-remove-${row.method}`"
                            @click="handleRemove(row.method)"
                        >
                            {{ t('two-factor.button-remove') }}
                        </v-btn>
                    </template>
                </v-list-item>
            </v-list>
        </div>

        <v-alert
            v-if="status?.factorsOff"
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-4"
            data-test="two-factor-factors-off"
        >
            {{ t('two-factor.factors-off-warning') }}
        </v-alert>

        <div v-if="availableToEnroll?.length" class="mb-4" data-test="two-factor-available">
            <h3 class="mb-2 text-sm font-semibold uppercase opacity-muted">
                {{ t('two-factor.available-title') }}
            </h3>
            <v-list density="compact">
                <v-list-item v-for="row in availableToEnroll" :key="row.method">
                    <v-list-item-title>{{ methodLabel(row.method) }}</v-list-item-title>
                    <template #append>
                        <v-btn
                            variant="tonal"
                            :size="actionSize"
                            :data-test="`two-factor-add-${row.method}`"
                            @click="openEnroll(row.method)"
                        >
                            {{ t('two-factor.button-add') }}
                        </v-btn>
                    </template>
                </v-list-item>
            </v-list>
        </div>

        <!-- Not enrollable — the server's own reason, verbatim; never restated or second-guessed. -->
        <p
            v-for="row in unavailable"
            :key="row.method"
            class="mb-2 text-sm opacity-muted"
            data-test="two-factor-unavailable"
        >
            {{ row.reason }}
        </p>

        <div v-if="status && status.enabled" class="mb-4 flex items-center justify-between gap-2">
            <p
                class="text-sm"
                :class="status.backupCodesRemaining === 0 ? 'text-error' : 'opacity-muted'"
            >
                {{
                    status.backupCodesRemaining === 0
                        ? t('two-factor.backup-codes-remaining-zero')
                        : t(
                              'two-factor.backup-codes-remaining',
                              { count: status.backupCodesRemaining },
                              status.backupCodesRemaining
                          )
                }}
            </p>
            <v-btn
                variant="text"
                :size="actionSize"
                data-test="two-factor-regenerate-codes"
                @click="handleRegenerate"
            >
                {{ t('two-factor.button-regenerate-codes') }}
            </v-btn>
        </div>

        <v-btn
            v-if="status?.enabled"
            variant="text"
            color="error"
            :size="actionSize"
            data-test="two-factor-disable-all"
            @click="handleDisableAll"
        >
            {{ t('two-factor.button-turn-off') }}
        </v-btn>

        <!-- Enrollment dialog -->
        <v-dialog
            :fullscreen="fullscreen"
            :model-value="!!enrolling"
            :max-width="DIALOG_MAX_WIDTH.form"
            persistent
            aria-labelledby="two-factor-enroll-title"
        >
            <TwoFactorEnroll
                v-if="enrolling"
                :method="enrolling"
                :initial-setup="pendingSetup"
                @close="handleEnrollClose"
            />
        </v-dialog>

        <!-- Backup codes — blocking, shown once, right after a method is confirmed on an account holding no codes -->
        <v-dialog
            :fullscreen="fullscreen"
            :model-value="!!revealedBackupCodes"
            :max-width="DIALOG_MAX_WIDTH.form"
            persistent
            aria-labelledby="two-factor-backup-codes-title"
        >
            <TwoFactorBackupCodes
                v-if="revealedBackupCodes"
                :codes="revealedBackupCodes"
                @done="handleBackupCodesDone"
            />
        </v-dialog>

        <!-- The shared code prompt, for remove-one and disable-all -->
        <v-dialog
            :fullscreen="fullscreen"
            :model-value="!!codePrompt"
            :max-width="DIALOG_MAX_WIDTH.narrow"
            persistent
            aria-labelledby="two-factor-code-prompt-title"
        >
            <v-card v-if="codePrompt">
                <v-card-title id="two-factor-code-prompt-title">{{
                    t('two-factor.label-code')
                }}</v-card-title>
                <v-card-text>
                    <p class="mb-2 text-sm opacity-muted">{{ t('two-factor.label-code-hint') }}</p>
                    <v-btn
                        v-if="deliveredMethod"
                        variant="tonal"
                        :size="actionSize"
                        class="mb-2"
                        :disabled="secondsUntilResend > 0 || promptBusy"
                        :loading="sendingCode"
                        data-test="two-factor-code-prompt-send"
                        @click="sendProofCode"
                    >
                        {{
                            secondsUntilResend > 0
                                ? t('two-factor.button-resend-in', { seconds: secondsUntilResend })
                                : t('two-factor.button-email-code')
                        }}
                    </v-btn>
                    <form novalidate @submit.prevent="submitCode">
                        <v-text-field
                            v-model="codeInput"
                            autocomplete="one-time-code"
                            :label="t('two-factor.label-code')"
                            data-test="two-factor-code-prompt-input"
                            @update:model-value="clearCodePromptError"
                        />
                    </form>
                    <InlineErrorAlert
                        :message="codePromptError"
                        data-test="two-factor-code-prompt-error"
                    />
                </v-card-text>
                <v-card-actions>
                    <v-spacer />
                    <v-btn
                        variant="text"
                        :disabled="promptBusy"
                        data-test="two-factor-code-prompt-cancel"
                        @click="codePrompt = undefined"
                    >
                        {{ t('two-factor.button-cancel') }}
                    </v-btn>
                    <v-btn
                        color="primary"
                        variant="flat"
                        :disabled="!codeInput"
                        :loading="mutatingWithCode"
                        data-test="two-factor-code-prompt-submit"
                        @click="submitCode"
                    >
                        {{ t('two-factor.button-confirm') }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>
