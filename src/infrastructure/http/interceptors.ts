/**
 * @module
 * Request/response axios interceptors: attach auth + language on the way out, normalize every
 * rejection to one envelope shape on the way back. A write that got no answer is told as unknown,
 * not as failed, and what is on screen is read again. No refresh logic here — see the session credential's `onUnauthorized` in `src/infrastructure/session.ts`.
 */

import { storeToRefs } from 'pinia';
import { translate, getCurrentLocale } from '@/i18n';
import { sessionCredential, useSessionStore } from '@/infrastructure/session.ts';
import {
    useAnalyticsConsentStore,
    isAnalyticsConsentEnabled
} from '@/infrastructure/analytics-consent.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { logger } from '@/infrastructure/utils/logger.ts';
import { toPathname } from './url.ts';
import { readProblemBody, syntheticProblem } from './problem.ts';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type {
    AxiosRequestConfigWithRetry,
    AxiosRequestData,
    AxiosResponseErrorBody,
    AxiosResponseErrorData
} from './types.ts';

/**
 * Picks a user-facing message for a failed request.
 *
 * Only for the cases where the API sent no message of its own — an empty body, a proxy's bare
 * 502, a request that never reached anything. Everything else prints what the server sent.
 *
 * The keys live under `api-errors.*` in this app's own dictionary because they have to work
 * precisely when the BE is unreachable — including for a language this build does not bundle,
 * whose copy arrived earlier as overrides while the API was still up.
 *
 * @param status - HTTP status code of the response.
 * @param fallback - Message to use when the status carries no specific wording.
 * @returns A canonical message for 401/403/5xx, the fallback otherwise.
 */
const getFallbackMessage = (status: number, fallback: string) => {
    if (status === 401) return translate('api-errors.unauthorized');
    if (status === 403) return translate('api-errors.forbidden');
    if (status >= 500) return translate('api-errors.internal-server-error');
    return fallback;
};

/**
 * Stable `code` for a synthesized error item, when the server sent no `errors` field of
 * its own to preserve. 401/403 get their own; any other status is the generic client or server code.
 *
 * @param status - HTTP status code of the response.
 * @returns A code matching this client's own vocabulary, not the API's.
 */
const getFallbackErrorCode = (status: number) => {
    if (status === 401) return 'UNAUTHORIZED';
    if (status === 403) return 'FORBIDDEN';
    return status >= 500 ? 'INTERNAL_SERVER_ERROR' : 'CLIENT_ERROR';
};

/**
 * axios's own classification of a request that never got an answer — offline, a timeout, a
 * CORS refusal (which surfaces to the caller as a network error, not the browser-console-only
 * CORS message), or a caller-initiated cancel. Distinct codes rather than one, because a caller
 * choosing to retry cares whether it was canceled on purpose.
 *
 * @param error - Axios error carrying no `response`.
 * @returns The matching code, `NETWORK_ERROR` for anything axios did not classify further.
 */
const getTransportErrorCode = (error: AxiosError): 'TIMEOUT' | 'CANCELED' | 'NETWORK_ERROR' => {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return 'TIMEOUT';
    if (error.code === 'ERR_CANCELED') return 'CANCELED';
    return 'NETWORK_ERROR';
};

/**
 * Whether the person a request was first sent for is no longer the viewer. Its answer, a 401 or a
 * step-up challenge, then belongs to nobody who is here: no prompt, refresh, replay or sign-out
 * may act on it. A request sent with nobody signed in carries no stamp and is never "left".
 *
 * @param config - The failed request's config.
 * @returns `true` when the request was stamped for a viewer other than the present one (or none).
 */
export const hasAskerLeft = (config?: AxiosRequestConfigWithRetry): boolean =>
    config?._askedBy !== undefined && config._askedBy !== useSessionStore().viewer?.id;

/**
 * Which page a path is, without its language: `/en/users/1` is `users/1`. A change of language
 * alone is not a change of page. Query and hash are not part of a path.
 *
 * @param path - A route path, locale segment first.
 */
export const pageOf = (path: string): string => path.split('/').slice(2).join('/');

/**
 * How many times the person has moved to another page. A count, not the address: leaving a page and
 * coming back is still having left it, and a Back that is refused moves the address, not the page.
 */
let pageVisit = 0;

/**
 * The page visit under way, for a request that is sent later than the press that asked for it.
 */
export const currentPageVisit = (): number => pageVisit;

/**
 * Records a confirmed move to another page. The router calls it: this tier has none.
 */
export const countPageChange = (): void => {
    pageVisit += 1;
};

/**
 * Whether the person has moved to another page since a request was asked for: its first send, or
 * the press for one that waited to be sent.
 *
 * @param config - The failed request's config.
 */
export const hasPageChanged = (config: AxiosRequestConfigWithRetry): boolean =>
    config._askedFrom !== undefined && config._askedFrom !== pageVisit;

/**
 * Request interceptor: adds the bearer token (when there is a session), the language and the
 * analytics choice, and stamps the asker and the page visit for late answers
 * ({@link hasAskerLeft}, {@link hasPageChanged}).
 *
 * A yes is a guest's only: a signed-in caller's consent is the backend's stored `analyticsConsent`,
 * which wins over the header (`callerContextOf`), so a stale guest yes could re-grant tracking
 * after a denial in the profile. A no is sent signed in too: it can only stop capture.
 *
 * @param config - Outgoing request config.
 * @returns The same config with `Authorization`, `Accept-Language` and (when the visitor has
 *  answered) `Analytics-Consent` set.
 */
export const onRequest = (
    config: InternalAxiosRequestConfig<AxiosRequestData> &
        Pick<AxiosRequestConfigWithRetry, '_askedBy' | '_askedFrom'>
) => {
    const { hasSession } = storeToRefs(useSessionStore());
    // `??=`: a replay keeps the first sender and page.
    config._askedBy ??= useSessionStore().viewer?.id;
    config._askedFrom ??= pageVisit;
    // No credential module: no header, a guest everywhere.
    sessionCredential()?.authorize(config.headers);
    config.headers['Accept-Language'] = getCurrentLocale();
    /**
     * The server counts any request not marked passive as the person acting; this tab keeps its
     * copy of the idle clock in step, and tells the other tabs.
     */
    if (hasSession.value && config.headers['Session-Passive'] !== 'true')
        sessionCredential()?.noteActivity();

    if (isAnalyticsConsentEnabled()) {
        const { choice } = useAnalyticsConsentStore();
        /**
         * The backend decodes this the way it decodes any other boolean-shaped header/query value
         * (`parseBooleanWord`) — verified against its own `request` test. A no goes on every
         * request, signed in or not; a yes only on a guest's. No header means never asked.
         */
        if (choice === 'denied') config.headers['Analytics-Consent'] = 'false';
        else if (choice === 'granted' && !hasSession.value)
            config.headers['Analytics-Consent'] = 'true';
    }

    return config;
};

/**
 * Request error interceptor: forwards transport/setup failures untouched.
 *
 * @param error - Error raised before the request left the client.
 * @returns A promise rejected with the same error.
 */
export const onRequestReject = (error: AxiosError) => {
    return Promise.reject(error);
};

/*
 * There is deliberately no response SUCCESS interceptor. Unwrapping to `response.data` here
 * would make `instance.get()` lie about its return type — still `AxiosResponse<T>`, actually
 * resolving to `T`. `orvalMutator` is the one sanctioned unwrap point.
 */

/**
 * One error item with its field lifted to where forms look for it.
 *
 * The contract names the offending field under `details.field`; the form toolkit's
 * `applyServerErrors` reads a top-level `field` (or `name`/`param`/`path`). Without this every
 * server-side field refusal — an address the API rejects, a username already taken — fell through
 * to a banner instead of landing under the field it names. An item that already has a `field`,
 * or names none, is left as it is.
 *
 * @param item - One entry of the envelope's `errors`.
 * @returns The same entry, plus `field` when `details.field` carries one.
 */
const withFieldLifted = (item: unknown): unknown => {
    if (typeof item !== 'object' || item === null || 'field' in item) return item;
    const { details } = item as { details?: unknown };
    const field =
        typeof details === 'object' && details !== null
            ? (details as { field?: unknown }).field
            : undefined;
    return typeof field === 'string' && field ? { ...item, field } : item;
};

/**
 * Whether a request that got no answer may still have changed something: a write, and one the
 * person asked for. A `Session-Passive` call is the app's own, and re-reading after a refresh that
 * got no answer would loop. A `POST …/search` or `…/password/check` only reads; a search re-read
 * after its own failure would loop too. A `_noReread` write is its caller's to handle.
 *
 * @param config - The failed request's config.
 */
const mayHaveRun = (config?: InternalAxiosRequestConfig & AxiosRequestConfigWithRetry): boolean =>
    config !== undefined &&
    !config._noReread &&
    !['get', 'head'].includes(config.method?.toLowerCase() ?? 'get') &&
    config.headers['Session-Passive'] !== 'true' &&
    !/\/(?:search|password\/check)$/.test(toPathname(config.url));

/**
 * The sentence for a write nobody answered, and a fresh read of what is on screen, so the page
 * shows whether it was done.
 *
 * @returns Already-translated copy.
 */
const unansweredWrite = (): string => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- TanStack: does not reject unless `throwOnError` is set; a failed re-read is told by its own query
    void queryClient.invalidateQueries();
    return translate('api-errors.unanswered-write');
};

/**
 * Builds the one rejection a call site receives, from the axios error and its already-read body.
 *
 * A body that already carries the standard `errors` field passes through, enriched with the
 * backend correlation header (`x-request-id` → requestId), the W3C trace context
 * (`traceparent` — neither backend has ever sent `x-trace-id`, so this replaces it), the
 * request's own method/path (what lets `captureException` name an error by more than its
 * status), and each item's field lifted for the forms ({@link withFieldLifted}); anything else —
 * transport failure, bare proxy error — is mapped onto the same shape.
 *
 * @param error - Axios error, with or without a response.
 * @param body - The response body as {@link readProblemBody} read it; `undefined` without a response.
 * @returns A promise that never resolves; it always rejects with an
 *  {@link AxiosResponseErrorData} problem.
 */
const rejectionOf = (
    error: AxiosError<AxiosResponseErrorData, AxiosResponseErrorBody>,
    body: unknown
): Promise<never> => {
    const requestId = error.response?.headers['x-request-id'] as string | undefined;
    const traceparent = error.response?.headers.traceparent as string | undefined;
    const method = error.config?.method?.toUpperCase();
    const path = error.config?.url ? toPathname(error.config.url) : undefined;
    const correlation = {
        ...(requestId && { requestId }),
        ...(traceparent && { traceparent }),
        ...(method && { method }),
        ...(path && { path })
    };

    if (typeof body === 'object' && body !== null && Object.hasOwnProperty.call(body, 'errors')) {
        const { errors } = body as { errors?: unknown };
        // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's problem details are this client's rejection contract; every catch downstream destructures them
        return Promise.reject({
            ...body,
            ...(Array.isArray(errors) && { errors: errors.map((item) => withFieldLifted(item)) }),
            ...correlation
        });
    }

    /**
     * no `response` at all — offline, a timeout, CORS, or a canceled request — is not the
     * same failure as a 500, and must not be reported as one. `status: 0` is what
     * `isTransportFailure` (`utils/errors.ts`) keys on.
     */
    if (!error.response) {
        const code = getTransportErrorCode(error);
        const message =
            code !== 'CANCELED' && mayHaveRun(error.config)
                ? unansweredWrite()
                : translate('api-errors.network');
        /** Never a 5xx-worthy `logger.debug` below: nothing HERE answered at all. */
        // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract; every catch downstream destructures it
        return Promise.reject({
            ...syntheticProblem(0, 'Network Error', code, message),
            ...correlation
        });
    }

    const { status, statusText } = error.response;
    const fallbackMessage = statusText || error.message || translate('api-errors.unknown');
    // A proxy's 502 or 504 is no answer from the API: the request may have reached it.
    const message =
        (status === 502 || status === 504) && mayHaveRun(error.config)
            ? unansweredWrite()
            : getFallbackMessage(status, fallbackMessage);
    /**
     * A 5xx is the server's problem, not this client's, so it is a trace rather than an error
     * here — opt in with `VITE_APP_LOG_SCOPES=http`.
     */
    if (status >= 500) logger.debug('http', '------------- APP ERROR -------------', error);

    // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract; every catch downstream destructures it
    return Promise.reject({
        /**
         * No `errors` field arrived (a bare proxy error, an empty body) — synthesize the
         * structured shape callers rely on, with the one item the contract requires.
         */
        ...syntheticProblem(status, statusText || 'Error', getFallbackErrorCode(status), message),
        ...correlation
    });
};

/**
 * Response error normalizer: every rejection reaches a call site as the same problem details.
 *
 * Reads the body first ({@link readProblemBody}), because a request made with `responseType:
 * 'text'` or `'blob'` hands even its refusal over as a string or a Blob.
 *
 * @param error - Axios error, with or without a response.
 * @returns A promise that never resolves; it always rejects with an
 *  {@link AxiosResponseErrorData} problem.
 */
export const onResponseReject = (
    error: AxiosError<AxiosResponseErrorData, AxiosResponseErrorBody>
): Promise<never> =>
    (error.response ? readProblemBody(error.response) : Promise.resolve()).then((body) =>
        rejectionOf(error, body)
    );
