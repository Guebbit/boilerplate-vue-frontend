/**
 * @module
 * Response interceptor for the step-up flow: a `REAUTH_REQUIRED` 401 is parked, answered by one
 * `ReauthDialog.vue` prompt (single-flight, like the credential's own refresh call), and the parked
 * request is replayed once a fresh session exists. Delegates every OTHER 401 to the credential's
 * `onUnauthorized` unchanged — this file only ever intercepts the one error code. With no
 * credential registered, the rejection is returned as it is.
 *
 * Ordering matters: a `REAUTH_REQUIRED` 401 is still a 401, and the credential's `onUnauthorized`
 * would happily "fix" it by refreshing — the refresh cookie IS valid, so the refresh succeeds,
 * the request replays, and answers `REAUTH_REQUIRED` again with nothing left to do about it. This
 * interceptor has to see the error CODE before that branch ever runs.
 */

import { instance } from './client.ts';
import { getFirstApiError, isObjectRecord } from './envelope.ts';
import { hasAskerLeft, onResponseReject } from './interceptors.ts';
import { readProblemBody } from './problem.ts';
import { sessionCredential } from '@/infrastructure/session.ts';
import { useReauthPromptStore } from './reauth-prompt.ts';
import { singleFlight } from './single-flight.ts';
import { ERROR_CODES } from '@api/error-codes';
import type { AxiosError } from 'axios';
import type {
    AxiosRequestConfigWithRetry,
    AxiosResponseErrorBody,
    AxiosResponseErrorData
} from './types.ts';

/**
 * What the challenge that is about to open the prompt asked the answer to prove. Set just before
 * {@link requestFreshSession} runs; only the call that actually STARTS the prompt reads it, so the
 * parked requests that join it share the first one's demand.
 */
let demandedMethods: readonly string[] = [];

/**
 * Opens (or joins) the step-up prompt, single-flight (see `single-flight.ts`) — one dialog, N
 * parked requests, never N dialogs.
 *
 * @returns A promise resolving once a fresh session exists, rejected if the visitor closes the
 *  prompt without one.
 */
const requestFreshSession = singleFlight((): Promise<void> =>
    useReauthPromptStore().requestStepUp(demandedMethods)
);

/**
 * Reads `details.methods` off a `REAUTH_REQUIRED` body — the proofs it asks for beyond recency.
 *
 * @param details - The first error's `details`, still unknown at this boundary.
 * @returns The listed method names; empty when the challenge asks for recency alone.
 */
const methodsOf = (details: unknown): readonly string[] => {
    const methods = isObjectRecord(details) ? details.methods : undefined;
    return Array.isArray(methods)
        ? methods.filter((method): method is string => typeof method === 'string')
        : [];
};

/**
 * Response error interceptor for the step-up flow.
 *
 * @param error - Axios error that triggered the interceptor.
 * @returns The replayed request's response once a fresh session exists; the replay's own
 *  rejection when it fails for another reason (its field error, conflict, rate limit or 5xx); the
 *  credential's answer (refresh-and-retry) for every other 401; the normalized rejection when the
 *  visitor closes the prompt without re-proving their password.
 */
export const onResponseRejectWithStepUp = (
    error: AxiosError<AxiosResponseErrorData, AxiosResponseErrorBody>
) =>
    /**
     * Read once, here: a `blob` or `text` request (a file export) hands even its refusal over
     * unparsed, and both the code below and the refresh branch need the same object.
     */
    (error.response ? readProblemBody(error.response) : Promise.resolve()).then((body) => {
        const originalRequest = error.config as AxiosRequestConfigWithRetry | undefined;
        const { code, details } = getFirstApiError(body) ?? {};

        if (
            error.response?.status === 401 &&
            code === ERROR_CODES.REAUTH_REQUIRED &&
            !originalRequest?._steppedUp &&
            originalRequest
        ) {
            /**
             * The person who asked has left (a late challenge): nothing is parked, and B must
             * never prove a password for A's request.
             */
            if (hasAskerLeft(originalRequest)) return onResponseReject(error);
            demandedMethods = methodsOf(details);
            return (
                requestFreshSession()
                    // A prompt closed without a fresh session: this request's own 401 answers it.
                    .catch(() => onResponseReject(error))
                    // `onResponseReject` never resolves (`Promise<never>`), so only a fresh session reaches here.
                    .then(() => {
                        // The person who asked left while the prompt was open: same answer, no replay.
                        if (hasAskerLeft(originalRequest)) return onResponseReject(error);
                        const replay: AxiosRequestConfigWithRetry = {
                            ...originalRequest,
                            _steppedUp: true
                        };
                        return instance.request(replay);
                    })
            );
        }

        return sessionCredential()?.onUnauthorized(error, body) ?? onResponseReject(error);
    });
