/**
 * @module
 * The verification-mail resend, the one 429 code both resend endpoints answer, and the answer that
 * says there is nothing left to verify. Plain functions: nothing here holds state, so nothing here
 * is a store.
 */
import { resendEmailVerification as apiResendEmailVerification } from '@api';
import { ERROR_CODES } from '@api/error-codes';
import { getRetryAfter } from '@/infrastructure/http/envelope.ts';
import { hasErrorCode } from '@/infrastructure/utils/errors.ts';

/**
 * The server's own resend cooldown from a verification-mail 429, or `undefined` when the rejection
 * was something else. Both `POST /account/email-verification/resend` (the banner) and `POST
 * /account/email-change/resend` (the profile page) answer it under the one code
 * (`EMAIL_VERIFY_RESEND_TOO_SOON`), so it lives here beside the first call.
 *
 * @param error - The rejected value a verification-mail send threw.
 * @returns Seconds to wait, or `undefined`.
 */
export const emailVerifyResendRetryAfter = (error: unknown): number | undefined =>
    getRetryAfter(error, ERROR_CODES.EMAIL_VERIFY_RESEND_TOO_SOON);

/**
 * Whether a resend was refused because the address is already verified: proved in another tab or
 * on another device, so this tab's record is behind.
 *
 * @param error - The rejected value a verification-mail send threw.
 * @returns `true` for `EMAIL_ALREADY_VERIFIED`.
 */
export const isAlreadyVerified = (error: unknown): boolean =>
    hasErrorCode(error, ERROR_CODES.EMAIL_ALREADY_VERIFIED);

/**
 * Asks for the address-verification email to be sent again — the shell banner's one action.
 *
 * @returns The server's own cooldown in seconds. A caller that counts this down never sees
 *  the 429 the endpoint answers inside it — the number is the server's, never the client's.
 */
export const resendEmailVerification = (): Promise<number> =>
    apiResendEmailVerification().then(({ resendAfter }) => resendAfter);
