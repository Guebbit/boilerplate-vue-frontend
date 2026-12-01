/**
 * @module
 * The step-up re-proof: the dialog's own spinner and write, plus the two stateless calls that feed
 * it (the ways an account may answer, and the mailed code). It renews the session through
 * `useCredentialStore().adoptSession` and shares no other state with it. The shell renders the
 * prompt on every page, through the `app-dialogs` slot.
 */
import { ref } from 'vue';
import { defineStore } from 'pinia';
import {
    reauth as apiReauth,
    getReauthMethods as apiGetReauthMethods,
    sendReauthCode as apiSendReauthCode
} from '@api';
import { ERROR_CODES } from '@api/error-codes';
import { getRetryAfter } from '@/infrastructure/http/envelope.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useCredentialStore } from './credential.ts';
import type { ReauthMethod, ReauthRequest } from '@types';

/**
 * The seconds a refused step-up code send still has to wait, read off its 429.
 *
 * @param error - The rejected value `sendReauthCode()` threw.
 * @returns Seconds to wait, or `undefined` when this was not that refusal.
 */
export const reauthSendRetryAfter = (error: unknown): number | undefined =>
    getRetryAfter(error, ERROR_CODES.TWO_FACTOR_RESEND_TOO_SOON);

/**
 * Which ways this account can answer the step-up prompt, in the order to offer them. The
 * server decides: the kernel that raises the challenge cannot see whether the account has a
 * password.
 *
 * @returns The methods; empty when the account has no password and mail cannot be delivered.
 */
export const reauthMethods = (): Promise<ReauthMethod[]> =>
    apiGetReauthMethods().then(({ methods }) => methods);

/**
 * Mails the visitor their step-up code — only an account with no password may ask.
 *
 * @returns The server's own resend cooldown in seconds; counting it down means the 429 the
 *  endpoint answers inside it is never met.
 */
export const sendReauthCode = (): Promise<number> =>
    // 'email' is the delivery channel; it is the only one the endpoint offers.
    apiSendReauthCode('email').then(({ resendAfter }) => resendAfter);

/**
 * Store instance: the step-up prompt's spinner and its one write.
 */
export const useReauthStore = defineStore('reauth', () => {
    /**
     * Whether a re-proof is in flight — the step-up dialog's own spinner, so it does not answer
     * to a login or a signup running behind it.
     */
    const reauthing = ref(false);

    /**
     * Proves who the visitor is again and adopts the re-minted session — the step-up prompt's
     * one write.
     *
     * The answer's cookies are stored by the browser before any script runs, so a person who left
     * meanwhile can still leave this call's HttpOnly cookie under the next viewer: only the server
     * can refuse that.
     *
     * @param proof - The tagged body: a password, or the code mailed to an account with none.
     * @returns A promise resolving once the fresh token is stored; rejects with the API's error
     *  (a 422 means a wrong password or code — the API keeps 401 for "your session is gone").
     * @throws {Error} `REAUTH_VIEWER_CHANGED` when another person (or nobody) is signed in by the
     *  time the answer lands: the token is not adopted.
     */
    const reauth = (proof: ReauthRequest): Promise<void> => {
        reauthing.value = true;
        const asked = useSessionStore().viewer?.id;
        return apiReauth(proof)
            .then((data) => {
                if (useSessionStore().viewer?.id !== asked)
                    throw new Error('REAUTH_VIEWER_CHANGED');
                useCredentialStore().adoptSession(data);
            })
            .finally(() => {
                reauthing.value = false;
            });
    };

    return { reauthing, reauth };
});
