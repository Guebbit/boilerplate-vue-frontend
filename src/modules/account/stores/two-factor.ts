/**
 * @module
 * Pinia store (Composition API form) for every 2FA surface: the account's armed/available
 * methods, the enrollment machine (setup → confirm → backup codes), and the login-time challenge
 * (send → submit). The `resendAfter` cooldown is held here rather than in each component, since
 * both the login challenge and the enrollment panel need the same server-driven number; the
 * ticking itself is `useCountdown`'s, the same primitive the views use for their own expiries.
 */
import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useNotificationsStore, useStructureRestApi } from '@guebbit/vue-toolkit';
import { queryClient } from '@/infrastructure/query-client.ts';
import { createRequestTickets } from '@/infrastructure/utils/request-ticket.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import {
    getTwoFactorStatus as apiGetTwoFactorStatus,
    setupTwoFactorMethod as apiSetupTwoFactorMethod,
    sendTwoFactorMethodCode as apiSendTwoFactorMethodCode,
    confirmTwoFactorMethod as apiConfirmTwoFactorMethod,
    removeTwoFactorMethod as apiRemoveTwoFactorMethod,
    disableTwoFactor as apiDisableTwoFactor,
    regenerateBackupCodes as apiRegenerateBackupCodes,
    sendTwoFactorCode as apiSendTwoFactorCode,
    loginTwoFactor as apiLoginTwoFactor,
    RememberTier
} from '@api';
import { getRetryAfter } from '@/infrastructure/http/envelope.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { useCredentialStore } from './credential.ts';
import { useCountdown } from '../composables/use-countdown.ts';
import { useAccountProfileStore } from './profile.ts';
import { useAccountDeletionRestoreStore } from './deletion-restore.ts';
import { ERROR_CODES } from '@api/error-codes';
import type { TwoFactorStatus, TwoFactorDelivery, TwoFactorMethodSummary } from '@types';
import type { LoginOutcome } from './auth.ts';

/**
 * The login-time challenge, as handed off by `useAccountAuthStore().login()`'s `mfa` branch, plus the
 * "remember me" choice the visitor made on the form it came from — an `MfaChallenge` response
 * carries no `remember` field, so the form's own choice has to survive the hop across the two
 * steps for {@link submitLoginCode} to send it on `LoginTwoFactorRequest`.
 *
 * `challenge` and `remember` are both absent for an OAuth-originated one — see
 * {@link beginOAuthChallenge}: the token itself never reaches this client at all, it travels in
 * an httpOnly cookie the backend reads instead, and OAuth has no "remember me" checkbox to carry.
 */
interface LoginChallenge {
    challenge?: string;
    expiresAt: string;
    methods: TwoFactorMethodSummary[];
    defaultMethod?: string;
    remember?: boolean;
}

/**
 * Re-reads the profile, then hands back the value a write produced. Every 2FA write changes the
 * user record and drops the tag held for `/account` (`infrastructure/http/etag.ts`); the read
 * hands it back, so the profile's next save is still checked.
 *
 * @param value - What the write returned.
 * @returns A promise resolving with that same value once the profile is fresh.
 */
const refetchProfileThen = <T>(value: T) =>
    useAccountProfileStore()
        .fetchProfile(true)
        .then(() => value);

/**
 * Account-wide 2FA: status, enrollment, and the login-time challenge.
 *
 * Deliberately one store rather than three: the enrollment machine and the status list answer the
 * same `GET /account/2fa`, and the login challenge shares the resend countdown with enrollment's
 * own "send me a code" step. Follows `stores/sessions.ts` — plain refs, actions that re-read from
 * the server rather than patch state locally.
 */
export const useAccountTwoFactorStore = defineStore('account-two-factor', () => {
    /**
     * The toolkit's REST slice for this store: the loading flag and the `fetchAny` wrapper
     * every action below goes through; `isLoading` backs the per-action computeds below.
     */
    /**
     * Every keyed `fetchAny` below is a WRITE that only borrows a key for its loading flag. The
     * toolkit counts a keyed read as fresh for an hour, so each carries `forced: true` — without it
     * a setup, remove or regenerate made before the previous answer has left the cache (the rule
     * below) is answered from it and never reaches the API.
     */
    const { loading, isLoading, fetchAny } = useStructureRestApi({
        resourceKey: 'account-two-factor',
        queryClient
    });

    /**
     * Some keyed answers below carry a setup secret or backup codes, and a keyed one is otherwise
     * kept for five minutes after it lands. A keep time of zero drops each once it is handed out.
     * The key is a prefix: the rule covers every keyed call of this store.
     *
     * TanStack: {@link https://tanstack.com/query/latest/docs/reference/QueryClient#queryclientsetquerydefaults}
     */
    queryClient.setQueryDefaults(['account-two-factor', 'any'], { gcTime: 0 });

    /**
     * Toast dispatcher, for a refresh that fails after a write that worked.
     */
    const { addMessage } = useNotificationsStore();

    /**
     * What this account has armed and could still add. `undefined` until {@link fetchStatus}
     * resolves once.
     */
    const status = ref<TwoFactorStatus>();

    /**
     * The live login-time challenge, from `useAccountAuthStore().login()`'s `mfa` branch. `undefined`
     * outside the 2FA login step.
     */
    const challenge = ref<LoginChallenge>();

    /**
     * The most recent code delivery — login-challenge send, or an enrollment send — whichever
     * happened last. Both read `resendAfter` off it the same way.
     */
    const delivery = ref<TwoFactorDelivery>();

    /**
     * Wall-clock time {@link delivery}'s `resendAfter` counts down to, in epoch ms. `undefined`
     * when nothing has been sent yet, or once the cooldown has been canceled.
     */
    const resendAvailableAt = ref<number>();

    /**
     * Seconds left before a resend is allowed again. Counts down from the SERVER's `resendAfter`
     * — never a client-invented cooldown, so it can never disagree with the rate limiter.
     */
    const { secondsLeft: secondsUntilResend } = useCountdown(resendAvailableAt);

    /**
     * Records a fresh delivery and (re)starts its cooldown.
     *
     * @param nextDelivery - The `sentTo` / `resendAfter` / `expiresAt` triple from a send or setup
     *  response.
     */
    const trackDelivery = (nextDelivery: TwoFactorDelivery) => {
        delivery.value = nextDelivery;
        resendAvailableAt.value = Date.now() + nextDelivery.resendAfter * 1000;
    };

    /**
     * Starts the resend cooldown from a 429's OWN `retryAfter` when that is what failed the call,
     * then rethrows — the caller still sees the rejection to report it, but the countdown is
     * already running by the time it does, so the button cannot be hammered while the server is
     * still refusing it. Wraps {@link setupMethod} and {@link sendLoginCode}: the only two calls
     * this cooldown can be answered to.
     *
     * @param promise - The in-flight setup/send call.
     * @returns The same promise, untouched on any other outcome.
     */
    const applyResendCooldown = <T>(promise: Promise<T>): Promise<T> =>
        promise.catch((error: unknown) => {
            const retryAfter = getRetryAfter(error, ERROR_CODES.TWO_FACTOR_RESEND_TOO_SOON);
            if (retryAfter !== undefined) resendAvailableAt.value = Date.now() + retryAfter * 1000;
            throw error;
        });

    /**
     * Orders the reads that write {@link status}: a slow older answer never lands over a newer
     * one, and a viewer change kills every answer still on the wire for the previous person.
     */
    const tickets = createRequestTickets();

    /**
     * Loads the account's 2FA status: armed methods, what else could be added, and how many
     * backup codes remain.
     *
     * @returns A promise resolving with the status held once the read answers.
     */
    const fetchStatus = () =>
        fetchAny(() => {
            const claim = tickets.take();
            return apiGetTwoFactorStatus().then((data) => {
                if (claim()) status.value = data;
                return status.value;
            });
        });

    /**
     * Re-reads the status and the profile after a write, then hands back the value the write
     * produced. The write's answer is the action's answer: a refresh that fails is toasted and
     * never rejects it, because the write already happened — a confirm that armed 2FA must still
     * show its backup codes, and a retried regenerate would mint a second set and send a second
     * mail. A named step so the write wrappers stay inside the nesting cap.
     *
     * @param value - What the write returned.
     * @returns A promise resolving with that same value, whether or not the refresh worked.
     */
    const refetchStatusThen = <T>(value: T) =>
        Promise.all([fetchStatus(), refetchProfileThen(value)])
            .then(() => value)
            .catch((error: unknown) => {
                notifyErrorMessages(addMessage, error);
                return value;
            });

    /**
     * Begins — or restarts — enrollment of one method. On an armed authenticator app the new secret
     * waits beside the working one until it is confirmed, so the old app keeps signing in.
     *
     * @param method - Wire name of the method to enroll, e.g. `'email'`, `'totp'`.
     * @param code - A code from an armed factor, or a backup code. Required once any factor is
     *  armed (a replace, or a second method); the account's first factor sends none.
     * @returns A promise resolving with the setup payload — `delivers` says which half to render,
     *  and (for a device method) `secret`/`otpauthUri`. The store keeps no copy of that TOTP secret
     *  and the query cache keeps the answer for no time, so the caller (`TwoFactorEnroll.vue`) holds
     *  it in a component-local ref — the "never park a secret in a store" idiom of `api-keys` and
     *  `webhooks`. A `TWO_FACTOR_RESEND_TOO_SOON` 429 still rejects, but starts the resend cooldown
     *  first — see {@link applyResendCooldown}.
     */
    const setupMethod = (method: string, code?: string) =>
        applyResendCooldown(
            fetchAny(
                () =>
                    apiSetupTwoFactorMethod(method, code ? { code } : undefined).then((data) => {
                        if (data.delivers && data.sentTo && data.resendAfter && data.expiresAt)
                            trackDelivery({
                                method: data.method,
                                sentTo: data.sentTo,
                                resendAfter: data.resendAfter,
                                expiresAt: data.expiresAt
                            });
                        return refetchProfileThen(data);
                    }),
                { key: ['setup', useSessionStore().viewer?.id ?? 'guest'], forced: true }
            )
        );

    /**
     * Mails the signed-in account a code for one ARMED delivered method, so an account whose only
     * factor is delivered can prove itself to the change it is about to make without spending a
     * backup code. Starts the resend cooldown from the answer, or from a 429's own `retryAfter`.
     *
     * @param method - Wire name of an armed delivered method, e.g. `'email'`.
     * @returns A promise resolving with the delivery: where it went, and when it may be re-sent.
     */
    const sendMethodCode = (method: string) =>
        applyResendCooldown(
            fetchAny(
                () =>
                    apiSendTwoFactorMethodCode(method).then((data) => {
                        trackDelivery(data);
                        return data;
                    }),
                { key: ['send', useSessionStore().viewer?.id ?? 'guest'], forced: true }
            )
        );

    /**
     * Arms the method pending from {@link setupMethod}, proving receipt of its code.
     *
     * @param method - The method being confirmed.
     * @param code - The code read off the device or received through its channel.
     * @returns A promise resolving with the confirmation as soon as the server says yes: the
     *  backup codes must not wait for the re-read behind it. Minted codes stay out of the store and
     *  the query cache keeps the answer for no time, so the caller holds the result in a
     *  component-local ref (same idiom as {@link setupMethod}).
     */
    const confirmMethod = (method: string, code: string) =>
        fetchAny(
            () =>
                apiConfirmTwoFactorMethod(method, { code }).then((data) => {
                    resendAvailableAt.value = undefined;
                    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- never rejects
                    refetchStatusThen(data);
                    return data;
                }),
            { key: ['confirm', useSessionStore().viewer?.id ?? 'guest'], forced: true }
        );

    /**
     * Drops one armed method, proving it (or a backup code) first. Removing the last one turns
     * 2FA off and discards the backup codes with it — the caller must have said so already.
     *
     * @param method - The method to remove.
     * @param code - A code from any armed method, or an unused backup code.
     * @returns A promise resolving once `status` reflects the removal.
     */
    const removeMethod = (method: string, code: string) =>
        fetchAny(() => apiRemoveTwoFactorMethod(method, { code }).then(refetchStatusThen), {
            key: ['remove', useSessionStore().viewer?.id ?? 'guest'],
            forced: true
        });

    /**
     * Drops EVERY armed method and every unused backup code in one call.
     *
     * @param code - A code from any armed method, or an unused backup code.
     * @returns A promise resolving once `status` reflects 2FA being off.
     */
    const disableAll = (code: string) =>
        fetchAny(() => apiDisableTwoFactor({ code }).then(refetchStatusThen), {
            key: ['disable', useSessionStore().viewer?.id ?? 'guest'],
            forced: true
        });

    /**
     * Mints a fresh set of ten backup codes and discards whatever was left of the old set. Proven
     * the same way as {@link removeMethod} / {@link disableAll} — a code from any armed method, or
     * an unused backup code.
     *
     * @param code - A code from any armed method, or an unused backup code.
     * @returns A promise resolving with the fresh codes as soon as the server answers, before
     *  `status` is read again. The store holds no copy and the query cache keeps the answer for no
     *  time (as for {@link confirmMethod}); the caller holds the result in a component-local ref
     *  for the one-time reveal screen.
     */
    const regenerateBackupCodes = (code: string) =>
        fetchAny(
            () =>
                apiRegenerateBackupCodes({ code }).then((data) => {
                    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- never rejects
                    refetchStatusThen(data);
                    return data;
                }),
            { key: ['regenerate', useSessionStore().viewer?.id ?? 'guest'], forced: true }
        );

    /**
     * Whether a code is being sent — {@link setupMethod}, whether that is the enrollment panel's
     * first send or its resend button. Per-action rather than the store-wide `loading`, which
     * every 2FA call shares: bound to a button, that made confirming look like resending.
     */
    const sendingCode = computed(() => isLoading(['setup']) || isLoading(['send']));

    /**
     * Whether {@link confirmMethod} is proving a code right now.
     */
    const confirmingCode = computed(() => isLoading(['confirm']));

    /**
     * Whether one of the three code-proved mutations is in flight. One flag for the three because
     * the panel prompts for the code with one button, whichever of them the answer dispatches to.
     */
    const mutatingWithCode = computed(
        () => isLoading(['remove']) || isLoading(['disable']) || isLoading(['regenerate'])
    );

    /**
     * Clears the pending-enrollment resend cooldown — the "never mind" path out of
     * `TwoFactorEnroll.vue`, and the safety net `ProfileTwoFactor.vue` calls once its backup-codes
     * screen closes. The setup/confirmation payloads themselves are never here to clear: they live
     * in those components' own local state.
     */
    const clearSetup = () => {
        resendAvailableAt.value = undefined;
    };

    /**
     * Drops a pending enrollment and re-reads the account's status. A replace that is canceled
     * leaves the old app armed; the re-read keeps the list on screen true to what the server holds.
     *
     * @returns A promise resolving once `status` reflects what the server now holds.
     */
    const abandonSetup = () => {
        clearSetup();
        return fetchStatus();
    };

    /**
     * Opens the login-time challenge, from `useAccountAuthStore().login()`'s `mfa` branch.
     *
     * @param outcome - The `mfa` branch of a {@link LoginOutcome}.
     * @param remember - The "remember me" checkbox from the login form, carried across to
     *  {@link submitLoginCode} — the challenge response itself has nowhere to hold it.
     */
    const beginLoginChallenge = (
        outcome: Extract<LoginOutcome, { kind: 'mfa' }>,
        remember: boolean
    ) => {
        challenge.value = {
            challenge: outcome.challenge,
            expiresAt: outcome.expiresAt,
            methods: outcome.methods,
            defaultMethod: outcome.defaultMethod,
            remember
        };
    };

    /**
     * Opens the login-time challenge for an OAuth-originated login — `OAuthCallback.vue`'s
     * `?mfaRequired=1` branch. No token: the backend never hands this client one, only what it
     * needs to RENDER the step, so {@link sendLoginCode}/{@link submitLoginCode} submit with none
     * and the backend reads it off the httpOnly cookie the callback set instead.
     *
     * @param parsed - `expiresAt`/`methods`/`defaultMethod`, read off the callback redirect's own
     *  query string — see `OAuthCallback.vue`.
     */
    const beginOAuthChallenge = (parsed: {
        expiresAt: string;
        methods: TwoFactorMethodSummary[];
        defaultMethod?: string;
    }) => {
        challenge.value = { ...parsed };
    };

    /**
     * Drops the live login challenge — spent, expired, or the visitor navigated away.
     */
    const clearChallenge = () => {
        challenge.value = undefined;
        delivery.value = undefined;
        resendAvailableAt.value = undefined;
    };

    /**
     * Forgets the previous person's status and any read still on the wire for them, and drops a
     * challenge. Safe for the challenge: it lives only while nobody is signed in, so the sign-in
     * that follows it (no previous person) never runs this.
     */
    useResetOnViewerChange(() => {
        status.value = undefined;
        tickets.reset();
        clearChallenge();
    });

    /**
     * Sends a fresh login code through one of the challenge's delivered methods.
     *
     * @param method - A `method` from `challenge.value.methods` whose `delivers` is `true`.
     * @returns A promise resolving once the code is sent, rejected with `NO_ACTIVE_CHALLENGE` when
     *  called with no live challenge. A `TWO_FACTOR_RESEND_TOO_SOON` 429 still rejects, but starts
     *  the resend cooldown first — see {@link applyResendCooldown}.
     */
    const sendLoginCode = (method: string) => {
        if (!challenge.value) return Promise.reject(new Error('NO_ACTIVE_CHALLENGE'));
        const { challenge: challengeToken } = challenge.value;
        return applyResendCooldown(
            fetchAny(() =>
                apiSendTwoFactorCode({ challenge: challengeToken, method }).then((data) => {
                    trackDelivery(data);
                    return data;
                })
            )
        );
    };

    /**
     * Closes a login challenge that ended in a session. A named step so `submitLoginCode` stays
     * inside the nesting cap.
     *
     * @returns `session`, the outcome the caller branches on.
     */
    const finishSession = () => {
        clearChallenge();
        return 'session' as const;
    };

    /**
     * Submits a code (or an unused backup code) against the live login challenge. On success,
     * adopts the session exactly as a plain login does — token, `__Host-isAuth` cookie, and the freshly
     * fetched profile — then clears the challenge. An account in the grace of its own deletion gets
     * no session: the restore offer is opened on the deletion store instead.
     *
     * @param code - The 6-digit code, or a backup code.
     * @returns A promise resolving with `session` once it is established, or `deletion-pending`
     *  once the restore offer is open.
     * @throws {Error} If `fetchAny` resolves without a value (a cancelled request): the same
     *  error the plain `login` throws, so no caller reads a missing outcome as `'session'`.
     */
    const submitLoginCode = (code: string): Promise<'session' | 'deletion-pending'> => {
        if (!challenge.value) return Promise.reject(new Error('NO_ACTIVE_CHALLENGE'));
        const { challenge: challengeToken, remember } = challenge.value;
        return fetchAny<'session' | 'deletion-pending'>(() =>
            apiLoginTwoFactor({
                challenge: challengeToken,
                code,
                /**
                 * The password step set no cookie, so the box's value is sent again here: the
                 * backend sizes the session cookie from THIS request. Absent for OAuth logins.
                 */
                remember: remember ? RememberTier.long : undefined
            }).then((data) => {
                // `in`, not a property read: `AuthTokens` carries no `deletionPending` at all.
                if ('deletionPending' in data) {
                    useAccountDeletionRestoreStore().begin(
                        {
                            kind: 'deletion-pending',
                            challenge: data.challenge,
                            expiresAt: data.expiresAt,
                            purgeAt: data.purgeAt
                        },
                        remember ?? false
                    );
                    clearChallenge();
                    return 'deletion-pending' as const;
                }
                useCredentialStore().adoptSession(data, remember);
                return useAccountProfileStore()
                    .fetchProfile(true, data.account)
                    .then(finishSession);
            })
        ).then((outcome) => {
            if (!outcome) throw new Error('login(): fetchAny resolved without a value');
            return outcome;
        });
    };

    return {
        status,
        challenge,
        delivery,
        secondsUntilResend,
        loading,
        sendingCode,
        confirmingCode,
        mutatingWithCode,

        fetchStatus,
        setupMethod,
        sendMethodCode,
        confirmMethod,
        removeMethod,
        disableAll,
        regenerateBackupCodes,
        clearSetup,
        abandonSetup,

        beginLoginChallenge,
        beginOAuthChallenge,
        clearChallenge,
        sendLoginCode,
        submitLoginCode
    };
});
