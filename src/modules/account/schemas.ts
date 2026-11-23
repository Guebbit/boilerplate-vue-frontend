/**
 * @module
 * Zod validation schemas for the account forms, with i18n-thunked error messages resolved at
 * parse time. Every length bound is the generated contract constant from `@api/schemas`, never a
 * restated number, so a contract change reaches these forms through `npm run gen:api` alone.
 */
import { z } from 'zod';
import { translate } from '@/i18n';
import {
    loginBodyPasswordMin,
    loginBodyPasswordMax,
    signupBodyPasswordConfirmMin,
    confirmPasswordResetBodyPasswordConfirmMin
} from '@api/schemas';

/**
 * The sign-in password: the login operation's own bounds.
 */
export const loginPasswordSchema = z
    .string()
    .min(loginBodyPasswordMin, { error: () => translate('users-form.password-required') })
    .max(loginBodyPasswordMax, { error: () => translate('users-form.password-max') });

/**
 * The repeated password on signup. Equality with the first field is the form's own refine.
 */
export const signupPasswordConfirmSchema = z.string().min(signupBodyPasswordConfirmMin, {
    error: () => translate('users-form.password-confirm-required')
});

/**
 * The repeated password on a password reset. Equality with the first field is the form's own
 * refine.
 */
export const resetPasswordConfirmSchema = z
    .string()
    .min(confirmPasswordResetBodyPasswordConfirmMin, {
        error: () => translate('users-form.password-confirm-required')
    });
