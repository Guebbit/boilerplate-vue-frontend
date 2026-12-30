<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'AppVerificationBanner'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The "please confirm your email" banner, mounted in the shell so it rides EVERY page: the
 * checkout refuses an unproved address (`EMAIL_NOT_VERIFIED`), and a warning a visitor only meets
 * at the till is a warning that arrived too late.
 */
import { onUnmounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import {
    emailVerifyResendRetryAfter,
    isAlreadyVerified,
    resendEmailVerification
} from '../email-verification.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { formatDeadline } from '@/infrastructure/utils/formatters.ts';
import { asPassive } from '@/infrastructure/http/passive.ts';
import { useAccountProfileStore } from '../stores/profile.ts';

/**
 * Translator for the banner's own copy.
 */
const { t } = useI18n();

/**
 * Toast dispatcher, used to report the resend's outcome.
 */
const { addMessage } = useNotificationsStore();

/**
 * The shell's projection of the signed-in visitor — the one thing hydrated on every page load,
 * unlike the account module's full record, which only the profile page fetches.
 */
const { viewer } = storeToRefs(useSessionStore());

/**
 * Seconds left on the server's own resend cooldown, counted down to re-enable the button. Zero
 * means it may be pressed.
 */
const cooldown = ref(0);

/**
 * The interval driving `cooldown`, kept so it can be cleared — on reaching zero, and on unmount,
 * since a banner that rides every page outlives any one of them.
 */
let ticker: ReturnType<typeof setInterval> | undefined;

/**
 * Starts the countdown the server just handed back.
 *
 * @param seconds - the cooldown from `resendAfter`; 0 or less leaves the button enabled
 */
const startCooldown = (seconds: number) => {
    if (seconds <= 0) return;
    cooldown.value = seconds;
    clearInterval(ticker);
    ticker = setInterval(() => {
        cooldown.value -= 1;
        if (cooldown.value <= 0) clearInterval(ticker);
    }, 1000);
};

/**
 * Reads the account again when the person comes back to the tab: the address may have been proved
 * in another one. Passive, since coming back is not acting for the staff idle clock. Nobody asked
 * for the read, so its failure is swallowed and the banner stays.
 */
const onVisibilityChange = () => {
    if (document.visibilityState !== 'visible' || !viewer.value || viewer.value.verified) return;
    useAccountProfileStore()
        .fetchProfile(true, undefined, asPassive())
        .catch(() => undefined);
};

// https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event
document.addEventListener('visibilitychange', onVisibilityChange);

onUnmounted(() => {
    clearInterval(ticker);
    document.removeEventListener('visibilitychange', onVisibilityChange);
});

/**
 * Re-sends the verification email — the banner's one action.
 *
 * The cooldown comes from the response, never from a number chosen here: the endpoint answers 429
 * inside its own window, so a client that invents its own would eventually disagree with it.
 *
 * @returns A promise settling once the send is answered, a toast reporting it (or the 409 for an
 *  already verified account). `undefined` for a press made while one still travels: it sends nothing.
 */
const handleResendVerification = singleFlight(() =>
    resendEmailVerification()
        .then((resendAfter) => {
            startCooldown(resendAfter);
            addMessage(t('verification-banner.sent'));
        })
        .catch((error) => {
            /**
             * Signup already sent the first link, so the first press can land inside the
             * server's cooldown: count down ITS number rather than leave the button pressable.
             */
            startCooldown(emailVerifyResendRetryAfter(error) ?? 0);
            notifyErrorMessages(addMessage, error);
            /**
             * Proved somewhere else: the read takes the banner away. Its failure is swallowed, as
             * the sentence above has already answered the press.
             */
            if (isAlreadyVerified(error))
                return useAccountProfileStore()
                    .fetchProfile(true)
                    .then(
                        () => undefined,
                        () => undefined
                    );
        })
);
</script>

<template>
    <v-alert
        v-if="viewer && !viewer.verified"
        type="warning"
        variant="tonal"
        density="compact"
        tile
        data-test="verify-banner"
        class="verify-banner wrap-anywhere"
    >
        {{
            viewer.unverifiedLockAt
                ? t('verification-banner.message-dated', {
                      email: viewer.email,
                      date: formatDeadline(viewer.unverifiedLockAt)
                  })
                : t('verification-banner.message')
        }}
        <template #append>
            <!-- On a phone the button sits under the text: its label starts where the text does, so
                 drop the gap Vuetify leaves beside it and the button's own padding. -->
            <v-btn
                variant="text"
                size="small"
                class="max-sm:-ms-7"
                data-test="verify-resend"
                :disabled="cooldown > 0"
                @click="handleResendVerification"
            >
                {{
                    cooldown > 0
                        ? t('verification-banner.button-resend-wait', { seconds: cooldown })
                        : t('verification-banner.button-resend')
                }}
            </v-btn>
        </template>
    </v-alert>
</template>

<style scoped>
/* On a phone the button stands under the text, so the text has the full width. */
@media (max-width: 599.98px) {
    /* css-allow vuetify-root-override -- no prop moves the append area under the text */
    .verify-banner {
        grid-template-areas:
            'prepend content'
            '. append';
    }
}
</style>
