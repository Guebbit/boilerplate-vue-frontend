/**
 * @module
 * The 2FA-stop check, shared by the reauth dialog and the challenge view. It reads the first API
 * error's code: nothing here holds state.
 */
import { ERROR_CODES } from '@api/error-codes';
import { getFirstApiError } from '@/infrastructure/http/envelope.ts';

/**
 * Whether a refusal is the 2FA stop: too many wrong codes in a row switched the app and emailed
 * codes off until a backup code works or an email undo leaves no app on.
 *
 * @param value - Whatever a `.catch` caught, still unknown at this boundary.
 */
export const isTwoFactorOff = (value: unknown): boolean =>
    getFirstApiError(value)?.code === ERROR_CODES.TWO_FACTOR_FACTORS_OFF;
