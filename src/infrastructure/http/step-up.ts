/**
 * @module
 * The step-up flow: a `REAUTH_REQUIRED` 401 is parked, one prompt answers it (single-flight), and
 * the request is sent again. Every other failure goes to the credential's `onUnauthorized`, or is
 * rejected as it is. It must see this code first: a refresh would "fix" the 401 and meet it again.
 * Once the asker's page is left, nothing is asked or sent: one toast, and a `pageLeft` mark that
 * keeps the call site's error helpers quiet.
 */

import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { translate } from '@/i18n';
import { instance } from './client.ts';
import { getFirstApiError, isObjectRecord } from './envelope.ts';
import { hasAskerLeft, hasPageChanged, onResponseReject } from './interceptors.ts';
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
 * The request's own 401 for a step-up that ends without a fresh session. When its asker is still
 * here but on another page, they are told the step was not done, once however many requests it
 * held, and the rejection is marked.
 *
 * @param error - The `REAUTH_REQUIRED` rejection.
 * @param config - The request it belongs to.
 */
const refuseStep = (
    error: AxiosError<AxiosResponseErrorData, AxiosResponseErrorBody>,
    config: AxiosRequestConfigWithRetry
): Promise<never> => {
    if (hasAskerLeft(config) || !hasPageChanged(config)) return onResponseReject(error);

    const { messages, addMessage } = useNotificationsStore();
    const text = translate('api-errors.page-left');
    if (messages.every(({ message }) => message !== text)) addMessage(text);

    return onResponseReject(error).catch((error_: AxiosResponseErrorData) => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- the API's error ENVELOPE is this client's rejection contract
        throw { ...error_, pageLeft: true };
    });
};

/**
 * Response error interceptor for the step-up flow.
 *
 * @param error - Axios error that triggered the interceptor.
 * @returns The replayed request's response once a fresh session exists; the replay's own
 *  rejection when it fails for another reason (its field error, conflict, rate limit or 5xx); the
 *  credential's answer for every other failure; the normalized rejection when the prompt ends
 *  without a fresh session, or never opens because the asker or the page is gone.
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
             * A late challenge: the person who asked, or the page they asked from, is gone.
             * Nothing is parked, and B must never prove a password for A's request.
             */
            if (hasAskerLeft(originalRequest) || hasPageChanged(originalRequest))
                return refuseStep(error, originalRequest);
            demandedMethods = methodsOf(details);
            return (
                requestFreshSession()
                    // A prompt closed without a fresh session: this request's own 401 answers it.
                    .catch(() => refuseStep(error, originalRequest))
                    // `refuseStep` never resolves (`Promise<never>`), so only a fresh session reaches here.
                    .then(() => {
                        // Person or page gone while the prompt was open: same answer, no replay.
                        if (hasAskerLeft(originalRequest) || hasPageChanged(originalRequest))
                            return refuseStep(error, originalRequest);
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
