/**
 * @module
 * What a form behind the backend's `humanChallengeGate` needs; a `.vue` file calls this, not
 * `@api` (`no-restricted-imports`): `useAntibotToken` holds and spends the solved token,
 * `withAntibotToken` puts it on a request, `isAntibotVerificationFailed` reads the 403 that means
 * "show the widget and retry".
 * Server: `<paired-backend>/src/infrastructure/http/middlewares/human-challenge.ts`.
 */
import { ref } from 'vue';
import type { AxiosRequestConfig } from 'axios';
import { getFirstApiError } from './envelope.ts';
import { ERROR_CODES } from '@api/error-codes';

/** The header `humanChallengeGate` reads off every gated request. */
const ANTIBOT_TOKEN_HEADER = 'antibot-challenge-token';

/**
 * One form's solved check. The server uses a token up before it looks at anything else, so the try
 * that carried one spends it, whether it succeeded or not, and the box must be ticked again.
 *
 * @returns
 *  - `token`: set it from `HumanCheck`'s `solved`.
 *  - `resetSignal`: pass it to the box; a raise empties it.
 *  - `spendToken`: runs one try with the solved token, then forgets it and raises the number.
 */
export const useAntibotToken = () => {
    const token = ref<string>();

    const resetSignal = ref(0);

    const spendToken = <T>(attempt: (sent: string | undefined) => Promise<T>): Promise<T> => {
        const sent = token.value;
        return attempt(sent).finally(() => {
            // A try with no check spends none: the box was never ticked.
            if (!sent) return;
            token.value = undefined;
            resetSignal.value += 1;
        });
    };

    return { token, resetSignal, spendToken };
};

/**
 * Merges a solved `HumanCheck` token into a request's headers, alongside whatever the caller
 * already set (e.g. `onUploadProgress`).
 *
 * @param token - The token `HumanCheck` emitted, or `undefined` when the active provider is `none`
 *  or the visitor has not solved it yet — either way there is nothing to attach.
 * @param options - Per-call axios overrides to merge into, forwarded from the caller.
 * @returns `options` unchanged when there is no token; otherwise a shallow copy carrying the
 *  header next to whatever `options` already set.
 */
export const withAntibotToken = (
    token: string | undefined,
    options?: AxiosRequestConfig
): AxiosRequestConfig | undefined => {
    if (!token) return options;
    return {
        ...options,
        // eslint-disable-next-line @typescript-eslint/no-misused-spread -- AxiosHeaders' own enumerable entries are exactly what an object spread copies; orvalMutator merges headers the same way
        headers: { ...options?.headers, [ANTIBOT_TOKEN_HEADER]: token }
    };
};

/**
 * Whether a rejected API call was refused for a missing or invalid human-challenge token — the
 * signal to render `HumanCheck` inline and let the visitor retry the exact same submit.
 *
 * @param error - The rejected value a `.catch` caught.
 * @returns `true` when the first structured error is `ANTIBOT_VERIFICATION_FAILED`.
 */
export const isAntibotVerificationFailed = (error: unknown): boolean =>
    getFirstApiError(error)?.code === ERROR_CODES.ANTIBOT_VERIFICATION_FAILED;
