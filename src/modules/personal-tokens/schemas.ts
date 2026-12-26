/**
 * @module
 * Zod validation schema for the token-mint form, with i18n-thunked error messages resolved at
 * parse time rather than at schema-definition time.
 */
import { z } from 'zod';
import { translate } from '@/i18n';
import { createPersonalTokenBodyNameMax } from '@api/schemas';

/**
 * The mint form's schema: a name (the contract's own maximum), at least one permission, and an
 * expiry that is required, in the future and not later than the date the server offers.
 *
 * @param maxExpiresAt - reads the latest expiry the options answer published; absent, only the
 *  server's 422 bounds the date
 */
export const personalTokenCreateSchema = (maxExpiresAt: () => string | undefined) =>
    z.object({
        name: z
            .string({ error: () => translate('personal-tokens-form.name-required') })
            .min(1, { error: () => translate('personal-tokens-form.name-required') })
            .max(createPersonalTokenBodyNameMax, {
                error: () => translate('personal-tokens-form.name-too-long')
            }),
        permissions: z
            .array(z.string(), {
                error: () => translate('personal-tokens-form.permissions-required')
            })
            .min(1, { error: () => translate('personal-tokens-form.permissions-required') }),
        expiresAt: z
            .string({ error: () => translate('personal-tokens-form.expires-at-required') })
            .min(1, { error: () => translate('personal-tokens-form.expires-at-required') })
            .refine((value) => new Date(value).getTime() > Date.now(), {
                error: () => translate('personal-tokens-form.expires-at-past')
            })
            .refine(
                (value) => {
                    const max = maxExpiresAt();
                    return (
                        max === undefined || new Date(value).getTime() <= new Date(max).getTime()
                    );
                },
                { error: () => translate('personal-tokens-form.expires-at-too-far') }
            )
    });
