/**
 * @module
 * Unit tests for the problem-details readers — the `{ errors }` list. Each
 * case names the response shape it stands for, rather than an invented one that happens to pass.
 */
import { describe, expect, it } from 'vitest';
import {
    getFirstApiError,
    getRateLimitPolicy,
    getRateLimitWait,
    getRetryAfter,
    isTwoFactorOff
} from '@/infrastructure/http/envelope.ts';
import { aProblem } from '../../../support/unit/fixtures.ts';

describe('getFirstApiError', () => {
    it('reads the first structured error off a reject envelope', () => {
        // What `onResponseReject` builds, and what `step-up.ts` reads `REAUTH_REQUIRED` from.
        expect(getFirstApiError({ errors: [{ code: 'REAUTH_REQUIRED' }] })).toEqual({
            code: 'REAUTH_REQUIRED'
        });
    });

    it('reads the error off a body that arrived as a JSON string', () => {
        // A `responseType: 'text'` request (the orders CSV export) delivers even its refusal so.
        expect(getFirstApiError(JSON.stringify({ errors: [{ code: 'REAUTH_REQUIRED' }] }))).toEqual(
            { code: 'REAUTH_REQUIRED' }
        );
        expect(getFirstApiError('<html>not json</html>')).toBeUndefined();
    });

    it('carries `details` through untouched', () => {
        // A 429 reads `details.retryAfter` off exactly this.
        expect(
            getFirstApiError({
                errors: [{ code: 'RATE_LIMITED', details: { retryAfter: 30 } }]
            })?.details
        ).toEqual({ retryAfter: 30 });
    });

    it('returns undefined for an empty `errors` array', () => {
        /**
         * Legal at the type level — the contract puts no length guarantee on it — so the readers
         * downstream must never index into it blind.
         */
        expect(getFirstApiError({ errors: [] })).toBeUndefined();
    });

    it('returns undefined when `errors` is absent, not an array, or holds a non-object', () => {
        expect(getFirstApiError({ message: 'nope' })).toBeUndefined();
        expect(getFirstApiError({ errors: 'nope' })).toBeUndefined();
        expect(getFirstApiError({ errors: ['nope'] })).toBeUndefined();
    });

    it('returns undefined for a rejection that is not an object at all', () => {
        // A thrown string, or a transport failure with nothing in it.
        expect(getFirstApiError(undefined)).toBeUndefined();
        expect(getFirstApiError('boom')).toBeUndefined();
        expect(getFirstApiError(null)).toBeUndefined();
    });
});

/** A cooldown refusal as `onResponseReject` hands it on. */
const tooSoon = (code: string, retryAfter: unknown) =>
    aProblem(429, [{ code, message: 'Too soon', details: { retryAfter } }]);

describe('getRetryAfter', () => {
    it('reads the server`s seconds off the refusal it names', () => {
        expect(getRetryAfter(tooSoon('RATE_LIMITED', 42), 'RATE_LIMITED')).toBe(42);
    });

    it('ignores another refusal`s number, and a number that is not one', () => {
        expect(getRetryAfter(tooSoon('CONFLICT', 42), 'RATE_LIMITED')).toBeUndefined();
        expect(getRetryAfter(tooSoon('RATE_LIMITED', '42'), 'RATE_LIMITED')).toBeUndefined();
        expect(getRetryAfter(new Error('network'), 'RATE_LIMITED')).toBeUndefined();
    });
});

describe('getRateLimitPolicy', () => {
    it('reads the limiter that answered, so a spent budget is told from the account lock', () => {
        const budget = aProblem(429, [
            { code: 'RATE_LIMITED', message: 'x', details: { policy: 'mfa-challenge' } }
        ]);

        expect(getRateLimitPolicy(budget)).toBe('mfa-challenge');
        expect(getRateLimitPolicy(tooSoon('RATE_LIMITED', 5))).toBeUndefined();
        expect(getRateLimitPolicy(new Error('network'))).toBeUndefined();
    });
});

describe('getRateLimitWait', () => {
    it('reads the wait of a RATE_LIMITED refusal, and of nothing else', () => {
        expect(getRateLimitWait(tooSoon('RATE_LIMITED', 90))).toBe(90);
        expect(getRateLimitWait(tooSoon('CONFLICT', 90))).toBeUndefined();
    });
});

describe('isTwoFactorOff', () => {
    it('is true for the stop`s own code only', () => {
        expect(
            isTwoFactorOff(aProblem(422, [{ code: 'TWO_FACTOR_FACTORS_OFF', message: 'x' }]))
        ).toBe(true);
        expect(isTwoFactorOff(aProblem(422, [{ code: 'VALIDATION', message: 'x' }]))).toBe(false);
        expect(isTwoFactorOff(undefined)).toBe(false);
    });
});
