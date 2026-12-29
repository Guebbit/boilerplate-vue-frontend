/**
 * @module
 * What PROVES a session: an in-memory access token in `jwt` mode, a flag over the HttpOnly cookie
 * in `cookie` mode, the refresh that renews it, the idle and lifetime clocks, the cross-tab
 * broadcast and every way a session ends. The shell reads none of it directly: `account/module.ts`
 * hands it to the shell as the one `session` credential (see `registerSessionCredential`).
 *
 * Who the visitor IS (`viewer`, the abilities, `isAuth`) stays in `infrastructure/session.ts`:
 * every guard, nav entry and button reads it, with or without an account module.
 *
 * Which of the two modes the deployment runs is read once from `GET /config` (`session`);
 * see `docs/understand/security.md`.
 */

import { ref, computed, onScopeDispose } from 'vue';
import { defineStore } from 'pinia';
import { deleteCookie, getCookie, setCookie } from '@guebbit/js-toolkit';
import { BROWSER_STORAGE_NAME } from '@/infrastructure/browser-storage.ts';
import {
    getAccount as apiGetAccount,
    refreshToken as apiRefreshToken,
    logout as apiLogout,
    logoutAll as apiLogoutAll,
    touchSession as apiTouchSession
} from '@api';
import { ERROR_CODES } from '@api/error-codes';
import { loadConfig } from '@/infrastructure/config.ts';
import { getFirstApiError, isObjectRecord } from '@/infrastructure/http/envelope.ts';
import { clearEtags } from '@/infrastructure/http/etag.ts';
import { currentPageVisit } from '@/infrastructure/http/interceptors.ts';
import { asPassive } from '@/infrastructure/http/passive.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import type { SessionActivity, SessionConfig, SessionConfigMode } from '@types';
import type { AxiosRequestConfigWithRetry } from '@/infrastructure/http/types.ts';

/**
 * Cross-tab logout: another tab's `clearSession` reaches this one over `BroadcastChannel`, not on
 * this tab's next request. `undefined` in an environment with none (older browsers, some test
 * runners) — cross-tab sync degrades quietly rather than being something to retry or polyfill.
 */
const sessionChannel =
    typeof BroadcastChannel === 'undefined' ? undefined : new BroadcastChannel('session');

/**
 * Whether an axios rejection is a definitive "this session is dead" answer from the refresh
 * endpoint specifically — 401 (expired/revoked) or 403 (blocked account) — as opposed to a
 * network failure, timeout or 5xx, none of which say the refresh cookie is actually bad.
 *
 * @param error - The rejection `apiRefreshToken` settled with.
 */
const isDefinitiveAuthFailure = (error: unknown): boolean => {
    /**
     * Two shapes: the raw axios error, and the API's envelope that `onResponseReject` turns every
     * rejection into before a caller sees it — the real one, which carries `status` on top.
     */
    if (!isObjectRecord(error)) return false;
    const status =
        (isObjectRecord(error.response) ? error.response.status : undefined) ?? error.status;
    return status === 401 || status === 403;
};

/**
 * Applies a login's "remember me" choice to the `rememberMe` marker, this app's one JS-written
 * session cookie: `true` (re)starts it for as long as the "remember me" tier lasts, `false` removes it, `undefined` (a silent
 * refresh, a re-proof) keeps whatever marker login left.
 *
 * `Secure` follows the page's scheme rather than a build flag: a `Secure` cookie is silently
 * dropped on plain HTTP, which would break the local dev server.
 *
 * @param remember - The visitor's choice, when the caller knows it.
 * @param days - How long the tier lasts, from the session config; unknown until that read lands,
 *  and the marker is then a browser-session cookie.
 */
const applyRememberChoice = (remember?: boolean, days?: number) => {
    /**
     * js-toolkit `setCookie(name, value, options)`: `days` = lifetime, `path: '/'` = site-wide,
     * `sameSite: 'Lax'` = sent on top-level navigations only.
     */
    if (remember === true)
        setCookie(BROWSER_STORAGE_NAME.rememberMe, 'true', {
            days,
            path: '/',
            secure: location.protocol === 'https:',
            sameSite: 'Lax'
        });
    else if (remember === false) deleteCookie(BROWSER_STORAGE_NAME.rememberMe);
};

/**
 * How long the server may go without saving a session's activity stamp, in milliseconds.
 * It writes the stamp at most once a minute (the backend's `ACTIVITY_STAMP_INTERVAL_MS`), so a request this tab just made may be judged from a stamp up
 * to this old.
 */
const SERVER_STAMP_INTERVAL_MS = 60_000;

/**
 * Store instance: the session's proof, its clocks and its ends. See the module doc above.
 */
export const useCredentialStore = defineStore('credential', () => {
    /**
     * User access token. In memory only — the refresh token is an httpOnly cookie the browser
     * never exposes, which is what makes a stolen bundle useless.
     */
    const accessToken = ref<string>();

    /**
     * How this deployment keeps people signed in, once {@link loadSessionMode} has answered.
     * `undefined` until then, read as `jwt` (the default) by everything that branches on it.
     */
    const mode = ref<SessionConfigMode>();

    /**
     * What the deployment's session config states about lifetimes, once {@link loadSessionMode}
     * has answered: seconds per "remember me" tier, and the staff cap when there is one.
     */
    const lifetimes = ref<Pick<SessionConfig, 'lifetimeSeconds' | 'staffLifetimeSeconds'>>();

    /**
     * How many days the longest "remember me" tier lasts, rounded up; `undefined` until the
     * session config has been read.
     */
    const rememberDays = (): number | undefined =>
        lifetimes.value && Math.ceil(lifetimes.value.lifetimeSeconds.long / 86_400);

    /**
     * Whether a `cookie`-mode session is believed to be open. The credential is an HttpOnly cookie
     * no script can read, so this flag is the client's own record that one was granted — set at
     * login, cleared with the session. Never set in `jwt` mode, where the token is the record.
     */
    const cookieSession = ref(false);

    /**
     * Whether a session is held, in whichever mode the deployment runs.
     */
    const hasSession = computed(() => Boolean(accessToken.value) || cookieSession.value);

    /**
     * Bumped by {@link clearSession}. A refresh or a viewer read started before a clear must not
     * act on its result once it lands — a continuation whose captured epoch no longer matches the
     * current one is stale and is dropped, which is what stops an answer that arrives just after
     * logout from silently signing the visitor back in.
     */
    const sessionEpoch = ref(0);

    /**
     * The staff idle clock, from the server's own numbers: how long the session may sit unused,
     * and the moment it ends for inactivity on THIS client's clock (`endsAt`, epoch milliseconds).
     * `endsAt` is the answer's receipt time plus the seconds the server said were left, never the
     * server's timestamp measured against this browser's clock, which may be wrong.
     * `undefined` for a customer, whose session never idles out, and until the first answer lands.
     */
    const idle = ref<{ timeoutMs: number; endsAt: number }>();

    /**
     * The moment the staff lifetime cap ends the session, on this client's clock (epoch
     * milliseconds). Activity cannot move it. `undefined` for a customer, when the cap is off, and
     * until the first answer lands.
     */
    const lifetimeEndsAt = ref<number>();

    /**
     * Bumped when the session ended for inactivity — the server answered `SESSION_IDLE`, or the
     * clock ran out here first. `IdleSessionDialog.vue` turns it into its own toast and a redirect.
     */
    const idleSignal = ref(0);

    /**
     * Records a freshly issued token.
     *
     * The `__Host-isAuth` hint cookie is the backend's, with the session cookie's lifetime: both expire
     * together, but in `cookie` mode a dead session's cookie is cleared alone and the hint waits
     * for the next `401`. This store reads it (restore or not?) and clears it with a session.
     *
     * @param token - Access token from a login or refresh response.
     * @param remember - Whether to (re)start the `rememberMe` marker. `true`/`false` at
     *  login, when the caller knows the visitor's choice; omitted on a silent refresh, which
     *  keeps whatever marker login left.
     */
    const setAccessToken = (token?: string, remember?: boolean) => {
        accessToken.value = token;
        applyRememberChoice(remember, rememberDays());
    };

    /**
     * Records that a `cookie`-mode session was granted.
     *
     * The counterpart of {@link setAccessToken} for a deployment whose credential never reaches
     * script: nothing to store but the fact. The backend's `__Host-isAuth` hint cookie is what lets the
     * restore guard ask `GET /account` after a reload, instead of guessing.
     *
     * @param remember - As for {@link setAccessToken}: the login's "remember me" choice, omitted
     *  where the caller does not know it (a re-proof), which keeps whatever marker login left.
     */
    const startCookieSession = (remember?: boolean) => {
        cookieSession.value = true;
        applyRememberChoice(remember, rememberDays());
    };

    /**
     * Adopts the session a login-shaped response (login, 2FA, re-proof, password change) opened,
     * in whichever mode the deployment runs: the access token in `jwt` mode, the granted cookie in
     * `cookie` mode. The one door every such response goes through, so no caller asks which mode.
     *
     * @param response - The login-shaped answer: carries the access token in `jwt` mode.
     * @param remember - The login's "remember me" choice; omitted on a re-proof.
     */
    const adoptSession = (response: { token?: string } | undefined, remember?: boolean) => {
        if (mode.value === 'cookie') startCookieSession(remember);
        else setAccessToken(response?.token, remember);
        /**
         * A sign-in (it names a "remember me" choice) replaces the browser-wide session: every
         * other tab must re-read who it is, not keep acting as the person it was. A re-proof
         * keeps the same person, so it says nothing.
         */
        if (remember !== undefined) sessionChannel?.postMessage({ type: 'login' });
    };

    /**
     * Reads how this deployment keeps people signed in, once per tab, from the public config
     * (`GET /config`, shared with every other reader of it). A failed read is dropped and retried
     * on the next call; until it lands the store behaves as `jwt`, the default, so an unreachable
     * backend never invents a cookie session.
     *
     * @returns A promise that always resolves, once {@link mode} is known or the read failed.
     */
    const loadSessionMode = (): Promise<void> =>
        loadConfig().then((config) => {
            if (!config) return;
            mode.value = config.session.mode;
            lifetimes.value = {
                lifetimeSeconds: config.session.lifetimeSeconds,
                staffLifetimeSeconds: config.session.staffLifetimeSeconds
            };
        });

    /**
     * The one abilities read in flight, or `undefined` between reads — single-flight, so a burst
     * of 403s costs one `GET /account`.
     */
    let abilitiesInFlight: Promise<void> | undefined;

    /**
     * Re-reads the rules the server enforces, from `GET /account`, without touching the viewer.
     * Called when the rules may have moved under a live session: after a 403 (a role was taken
     * away). It changes rendering only; the server stays the authority. Sent passive, so the
     * re-read is not counted as the person acting.
     *
     * Fails quietly and keeps the rules it already has: a read that cannot land must not grey out
     * a menu the visitor is still entitled to. A read issued with no viewer is skipped.
     *
     * @returns A promise resolving once the read has settled. Never rejects.
     */
    const reloadAbilities = (): Promise<void> => {
        const core = useSessionStore();
        if (!core.viewer) return Promise.resolve();
        const asked = core.viewer.id;
        abilitiesInFlight ??= apiGetAccount(asPassive())
            .then((answer) => {
                // The person left (or another came) while it was out: these rules are not theirs.
                if (core.viewer?.id !== asked) return;
                core.setAbilities(answer.abilities);
                core.signalAbilitiesChanged();
            })
            .catch(() => undefined)
            .finally(() => {
                abilitiesInFlight = undefined;
            });
        return abilitiesInFlight;
    };

    /**
     * Counts the idle deadlines this tab did not guess from a send of its own: the server's answers
     * and the other tabs'.
     */
    let idleEndsFromElsewhere = 0;

    /**
     * Records the clocks the server answered: from `GET /account`, a sign-in or a touch.
     * Each deadline is the moment this answer landed plus the seconds the server said are left
     * (the idea of OAuth's `expires_in`, RFC 6749 §5.1).
     *
     * @param activity - the server's clock; the idle fields are absent for a customer, whose session
     *  never idles out, and the lifetime one for a customer or with the cap off
     */
    const applyActivity = (activity: SessionActivity) => {
        const receivedAt = Date.now();
        idleEndsFromElsewhere += 1;
        idle.value =
            activity.idleTimeoutSeconds === undefined || activity.idleRemainingSeconds === undefined
                ? undefined
                : {
                      timeoutMs: activity.idleTimeoutSeconds * 1000,
                      endsAt: receivedAt + activity.idleRemainingSeconds * 1000
                  };
        lifetimeEndsAt.value =
            activity.lifetimeRemainingSeconds === undefined
                ? undefined
                : receivedAt + activity.lifetimeRemainingSeconds * 1000;
        if (idle.value)
            sessionChannel?.postMessage({ type: 'activity', endsAt: idle.value.endsAt });
    };

    /**
     * The one refresh attempt in flight, or `undefined` between attempts — single-flight (several
     * requests failing with 401 in the same tick must share one `POST /account/refresh`, not fire
     * one each) and, unlike a generic `singleFlight` wrapper, inspectable: {@link logout} reads it
     * directly to wait out an attempt already running rather than starting a fresh one.
     */
    let refreshInFlight: Promise<string | undefined> | undefined;

    /**
     * Renews the in-memory access token using the httpOnly refresh cookie (`jwt` mode only; in
     * `cookie` mode it answers `undefined` without a request). Single-flight: a
     * caller arriving while a refresh is already running gets that SAME promise. Also the one
     * place a definitively dead refresh cookie (401/403) ends the session — a network error or a
     * 5xx stays non-fatal, since neither says the cookie itself is bad.
     *
     * Callers outside this module reach this through `session-refresh.ts`'s interceptor, which is
     * what makes THIS the single shared refresh attempt rather than a second one of its own — see
     * that module's own docblock.
     *
     * @returns A promise resolving with the fresh token, or `undefined` when the refresh failed,
     *  answered with none, or landed after a {@link clearSession} that makes it moot.
     */
    const refreshToken = (): Promise<string | undefined> => {
        // `POST /account/refresh` is a 404 in `cookie` mode: there is no token to renew.
        if (mode.value === 'cookie') return Promise.resolve(undefined);
        if (!refreshInFlight) {
            /**
             * Captured before the request goes out, not read again after: this attempt answers
             * for the session as it was when it started, not as it is when the response lands.
             */
            const epochAtStart = sessionEpoch.value;
            // `_refreshed` marks the call so the 401 interceptor never answers it with a refresh.
            const refreshCall: AxiosRequestConfigWithRetry = { _refreshed: true };
            refreshInFlight = apiRefreshToken(asPassive(refreshCall))
                .then((data) => {
                    const { token, abilities } = data;
                    if (epochAtStart === sessionEpoch.value) {
                        setAccessToken(token);
                        /**
                         * The rules may have moved while the old token lived, and the answer
                         * carries them. The first restore has no viewer yet and reads them with
                         * `loadViewer` instead.
                         */
                        const core = useSessionStore();
                        if (core.viewer) {
                            core.setAbilities(abilities);
                            core.signalAbilitiesChanged();
                        }
                    }
                    return token;
                })
                .catch((error: unknown) => {
                    if (isDefinitiveAuthFailure(error) && epochAtStart === sessionEpoch.value)
                        signalExpired();
                    return undefined;
                })
                .finally(() => {
                    refreshInFlight = undefined;
                });
        }
        return refreshInFlight;
    };

    /**
     * Turns the session cookies the server already set (signup, an OAuth redirect, a reload) into
     * a session this tab holds: a refresh in `jwt` mode, nothing to ask in `cookie` mode, where the
     * cookie is the credential and the next request proves it. A dead cookie shows up as a 401
     * on that request, which ends the session there.
     *
     * @returns A promise resolving once the tab holds a session, or the attempt failed quietly —
     *  including when the deployment's mode could not be read, which leaves the hint cookie for
     *  the next attempt.
     */
    const restoreFromCookies = (): Promise<void> =>
        /**
         * A mode that is still unknown is asked again, never assumed `jwt`: that refresh is a 404
         * in a cookie deployment, and the answer to it ends a login that was perfectly good.
         */
        (mode.value === undefined ? loadSessionMode() : Promise.resolve()).then(() => {
            if (mode.value === undefined) return;
            if (mode.value !== 'cookie') return refreshToken().then(() => undefined);
            startCookieSession();
        });

    /**
     * Asks the API who the current token belongs to and hands the projection to the shell's
     * viewer, and the account's answer about statistics to the consent store. An answer that
     * lands after a sign-out is dropped: the epoch moved meanwhile, and restoring the viewer would
     * sign the visitor back in.
     *
     * @returns A promise resolving once `viewer` reflects the response, or the answer was stale.
     */
    const loadViewer = (): Promise<void> => {
        const epochAtStart = sessionEpoch.value;
        return apiGetAccount().then((data) => {
            if (epochAtStart !== sessionEpoch.value) return;
            applyActivity(data.activity);
            // A reload or another tab's sign-in reads the account here alone.
            const consent = useAnalyticsConsentStore();
            consent.setAccountChoice(data.analyticsConsent ?? 'unanswered');
            consent.syncTracker();
            /**
             * Typed structurally rather than as the generated `User`: naming the domain entity
             * here would put a `User` back into `infrastructure`.
             */
            useSessionStore().setViewer(
                {
                    id: data.id,
                    email: data.email,
                    // Absent for a plain customer: only a staff role is ever stored.
                    role: data.role,
                    imageUrl: data.imageUrl,
                    thumbnailUrl: data.thumbnailUrl,
                    // Absent means unverified: the backend sends the field only once it's set.
                    verified: data.verifiedAt !== undefined,
                    unverifiedLockAt: data.unverifiedLockAt
                },
                data.abilities
            );
        });
    };

    /**
     * Rehydrates the session after a reload and loads who it belongs to, in whichever mode the
     * deployment runs. Called by the route guard on every navigation.
     *
     * The session restore is only attempted when the `__Host-isAuth` hint cookie is present — it avoids a
     * pointless round-trip for every guest page view; the backend writes it when it opens a
     * session, so its presence means one existed on this browser. The viewer is read when a
     * session is held and nobody is identified yet: a FIRST-navigation cost, since once known the
     * viewer is refreshed on login, on a token refresh and on a 403, never on every route change.
     *
     * @returns A promise that always resolves: a failed restore is swallowed.
     */
    const restore = (): Promise<void> => {
        const core = useSessionStore();
        // The account may already hold the statistics answer: ask nothing before it is read.
        if (!core.viewer && (hasSession.value || getCookie(BROWSER_STORAGE_NAME.isAuth)))
            useAnalyticsConsentStore().expectAccountAnswer();
        return (
            hasSession.value || !getCookie(BROWSER_STORAGE_NAME.isAuth)
                ? Promise.resolve()
                : loadSessionMode().then(() => restoreFromCookies())
        )
            .then(() => {
                /**
                 * The credential alone is not a session: `isAuth` stays false and the abilities
                 * stay empty until the viewer is known, so a guard can never admit someone whose
                 * rules it has not read.
                 */
                if (hasSession.value && !core.viewer) return loadViewer();
            })
            .catch(() => undefined);
    };

    /**
     * Moves the idle deadline without telling the other tabs.
     *
     * @param endsAt - epoch milliseconds, this client's clock
     */
    const markIdleEnd = (endsAt: number) => {
        if (idle.value) idle.value = { ...idle.value, endsAt };
    };

    /**
     * Drops every trace of the session held here: token, viewer and the `__Host-isAuth` cookie, without
     * telling the other tabs — {@link clearSession} is the public action; this is the half a
     * cross-tab broadcast also needs, since re-broadcasting what arrived AS a broadcast would loop.
     *
     * Domain caches are NOT cleared from here — the app forgets them when the viewer leaves
     * (`src/app/forget-viewer-queries.ts`).
     */
    const clearSessionLocally = () => {
        accessToken.value = undefined;
        cookieSession.value = false;
        /**
         * Forgets the viewer and, with it, the abilities: a stranger's rules arrive with the next
         * viewer, and until they do the least-privileged answer is the right one.
         */
        useSessionStore().setViewer();
        // Their answer about statistics goes with them: the guest cookie's applies again.
        useAnalyticsConsentStore().setAccountChoice(undefined);
        // The record versions the last person read are theirs; the next one must not send them.
        clearEtags();
        idle.value = undefined;
        lifetimeEndsAt.value = undefined;
        /**
         * The httpOnly jwt cookie can only be cleared server-side; the hint and `rememberMe` are
         * JS-accessible. A browser refuses a non-`Secure` delete of a `__Host-` cookie, so the hint
         * is rewritten already expired (js-toolkit `setCookie`, `days: -1`, `secure`).
         * `deleteCookie(name)` does the same for `rememberMe`, on `path=/`, where both live.
         */
        setCookie(BROWSER_STORAGE_NAME.isAuth, '', { days: -1, path: '/', secure: true });
        deleteCookie(BROWSER_STORAGE_NAME.rememberMe);
        /**
         * A refresh that started before this must not act on its result once it lands — see
         * `refreshToken`'s own epoch check.
         */
        sessionEpoch.value += 1;
    };

    /**
     * Records that THIS tab just made a request the server counts as the person acting, and tells
     * the other tabs: they share one session, so one idle clock. Called by the request interceptor
     * for every request that is not marked passive.
     *
     * The deadline is the timeout minus the server's save interval, so this guess never outlasts the
     * server's own stamp; the next answer that carries `idleRemainingSeconds` replaces it.
     */
    const noteActivity = () => {
        if (!idle.value) return;
        const endsAt = Date.now() + idle.value.timeoutMs - SERVER_STAMP_INTERVAL_MS;
        markIdleEnd(endsAt);
        sessionChannel?.postMessage({ type: 'activity', endsAt });
    };

    /**
     * Counts the session as active and reads its idle clock: the "still there?" question.
     *
     * The send alone moves this client's clock on ({@link noteActivity}), so a failure puts the old
     * end back, here and in other tabs, unless that end has passed (nobody is signed out for it) or
     * a server answer or another tab set one meanwhile. A lost answer is not followed by a re-read
     * (`_noReread`): those reads would move the clock again.
     *
     * @returns `false` when the session was not extended, else `true`. It never rejects, and the
     *  server's own `SESSION_IDLE` stays the authority.
     */
    const touchSession = (): Promise<boolean> => {
        const endBefore = idle.value?.endsAt;
        const elsewhereBefore = idleEndsFromElsewhere;
        // Typed apart: `_noReread` is our interceptors' flag, not an axios option.
        const options: AxiosRequestConfigWithRetry = { _noReread: true };
        return apiTouchSession(options)
            .then((activity) => {
                applyActivity(activity);
                return true;
            })
            .catch(() => {
                // Extended by someone else after all: that end stands.
                if (idleEndsFromElsewhere > elsewhereBefore) return true;
                // No clock before the press, or none left (`SESSION_IDLE`): nothing to put back.
                if (endBefore === undefined || !idle.value) return false;
                // Already past: putting it back would sign out on the next tick, with no question.
                if (endBefore <= Date.now()) return true;
                markIdleEnd(endBefore);
                sessionChannel?.postMessage({ type: 'activity', endsAt: endBefore });
                return false;
            });
    };

    /**
     * Takes up the session another tab just opened: renews the token or the cookie marker from
     * what the browser now holds, then replaces the viewer. A failure is quiet — the next request
     * answers 401 and the usual expiry path ends the session.
     *
     * @returns A promise resolving once the viewer reflects the shared session.
     */
    const rereadSession = (): Promise<void> =>
        restoreFromCookies()
            .then(() => (hasSession.value ? loadViewer() : undefined))
            .then(() => undefined)
            .catch(() => undefined);

    /**
     * Reacts to another tab's broadcast: a `login` re-reads the shared session, a `logout`
     * clears this tab's session locally without echoing the message back, so two tabs cannot
     * ping-pong it. A `logout` also tells the shell the rules just emptied, so the page on
     * screen is checked again: a private one goes to sign-in, a public one is loaded afresh
     * (`src/app/router/fresh-page.ts`).
     */
    const onBroadcast = (event: MessageEvent<unknown>) => {
        /**
         * Defensive, not just typed: this channel is a cross-tab boundary — another tab could be
         * running an older or newer build with a different message shape.
         */
        const message = event.data as { type?: unknown; endsAt?: unknown } | undefined;
        if (message?.type === 'logout') {
            clearSessionLocally();
            useSessionStore().signalAbilitiesChanged();
        }
        /** Another tab signed in: the shared session is now that person's, so this tab re-reads it. */
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- rereadSession never rejects (a failed re-read is dropped)
        if (message?.type === 'login') void rereadSession();
        // Another tab acted: the server's one idle clock is shared by every tab of this session.
        if (message?.type !== 'activity' || typeof message.endsAt !== 'number') return;
        idleEndsFromElsewhere += 1;
        markIdleEnd(message.endsAt);
    };

    sessionChannel?.addEventListener('message', onBroadcast);
    /**
     * Each `createPinia()` (every test file, every HMR reload) re-runs this setup and would
     * otherwise pile another listener onto the one module-scoped channel.
     */
    onScopeDispose(() => sessionChannel?.removeEventListener('message', onBroadcast));

    /**
     * Drops every trace of the session held here, and tells this browser's other tabs to do the
     * same  — logging out in one tab must not leave the others signed in with a token this
     * one already revoked.
     *
     * @returns Nothing; state is cleared as a side effect.
     */
    const clearSession = () => {
        clearSessionLocally();
        sessionChannel?.postMessage({ type: 'logout' });
    };

    /**
     * Ends the session the way it died on its own — a refresh that came back with a definitive
     * 401/403 (see {@link isDefinitiveAuthFailure}) — as opposed to an explicit
     * {@link logout}/{@link logoutAll}. Clears the session and tells the shell, which owes a
     * "session expired" toast to a visitor who did nothing wrong, never to one who just clicked
     * "log out".
     */
    const signalExpired = () => {
        clearSession();
        useSessionStore().signalExpired();
    };

    /**
     * Ends the session the way the idle timeout does: like {@link signalExpired}, but the visitor
     * is owed a different sentence — they were not logged out by a fault.
     */
    const signalIdle = () => {
        clearSession();
        idleSignal.value += 1;
    };

    /**
     * Signs out through one of the two calls below, once a refresh in flight has settled: the server
     * rotates the refresh cookie on every renewal, and revoking too early can leave a rotated cookie
     * behind, unrevoked.
     *
     * Local state clears even when the call fails (a network error, a 5xx): a visitor who asked to
     * sign out sees themselves signed out on THIS device whether or not the server could be reached,
     * and `unconfirmedEnd` says the server did not confirm. Two failures change nothing here:
     *
     * - the password question was closed (`REAUTH_REQUIRED`): the server did nothing;
     * - the session ended by itself meanwhile: its own notice and fresh page are on their way.
     *
     * @param call - The request that revokes the session, or all of them.
     * @returns A promise resolving once the call succeeds, or rejecting with its error; local state
     *  has cleared by then, except after the two failures above.
     */
    const signOutWith = (call: (options: AxiosRequestConfigWithRetry) => Promise<void>) => {
        // Taken at the press: the password question belongs to this page, however long the wait.
        const pressed: AxiosRequestConfigWithRetry = { _askedFrom: currentPageVisit() };
        return (refreshInFlight ?? Promise.resolve()).then(() => {
            const epochAtStart = sessionEpoch.value;
            return call(pressed).then(clearSession, (error: unknown) => {
                const isStillSignedIn =
                    getFirstApiError(error)?.code === ERROR_CODES.REAUTH_REQUIRED;
                if (!isStillSignedIn && epochAtStart === sessionEpoch.value) {
                    useSessionStore().unconfirmedEnd = true;
                    clearSession();
                }
                throw error;
            });
        });
    };

    /**
     * Ends THIS session only: the refresh cookie's token is revoked server-side. Other devices keep
     * their own tokens; `logoutAll` is the one that ends everything.
     */
    const logout = () => signOutWith((options) => apiLogout(options));

    /**
     * Ends every session for this visitor, server-side and locally.
     */
    const logoutAll = () => signOutWith((options) => apiLogoutAll(options));

    return {
        accessToken,
        mode,
        lifetimes,
        hasSession,
        idle,
        lifetimeEndsAt,
        idleSignal,
        noteActivity,
        touchSession,
        setAccessToken,
        startCookieSession,
        adoptSession,
        loadSessionMode,
        applyActivity,
        reloadAbilities,
        refreshToken,
        restoreFromCookies,
        loadViewer,
        restore,
        clearSession,
        signalExpired,
        signalIdle,
        logout,
        logoutAll
    };
});
