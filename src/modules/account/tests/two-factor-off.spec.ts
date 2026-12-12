/**
 * `isTwoFactorOff` — the refusal that switches the app and emailed codes off.
 */
import { describe, expect, it } from 'vitest';
import { isTwoFactorOff } from '../two-factor-off.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

describe('isTwoFactorOff', () => {
    it('is true for the stop`s own code only', () => {
        expect(
            isTwoFactorOff(aProblem(422, [{ code: 'TWO_FACTOR_FACTORS_OFF', message: 'x' }]))
        ).toBe(true);
        expect(isTwoFactorOff(aProblem(422, [{ code: 'VALIDATION', message: 'x' }]))).toBe(false);
        expect(isTwoFactorOff(undefined)).toBe(false);
    });
});
