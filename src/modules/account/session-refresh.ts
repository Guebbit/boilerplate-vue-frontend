/**
 * @module
 * The account's `SessionCredential.onUnauthorized`, which receives every failure step-up did not
 * take. On a 401 (outside the excluded auth endpoints) it renews the token once and replays the
 * original request exactly once; on a 403 it also re-reads the rules. Whatever it does not replay
 * it rejects.
 *
 * In `cookie` mode there is nothing to renew (`POST /account/refresh` is a 404 there): a 401 means
 * the session cookie is gone, so the session ends at once and the request is not replayed.
 *
 * When the session itself has ended (a staff session idle past its limit, or a refresh the server
 * refused for good), a request that carried the dead token is replayed ONCE without it. The
 * backend refuses a bad bearer even on a public page (RFC 6750 §3.1), so without the replay a
 * product page would show an error to someone who is now just a guest. The notice — "session
 * expired" or "session ended for inactivity" — is the credential store's, shown once per ending.
 *
 * The refresh attempt itself belongs to the credential store's `refreshToken` — single
 * flight, epoch-guarded against a stale result landing after a `clearSession`, and the one place
 * that ends the session outright on a definitive 401/403 from the refresh endpoint. This module
 * only decides WHEN to call it and what to do with what it returns.
 */

import { ERROR_CODES } from '@api/error-codes';
import { ROUTES } from '@api/routes';
import { useSessionStore } from '@/infrastructure/session.ts';
import { instance } from '@/infrastructure/http/client.ts';
import { getFirstApiError } from '@/infrastructure/http/envelope.ts';
import { hasAskerLeft, onResponseReject } from '@/infrastructure/http/interceptors.ts';
import { toPathname } from '@/infrastructure/http/url.ts';
import { useCredentialStore } from './stores/credential.ts';
import { AxiosHeaders, type AxiosError } from 'axios';
import type {
    AxiosRequestConfigWithRetry,
    AxiosResponseErrorBody,
    AxiosResponseErrorData
} from '@/infrastructure/http/types.ts';

/**
 * Operations that must never trigger the refresh-and-retry flow: a 401 there is a genuine
 * credential failure, not an expired token. The contract marks them (`x-no-refresh`).
 */
const NO_REFRESH_ROUTES = ROUTES.filter((route) => route.noRefresh);

/**
 * Tells whether a failed request should skip the token refresh flow.
 *
 * @param url - Request URL, absolute or relative.
 * @param method - Request method; the route table is keyed on it as well.
 * @returns `true` when the request is one of {@link NO_REFRESH_ROUTES}.
 */
const shouldSkipRefresh = (url?: string, method = 'get') => {
    if (!url) return false;
    const pathname = toPathname(url);
    return NO_REFRESH_ROUTES.some(
        (route) => route.method === method.toUpperCase() && route.pattern.test(pathname)
    );
};

/**
 * Whether a request is `GET /account` — the read that carries the abilities, so a 403 on it must
 * not trigger another one.
 *
 * @param request - The failed request's config.
 */
const isAccountRead = (request?: AxiosRequestConfigWithRetry): boolean =>
    request?.method?.toLowerCase() === 'get' && toPathname(request.url ?? '') === '/account';

/**
 * Whether a 401 says the session ended for inactivity — the server's `SESSION_IDLE`.
 *
 * @param error - The failed request.
 * @param body - Its body as `readProblemBody` read it (a blob or text answer is already an object).
 */
const isIdleRefusal = (
    error: AxiosError<AxiosResponseErrorData, AxiosResponseErrorBody>,
    body: unknown
): boolean =>
    error.response?.status === 401 && getFirstApiError(body)?.code === ERROR_CODES.SESSION_IDLE;

/**
 * Replays a request once as a guest, after the session it was sent under has ended.
 *
 * The copied config still holds the old `Authorization` header, and clearing the session does not
 * remove it from there, so it is deleted explicitly. A request that carried no token is not
 * replayed: being a guest was never what it was refused for. `_refreshed` keeps the replay from
 * being refreshed or replayed again.
 *
 * @param error - The 401 that triggered the interceptor.
 * @param originalRequest - The failed request's config.
 * @returns The replay's response, or the normalized rejection from {@link onResponseReject}.
 */
const replayAsGuest = (
    error: AxiosError<AxiosResponseErrorData, AxiosResponseErrorBody>,
    originalRequest: AxiosRequestConfigWithRetry | undefined
) => {
    /**
     * Narrowing cast: the config's header type adds per-name hints, the value is an AxiosHeaders.
     * AxiosHeaders.from copies it: https://axios-http.com/docs/req_config
     */
    const headers = AxiosHeaders.from(originalRequest?.headers as AxiosHeaders | undefined);
    if (!originalRequest || originalRequest._refreshed || !headers.has('Authorization'))
        return onResponseReject(error);
    headers.delete('Authorization');
    const replay: AxiosRequestConfigWithRetry = {
        ...originalRequest,
        headers,
        _refreshed: true
    };
    return instance.request(replay);
};

/**
 * A 401 in `cookie` mode: the cookie no longer names a live session. A visitor who held one is
 * told it expired; a guest's 401 is just a refusal.
 *
 * @param error - The 401 that triggered the interceptor.
 * @returns The normalized rejection from {@link onResponseReject}.
 */
const endCookieSession = (error: AxiosError<AxiosResponseErrorData, AxiosResponseErrorBody>) => {
    const credential = useCredentialStore();
    if (credential.hasSession) credential.signalExpired();
    return onResponseReject(error);
};

/**
 * The failure handler: on a 401, renew the token and replay the request once; on a 403, re-read the
 * rules.
 *
 * @param error - Axios error that triggered the interceptor.
 * @param body - The error's response body, already read by the caller (`readProblemBody`).
 * @returns The replayed request's response when the refresh succeeds, otherwise the normalized
 *  rejection from {@link onResponseReject}.
 */
export const onUnauthorized = (
    error: AxiosError<AxiosResponseErrorData, AxiosResponseErrorBody>,
    body: unknown
) => {
    const credential = useCredentialStore();
    const originalRequest = error.config as AxiosRequestConfigWithRetry | undefined;
    /**
     * A 401 for a person who is no longer here is final: the idle, expiry, refresh and replay
     * branches below act on the CURRENT session and would end or borrow the next person's.
     * `hasSession` leaves the guest replay of a session that simply ended alone.
     */
    if (error.response?.status === 401 && credential.hasSession && hasAskerLeft(originalRequest))
        return onResponseReject(error);
    /**
     * A staff session that sat idle too long: refreshing would only mint a token for a session the
     * server has already ended, so say why and carry on as a guest.
     */
    if (isIdleRefusal(error, body)) {
        credential.signalIdle();
        return replayAsGuest(error, originalRequest);
    }
    /**
     * `_refreshed` is the loop guard: a 401 on the refresh call itself, or on a request already
     * replayed once, must not trigger another refresh. It does NOT also block a step-up —
     * that branch has its own `_steppedUp` guard, so a request may be refreshed once and stepped
     * up once, which is exactly the case an access token that expired between refreshes needs.
     */
    if (
        error.response?.status === 401 &&
        !originalRequest?._refreshed &&
        !shouldSkipRefresh(originalRequest?.url, originalRequest?.method)
    ) {
        if (credential.mode === 'cookie') return endCookieSession(error);
        /**
         * A late 401: the request left under a token the shared refresh has since replaced or
         * ended (or under none, while a token is set now), so refreshing again would rotate it
         * for nothing. A tokenless request with no token set yet still joins the shared refresh,
         * so a call made before the session restore finished is rescued.
         * `AxiosHeaders.from` copies the header bag: https://axios-http.com/docs/req_config
         */
        const sentAuthorization = AxiosHeaders.from(
            // Narrowing cast: the config's header type adds per-name hints, the value is an AxiosHeaders.
            originalRequest?.headers as AxiosHeaders | undefined
        ).get('Authorization');
        if (
            originalRequest &&
            (sentAuthorization
                ? sentAuthorization !== `Bearer ${credential.accessToken}`
                : Boolean(credential.accessToken))
        ) {
            const replay: AxiosRequestConfigWithRetry = { ...originalRequest, _refreshed: true };
            return credential.hasSession
                ? instance.request(replay)
                : replayAsGuest(error, originalRequest);
        }
        return credential.refreshToken().then((token) => {
            /**
             * A failed or tokenless refresh is a failed refresh. `refreshToken` already stored it
             * (or didn't, on a stale/failed attempt) — this interceptor only decides the replay.
             * A refresh that ended the session (a definitive 401/403) leaves none: replay as a
             * guest. One that failed in passing (network, 5xx) keeps the session, so no replay.
             */
            if (!token && !credential.hasSession) return replayAsGuest(error, originalRequest);
            if (!token || !originalRequest || hasAskerLeft(originalRequest))
                return onResponseReject(error);
            const replay: AxiosRequestConfigWithRetry = { ...originalRequest, _refreshed: true };
            return instance.request(replay);
        });
    }
    /**
     * A 403 on a signed-in request may mean the rules changed under the session (a role taken
     * away): re-read them (`GET /account` carries them) so the menu and buttons follow. That read
     * itself is excluded, or a refused read would ask again forever.
     */
    if (
        error.response?.status === 403 &&
        useSessionStore().isAuth &&
        !isAccountRead(originalRequest)
    )
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- reloadAbilities never rejects (a failed read leaves the empty abilities)
        void credential.reloadAbilities();
    return onResponseReject(error);
};
