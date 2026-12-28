<script setup lang="ts">
/**
 * @module
 * Step-up re-authentication prompt: mounted once by `LayoutDefault.vue`, beside `<DialogHost />`.
 * Asks the server which method this account can use, then shows that one: a password field, or —
 * for an account with no password — a "send code" button and a field for the mailed code. When the
 * server's challenge lists `otp` in `details.methods`, one more field asks for the code, whether or
 * not the account has a factor armed: the code is sent beside the first proof, in one call. On
 * submit it calls `useReauthStore().reauth()` itself — the interceptor that opened it only needed
 * to know when a fresh session exists, not how one gets there — and a wrong answer stays open for
 * another try rather than closing. Beside that second-factor field: a switch to type a backup code
 * (the number pad stays for app codes) and, for an account whose emailed code is armed, an "Email me
 * a code" button. See docs/modules/account.md.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { DIALOG_MAX_WIDTH } from '@/ui/organisms/dialog-width.ts';
import { computed, nextTick, onUnmounted, ref, useId, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import DialogShell from '@/ui/organisms/DialogShell.vue';
import type { VTextField } from 'vuetify/components';
import { useReauthPromptStore } from '@/infrastructure/http/reauth-prompt.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import {
    reauthMethods,
    reauthSendRetryAfter,
    sendReauthCode,
    useReauthStore
} from '../stores/reauth.ts';
import { absentIs, getErrorMessage, isRateLimited } from '@/infrastructure/utils/errors.ts';
import { getRateLimitWait } from '@/infrastructure/http/envelope.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { isTwoFactorOff } from '../two-factor-off.ts';
import { useAmbientError } from '@/infrastructure/utils/use-ambient-error.ts';
import { useAccountTwoFactorStore } from '../stores/two-factor.ts';
import type { ReauthMethod, ReauthRequest } from '@types';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * The prompt queue this dialog renders and answers.
 */
const reauthDialog = useReauthPromptStore();

/**
 * Whether a re-authentication call is in flight.
 */
const { reauthing } = storeToRefs(useReauthStore());

/**
 * Id of the body copy, referenced by the dialog's `aria-describedby`.
 */
const messageId = useId();

/**
 * The password field. Cleared every time the prompt opens — never carried over from a previous,
 * unrelated step-up.
 */
const password = ref('');

/**
 * The last attempt's message, shown inline; `undefined` once the field is edited again.
 */
const errorMessage = ref<string>();

/**
 * The password input, focused by hand rather than the `autofocus` attribute — a11y lint forbids
 * it, since a plain HTML autofocus fires on first paint even for a dialog that opens later.
 */
const passwordField = ref<VTextField>();

/**
 * The mailed-code input, focused once a code has been requested.
 */
const codeField = ref<VTextField>();

/**
 * The second-factor input, focused once its emailed code was sent.
 */
const otpField = ref<VTextField>();

/**
 * The code typed from the mail. Cleared with the prompt, like {@link password}.
 */
const code = ref('');

/**
 * A second-factor code (authenticator or backup), cleared with the prompt like the rest.
 */
const otp = ref('');

/**
 * Whether this prompt must collect a second-factor code — the server's own demand, from the 401
 * that opened it, rather than a guess from the profile.
 */
const otpRequired = computed(() => reauthDialog.requiredMethods.includes('otp'));

/**
 * What this account can answer with, in the server's order; `undefined` while it is being asked.
 */
const methods = ref<ReauthMethod[]>();

/**
 * The method on show: the first the server listed. The list is ordered for the visitor, so the
 * first is the one to offer.
 */
const method = computed(() => methods.value?.[0]);

/**
 * Whether the server has answered and offered nothing — an account with no password on a
 * deployment that cannot mail. A dead end told as one, not a form nobody can pass.
 */
const noMethod = computed(() => methods.value?.length === 0);

/**
 * Whether a code has been requested in this prompt, which swaps the hint under the button.
 */
const sent = ref(false);

/**
 * Seconds left on the server's resend cooldown; zero means "send code" may be pressed.
 */
const cooldown = ref(0);

/**
 * The interval driving {@link cooldown}, kept to be cleared at zero, on reopening and on unmount.
 */
let ticker: ReturnType<typeof setInterval> | undefined;

/**
 * Starts the countdown the server just handed back.
 *
 * @param seconds - The cooldown from `resendAfter` or a 429's `retryAfter`; zero or less is none.
 */
const startCooldown = (seconds: number) => {
    clearInterval(ticker);
    cooldown.value = Math.max(0, seconds);
    if (seconds <= 0) return;
    ticker = setInterval(() => {
        cooldown.value -= 1;
        if (cooldown.value <= 0) clearInterval(ticker);
    }, 1000);
};

onUnmounted(() => {
    clearInterval(ticker);
});

/**
 * Asks the server which method applies and focuses the field it brings.
 *
 * @returns A promise settling once the list is known; a failure shows in the dialog.
 */
const loadMethods = () =>
    reauthMethods()
        .then((list) => {
            methods.value = list;
            // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nextTick only rejects if its callback throws, and this one cannot
            if (list[0] === 'password') void nextTick(() => passwordField.value?.focus());
        })
        .catch((error: unknown) => {
            methods.value = undefined;
            errorMessage.value = getErrorMessage(error);
        });

/**
 * The account's 2FA store: its status says whether an emailed code is armed, and it sends one.
 */
const twoFactor = useAccountTwoFactorStore();

/**
 * Seconds left on the emailed code's resend cooldown, from the store.
 */
const { status: twoFactorStatus, secondsUntilResend: emailCodeCooldown } = storeToRefs(twoFactor);

/**
 * Toasts a background read's failure; the status read has no field to host an inline error.
 */
const onAmbientError = useAmbientError();

/**
 * Whether the second-factor field takes a backup code instead of an app code: a different input
 * mode, not a different field — the server tells the two apart from the code's own shape.
 */
const useBackupCode = ref(false);

/**
 * The armed method that mails a code, if the server says its code still works (not switched off).
 * The server's own `delivers` flag decides, never a check on the method name.
 */
const deliveredMethod = computed(() =>
    twoFactorStatus.value?.factorsOff
        ? undefined
        : twoFactorStatus.value?.methods.find((row) => row.delivers)?.method
);

/**
 * Whether the hourly send budget (or the account lock) is refusing right now: the button waits it
 * out instead of being hammered. Cleared by {@link blockTimer}; not a ticking number, so nothing
 * announces it every second.
 */
const emailCodeBlocked = ref(false);

/**
 * Whether the account lock refused the last submit: submit waits too, for as long as the server said.
 */
const submitBlocked = ref(false);

/**
 * The timers behind {@link emailCodeBlocked} and {@link submitBlocked}, kept to be cleared on
 * reopening and on unmount.
 */
let blockTimers: ReturnType<typeof setTimeout>[] = [];

/**
 * Raises a flag for as long as the server said to wait.
 *
 * @param flag - The flag to hold up.
 * @param error - The refusal: its `retryAfter`, in seconds; absent, a minute.
 */
const blockFor = (flag: typeof emailCodeBlocked, error: unknown) => {
    const seconds = getRateLimitWait(error) ?? 60;
    flag.value = true;
    blockTimers.push(
        setTimeout(() => {
            flag.value = false;
        }, seconds * 1000)
    );
};

onUnmounted(() => {
    for (const timer of blockTimers) clearTimeout(timer);
});

watch(
    () => reauthDialog.isOpen,
    (open) => {
        if (!open) return;
        password.value = '';
        code.value = '';
        otp.value = '';
        useBackupCode.value = false;
        for (const timer of blockTimers) clearTimeout(timer);
        blockTimers = [];
        emailCodeBlocked.value = false;
        submitBlocked.value = false;
        sent.value = false;
        methods.value = undefined;
        errorMessage.value = undefined;
        startCooldown(0);
        // The status says whether an emailed code is armed, so the button is only offered when it is.
        if (otpRequired.value) twoFactor.fetchStatus().catch(onAmbientError);
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- loadMethods shows its failure in the dialog
        void loadMethods();
    },
    // Also on mount: the dialog may be created while a prompt is already open.
    { immediate: true }
);

/**
 * Whether the dialog is showing. Closing it any way other than a successful submit — Escape, the
 * scrim, the cancel button — rejects the interceptor's parked requests: there is no "try later"
 * for a request that already needs a fresh session to succeed.
 */
const isOpen = computed({
    get: () => reauthDialog.isOpen,
    set: (open) => {
        if (!open) reauthDialog.rejectStepUp(new Error('REAUTH_CANCELED'));
    }
});

/**
 * The tagged body for whichever method is on show; `undefined` while its field is empty.
 */
const proof = computed<ReauthRequest | undefined>(() => {
    if (otpRequired.value && !otp.value) return undefined;
    const second = otpRequired.value ? { otp: otp.value } : {};
    if (method.value === 'password' && password.value)
        return { method: 'password', password: password.value, ...second };
    if (method.value === 'email' && code.value)
        return { method: 'email', code: code.value, ...second };
    return undefined;
});

/**
 * Proves the answer and, on success, tells the interceptor a fresh session exists.
 *
 * @returns A promise resolving once the attempt settles. The prompt stays open either way, since
 *  the parked requests are still worth retrying once the visitor can — but a wrong answer (422)
 *  and any other failure (network, 5xx) are told apart: retyping the same thing again is never
 *  the right next step for a failure the answer had nothing to do with.
 */
const submit = () => {
    if (!proof.value) return;
    const wrongKey =
        proof.value.method === 'password'
            ? 'reauth-dialog.error-wrong-password'
            : 'reauth-dialog.error-wrong-code';
    const session = useSessionStore();
    const asked = session.viewer?.id;
    return useReauthStore()
        .reauth(proof.value)
        .then(() => {
            reauthDialog.resolveStepUp();
        })
        .catch((error: unknown) => {
            /**
             * The person who asked has left: this answer (the refusal to adopt it, or a plain 422)
             * is not for whoever is typing in the prompt now, and must not clear what they typed.
             */
            if (session.viewer?.id !== asked) return;
            /**
             * With a second factor in the call the 422 may be either proof: the server's own
             * sentence says which, where the fixed wording could only guess.
             */
            errorMessage.value =
                absentIs(error, 422) && !otpRequired.value ? t(wrongKey) : getErrorMessage(error);
            // The server's "off" answer names the way on: only a backup code works now.
            if (isTwoFactorOff(error)) useBackupCode.value = true;
            // The account lock: its sentence already says the minutes; submit waits that long.
            if (isRateLimited(error) && otpRequired.value) blockFor(submitBlocked, error);
            password.value = '';
            code.value = '';
            otp.value = '';
        });
};

/**
 * Mails the second-factor code to a signed-in account that has a password. The password is proved
 * first, EVERY time (a resend after the cooldown too), because the send needs a fresh session and a
 * password alone earns one; then the code is sent, and the person types it into the field below.
 * The password stays in its field once this worked, so the final Confirm needs no retyping.
 *
 * @returns A promise settling once the send is answered. An answer that arrives after the prompt
 *  was canceled, or the person changed, sends nothing: no mail goes out for a prompt nobody has.
 */
const emailMeCode = () => {
    const method = deliveredMethod.value;
    if (!method || !password.value) return;
    const session = useSessionStore();
    const asked = session.viewer?.id;
    errorMessage.value = undefined;
    return useReauthStore()
        .reauth({ method: 'password', password: password.value })
        .then(() => {
            if (!reauthDialog.isOpen || session.viewer?.id !== asked) return;
            return twoFactor.sendMethodCode(method).then(() => {
                // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nextTick only rejects if its callback throws, and this one cannot
                void nextTick(() => otpField.value?.focus());
            });
        })
        .catch((error: unknown) => {
            if (session.viewer?.id !== asked) return;
            errorMessage.value = getErrorMessage(error);
            if (isRateLimited(error)) blockFor(emailCodeBlocked, error);
        });
};

/**
 * Asks for the mailed code and starts the server's own resend countdown. A press while one
 * travels sends nothing.
 *
 * @returns A promise settling once the send is answered. A 429 inside the cooldown starts the
 *  countdown from ITS number, so the button cannot be hammered while the server is refusing it.
 */
const sendCode = singleFlight(() => {
    errorMessage.value = undefined;
    return sendReauthCode()
        .then((resendAfter) => {
            startCooldown(resendAfter);
            sent.value = true;
            // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nextTick only rejects if its callback throws, and this one cannot
            void nextTick(() => codeField.value?.focus());
        })
        .catch((error: unknown) => {
            startCooldown(reauthSendRetryAfter(error) ?? 0);
            errorMessage.value = getErrorMessage(error);
        });
});
</script>

<template>
    <DialogShell
        v-slot="{ titleId }"
        v-model="isOpen"
        :max-width="DIALOG_MAX_WIDTH.narrow"
        persistent
        role="alertdialog"
        :aria-describedby="messageId"
        data-test="reauth-dialog"
    >
        <v-card v-if="reauthDialog.isOpen">
            <v-card-title :id="titleId">{{ t('reauth-dialog.title') }}</v-card-title>
            <v-card-text :id="messageId">
                <p v-if="method === 'email'" class="mb-4">
                    {{ t('reauth-dialog.intro-email') }}
                </p>
                <p v-else-if="!noMethod" class="mb-4">{{ t('reauth-dialog.intro') }}</p>
                <v-progress-linear
                    v-if="!methods && !errorMessage"
                    indeterminate
                    data-test="reauth-dialog-loading"
                />
                <v-alert
                    v-else-if="noMethod"
                    type="warning"
                    variant="tonal"
                    density="compact"
                    data-test="reauth-dialog-no-method"
                >
                    {{ t('reauth-dialog.no-method') }}
                </v-alert>
                <form v-else-if="method === 'password'" novalidate @submit.prevent="submit">
                    <v-text-field
                        ref="passwordField"
                        v-model="password"
                        type="password"
                        autocomplete="current-password"
                        :label="t('reauth-dialog.label-password')"
                        v-bind="fieldErrorProps(errorMessage ? [errorMessage] : [])"
                        data-test="reauth-dialog-password"
                    />
                    <template v-if="otpRequired">
                        <v-text-field
                            ref="otpField"
                            v-model="otp"
                            :inputmode="useBackupCode ? 'text' : 'numeric'"
                            autocomplete="one-time-code"
                            :label="t('reauth-dialog.label-otp')"
                            :hint="t('reauth-dialog.hint-otp')"
                            persistent-hint
                            data-test="reauth-dialog-otp"
                        />
                        <v-switch
                            v-model="useBackupCode"
                            :label="t('reauth-dialog.switch-backup-code')"
                            density="compact"
                            hide-details
                            data-test="reauth-dialog-backup-switch"
                        />
                        <v-btn
                            v-if="deliveredMethod"
                            variant="tonal"
                            class="mt-2"
                            :disabled="
                                !password || emailCodeCooldown > 0 || emailCodeBlocked || reauthing
                            "
                            data-test="reauth-dialog-email-code"
                            @click="emailMeCode"
                        >
                            {{
                                emailCodeCooldown > 0
                                    ? t('reauth-dialog.button-send-wait', {
                                          seconds: emailCodeCooldown
                                      })
                                    : t('two-factor.button-email-code')
                            }}
                        </v-btn>
                    </template>
                </form>
                <form v-else-if="method === 'email'" novalidate @submit.prevent="submit">
                    <v-btn
                        variant="tonal"
                        class="mb-4"
                        :disabled="cooldown > 0"
                        data-test="reauth-dialog-send"
                        @click="sendCode"
                    >
                        {{
                            cooldown > 0
                                ? t('reauth-dialog.button-send-wait', { seconds: cooldown })
                                : t('reauth-dialog.button-send')
                        }}
                    </v-btn>
                    <p v-if="sent" class="mb-4" role="status" data-test="reauth-dialog-sent">
                        {{ t('reauth-dialog.sent') }}
                    </p>
                    <v-text-field
                        ref="codeField"
                        v-model="code"
                        inputmode="numeric"
                        autocomplete="one-time-code"
                        :label="t('reauth-dialog.label-code')"
                        v-bind="fieldErrorProps(errorMessage ? [errorMessage] : [])"
                        data-test="reauth-dialog-code"
                    />
                    <template v-if="otpRequired">
                        <v-text-field
                            ref="otpField"
                            v-model="otp"
                            :inputmode="useBackupCode ? 'text' : 'numeric'"
                            autocomplete="one-time-code"
                            :label="t('reauth-dialog.label-otp')"
                            :hint="t('reauth-dialog.hint-otp')"
                            persistent-hint
                            data-test="reauth-dialog-otp"
                        />
                        <v-switch
                            v-model="useBackupCode"
                            :label="t('reauth-dialog.switch-backup-code')"
                            density="compact"
                            hide-details
                            data-test="reauth-dialog-backup-switch"
                        />
                        <p
                            class="mt-2 text-sm opacity-muted"
                            data-test="reauth-dialog-no-password-hint"
                        >
                            {{ t('reauth-dialog.hint-otp-no-password') }}
                        </p>
                    </template>
                </form>
                <p
                    v-if="errorMessage && !method"
                    class="text-error"
                    data-test="reauth-dialog-error"
                >
                    {{ errorMessage }}
                </p>
            </v-card-text>
            <v-card-actions>
                <v-spacer />
                <v-btn variant="text" data-test="reauth-dialog-cancel" @click="isOpen = false">
                    {{ t('generic.cancel') }}
                </v-btn>
                <v-btn
                    color="primary"
                    variant="flat"
                    :disabled="!proof || submitBlocked"
                    :loading="reauthing"
                    data-test="reauth-dialog-submit"
                    @click="submit"
                >
                    {{ t('reauth-dialog.button-submit') }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </DialogShell>
</template>
