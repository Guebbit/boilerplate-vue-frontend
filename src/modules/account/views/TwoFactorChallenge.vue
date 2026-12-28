<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'TwoFactorChallengePage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The login flow's second step: submit a code (or a backup code) against the challenge
 * `Login.vue` opened. Public route — the challenge token IS the credential, not a session — so a
 * visitor who lands here with none (a reload, a bookmarked URL) is bounced back to `Login`.
 */
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useAccountTwoFactorStore } from '../stores/two-factor.ts';
import { useAccountDeletionRestoreStore } from '../stores/deletion-restore.ts';
import { usePostLoginRedirect } from '../composables/use-post-login-redirect.ts';
import { useExpiryCountdown, useCountdownAnnouncement } from '../composables/use-countdown.ts';
import { useMethodLabel } from '../composables/use-method-label.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { usePageGone } from '@/infrastructure/utils/use-page-gone.ts';
import { isRateLimited } from '@/infrastructure/utils/errors.ts';
import { getRateLimitPolicy, getRateLimitWait } from '@/infrastructure/http/envelope.ts';
import { isTwoFactorOff } from '../two-factor-off.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Translates a second-factor method name into its label.
 */
const { methodLabel } = useMethodLabel();

/**
 * Router instance, for the navigations this file performs.
 */
const router = useRouter();

/**
 * Whether the person has left this page by the time the answer lands.
 */
const pageGone = usePageGone();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The two-factor store, held whole: its actions and its `storeToRefs` slice are both read.
 */
const twoFactor = useAccountTwoFactorStore();

/**
 * The pending challenge, its delivery target, the resend countdown, and whether a call is in
 * flight.
 */
const { challenge, delivery, secondsUntilResend, loading } = storeToRefs(twoFactor);

/**
 * Sends the visitor wherever they were headed before the login wall.
 */
const { redirectAfterLogin } = usePostLoginRedirect();

/**
 * Counts down the CHALLENGE itself, not a delivered code's own (shorter) expiry — the challenge
 * is what stops accepting a submission at all.
 */
const { secondsLeft: secondsUntilChallengeExpires } = useExpiryCountdown(
    computed(() => challenge.value?.expiresAt)
);

/**
 * The challenge countdown's OWN screen-reader announcement — 60/30/10s and expired only,
 * never every tick. The visible ticking number beside it is not itself a live region.
 */
const { announcement: challengeExpiryAnnouncement } = useCountdownAnnouncement(
    secondsUntilChallengeExpires,
    (seconds) => t('two-factor-challenge-page.expires-in', { seconds }),
    () => t('two-factor-challenge-page.expired')
);

/**
 * Which armed method is currently offered. Set on mount to the challenge's `defaultMethod` — the
 * cheapest one for the visitor — falling back to the first armed method.
 */
const selectedMethod = ref<string>();

/**
 * The method currently selected, resolved against the challenge's own list.
 */
const activeMethod = computed(() =>
    challenge.value?.methods.find((entry) => entry.method === selectedMethod.value)
);

/**
 * Whether a backup code is being entered instead of the armed method's own code — a UI mode, not
 * a different field: the server tells the two apart from the code's own shape.
 */
const usingBackupCode = ref(false);

/**
 * Whether a 429 on submit ended this challenge. Terminal: the challenge is cleared, so this flag is
 * what keeps the page up to say why and offer the way back.
 */
const lockedOut = ref(false);

/**
 * What the 429 was: the per-challenge guess budget (`mfa-challenge`: only a fresh login helps) or
 * the per-account wrong-code lock (waiting helps).
 */
const lockKind = ref<'budget' | 'lock'>('budget');

/**
 * How long the account lock still runs, in whole minutes rounded up; `undefined` when the answer
 * carried no wait.
 */
const lockMinutes = ref<number>();

/**
 * The words for {@link lockedOut}: today's "sign in again" for a spent budget, the wait for the
 * account lock. No ticking countdown: a number that changes every second is not announced.
 */
const lockedMessage = computed(() => {
    if (lockKind.value === 'budget') return t('two-factor-challenge-page.locked-out');
    const minutes = lockMinutes.value;
    return minutes === undefined
        ? t('two-factor-challenge-page.locked-wait-unknown')
        : t('two-factor-challenge-page.locked-wait', { count: minutes }, minutes);
});

/**
 * The wrapper of the lock message, given focus when it appears so a screen reader reads it.
 */
const lockedAlert = ref<HTMLElement>();

/**
 * The code being typed, submitted against the live challenge.
 */
const code = ref('');

/**
 * Picks the method to offer first, or leaves — no live challenge to answer means a reload, a
 * bookmarked URL, or a challenge already spent, and there is nothing here to recover.
 */
onMounted(() => {
    if (!challenge.value) {
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
        void router.replace(routerLinkI18n({ name: 'Login' }));
        return;
    }
    selectedMethod.value = challenge.value.defaultMethod ?? challenge.value.methods[0]?.method;
});

/**
 * The resend button's own blocked state — its own dedicated control, separate from the code
 * form below, so it gets its own instance rather than sharing the submit's.
 */
const {
    message: sendError,
    type: sendErrorType,
    report: reportSendError,
    clear: clearSendError
} = useBlockingError();

/**
 * The code form's own blocked state — a wrong or expired code names no field, so it lands here
 * instead of a toast, next to the submit button.
 */
const {
    message: submitError,
    type: submitErrorType,
    report: reportSubmitError,
    clear: clearSubmitError
} = useBlockingError();

/**
 * Sends a fresh code through the selected delivered method. A press while one travels sends
 * nothing.
 *
 * @returns Nothing; success is a toast and starts the resend cooldown, a failure blocks the
 *  button in place ({@link sendError}).
 */
const handleSend = () => {
    if (loading.value || !selectedMethod.value) return;
    clearSendError();
    return twoFactor
        .sendLoginCode(selectedMethod.value)
        .then(() => addMessage(t('two-factor.code-sent')))
        .catch((error) => reportSendError(error));
};

/**
 * Submits the code against the live challenge; on success, hands off to the same redirect a plain
 * login takes.
 *
 * @returns Nothing; a wrong or expired code blocks the form in place ({@link submitError})
 *  rather than a field error — there is no form field the server names one against.
 */
const handleSubmit = () => {
    clearSubmitError();
    return twoFactor
        .submitLoginCode(code.value)
        .then((outcome) => {
            if (outcome !== 'deletion-pending') return redirectAfterLogin();
            /**
             * The second factor passed for an account in its deletion grace: no session yet, the
             * restore offer is open and the visitor answers it on its own page. Whoever left has
             * nobody to answer it, and the next visitor must not find it.
             */
            if (pageGone()) {
                useAccountDeletionRestoreStore().clear();
                return;
            }
            return router.push(routerLinkI18n({ name: 'AccountRestoreChallenge' }));
        })
        .then(() => undefined)
        .catch((error: unknown) => {
            reportSubmitError(error);
            /**
             * The server's "off" answer names the way on: only a backup code works now.
             */
            if (isTwoFactorOff(error)) usingBackupCode.value = true;
            /**
             * A 429 on a guess ends this challenge, whichever limiter said it: the per-challenge
             * budget (`mfa-challenge`) wants a fresh login, the account lock wants a wait first.
             */
            if (!isRateLimited(error)) return;
            const seconds = getRateLimitWait(error);
            lockKind.value = getRateLimitPolicy(error) === 'mfa-challenge' ? 'budget' : 'lock';
            lockMinutes.value = seconds === undefined ? undefined : Math.ceil(seconds / 60);
            lockedOut.value = true;
            twoFactor.clearChallenge();
            // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nextTick only rejects if its callback throws, and this one cannot
            void nextTick(() => lockedAlert.value?.focus());
        });
};

// A spent or abandoned challenge must not survive to the next visit to this route.
onUnmounted(twoFactor.clearChallenge);
</script>

<template>
    <div v-if="challenge || lockedOut" id="two-factor-challenge-page">
        <v-card class="narrow-column max-w-md p-8">
            <template v-if="lockedOut">
                <div ref="lockedAlert" tabindex="-1" class="mb-4">
                    <InlineErrorAlert
                        :message="lockedMessage"
                        data-test="two-factor-challenge-locked-out"
                    />
                </div>
                <RouterLink
                    :to="routerLinkI18n({ name: 'Login' })"
                    class="text-link block text-center text-sm underline"
                    data-test="two-factor-challenge-back-to-login"
                >
                    {{ t('two-factor-challenge-page.link-back-to-login') }}
                </RouterLink>
            </template>
            <template v-else-if="challenge">
                <p class="mb-4 opacity-80">{{ t('two-factor-challenge-page.intro') }}</p>

                <v-select
                    v-if="challenge.methods.length > 1"
                    v-model="selectedMethod"
                    :items="
                        challenge.methods.map((entry) => ({
                            value: entry.method,
                            title: methodLabel(entry.method)
                        }))
                    "
                    :label="t('two-factor-challenge-page.label-method')"
                    class="mb-2"
                />

                <template v-if="activeMethod?.delivers">
                    <v-btn
                        variant="tonal"
                        block
                        class="mb-4"
                        :disabled="secondsUntilResend > 0"
                        :loading="loading"
                        data-test="two-factor-challenge-send"
                        @click="handleSend"
                    >
                        {{
                            secondsUntilResend > 0
                                ? t('two-factor-challenge-page.button-resend-in', {
                                      seconds: secondsUntilResend
                                  })
                                : t('two-factor-challenge-page.button-send')
                        }}
                    </v-btn>
                    <!-- Announces the delivery so a screen-reader user learns a code was sent without
                     having to discover the toast. -->
                    <p v-if="delivery" role="status" class="mb-4 text-sm opacity-80">
                        {{ t('two-factor.sent-to', { target: delivery.sentTo }) }}
                    </p>
                    <InlineErrorAlert
                        :message="sendError"
                        :type="sendErrorType"
                        class="mb-4"
                        data-test="two-factor-challenge-send-error"
                    />
                </template>

                <form novalidate @submit.prevent="handleSubmit">
                    <v-text-field
                        v-model="code"
                        autocomplete="one-time-code"
                        :inputmode="usingBackupCode ? 'text' : 'numeric'"
                        :label="
                            usingBackupCode
                                ? t('two-factor-challenge-page.label-backup-code')
                                : t('two-factor-challenge-page.label-code')
                        "
                        class="mb-2"
                        data-test="two-factor-challenge-code"
                    />

                    <!-- The challenge's own ticking countdown, distinct from the resend cooldown
                     above — NOT a live region: re-rendering `role="status"` every second is what
                     used to flood a screen reader with "299… 298… 297…". The paired live
                     region right below speaks only at 60/30/10s and expired. -->
                    <p class="mb-1 text-sm opacity-muted">
                        {{
                            secondsUntilChallengeExpires > 0
                                ? t('two-factor-challenge-page.expires-in', {
                                      seconds: secondsUntilChallengeExpires
                                  })
                                : t('two-factor-challenge-page.expired')
                        }}
                    </p>
                    <p role="status" class="sr-only">{{ challengeExpiryAnnouncement }}</p>

                    <RouterLink
                        :to="routerLinkI18n({ name: 'Login' })"
                        class="text-link mb-4 block text-sm underline"
                        data-test="two-factor-challenge-back-to-login"
                    >
                        {{ t('two-factor-challenge-page.link-back-to-login') }}
                    </RouterLink>

                    <v-btn
                        type="submit"
                        color="primary"
                        size="large"
                        block
                        :disabled="loading || secondsUntilChallengeExpires <= 0"
                        :loading="loading"
                        data-test="two-factor-challenge-submit"
                    >
                        {{ t('two-factor-challenge-page.button-submit') }}
                    </v-btn>
                    <InlineErrorAlert
                        :message="submitError"
                        :type="submitErrorType"
                        class="mt-4"
                        data-test="two-factor-challenge-submit-error"
                    />
                </form>

                <div class="mt-4 flex justify-center">
                    <v-btn
                        variant="text"
                        data-test="two-factor-challenge-use-backup-code"
                        @click="usingBackupCode = !usingBackupCode"
                    >
                        {{
                            usingBackupCode
                                ? t('two-factor-challenge-page.link-use-code')
                                : t('two-factor-challenge-page.link-use-backup-code')
                        }}
                    </v-btn>
                </div>
            </template>
        </v-card>
    </div>
</template>
