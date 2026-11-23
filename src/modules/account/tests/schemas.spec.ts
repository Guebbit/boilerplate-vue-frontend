/**
 * @module
 * `src/modules/account/schemas.ts` — the password fields.
 *
 * The bounds are read from `@api/schemas` rather than retyped, so a contract change moves the
 * tests with the form: one past the bound fails, exactly the bound passes.
 */
import { describe, expect, it } from 'vitest';
import { loginBodyPasswordMax, loginBodyPasswordMin } from '@api/schemas';
import { loginPasswordSchema } from '../schemas';

describe('loginPasswordSchema', () => {
    it('enforces the login operation bounds at their exact boundaries', () => {
        expect(loginPasswordSchema.safeParse('a'.repeat(loginBodyPasswordMin)).success).toBe(true);
        expect(loginPasswordSchema.safeParse('a'.repeat(loginBodyPasswordMin - 1)).success).toBe(
            false
        );
        expect(loginPasswordSchema.safeParse('a'.repeat(loginBodyPasswordMax)).success).toBe(true);
        expect(loginPasswordSchema.safeParse('a'.repeat(loginBodyPasswordMax + 1)).success).toBe(
            false
        );
    });
});
