/**
 * @module
 * Unit tests for the antibot helpers: `withAntibotToken` (the header merge every gated form's
 * submit goes through), `isAntibotVerificationFailed` (the retry signal login/payment read off a
 * 401), `useAntibotToken` (a check works once, so the try that carried it spends it).
 */
import { describe, expect, it } from 'vitest';
import {
    withAntibotToken,
    isAntibotVerificationFailed,
    useAntibotToken
} from '@/infrastructure/http/antibot.ts';

/** A stand-in for a real per-call option, e.g. the one `signup` attaches. */
const onUploadProgress = () => {};

describe('withAntibotToken', () => {
    it('returns options unchanged when there is no token', () => {
        const options = { onUploadProgress: () => {} };
        expect(withAntibotToken(undefined, options)).toBe(options);
    });

    it('returns undefined unchanged when there is neither a token nor options', () => {
        expect(withAntibotToken(undefined)).toBeUndefined();
    });

    it('attaches the header when a token is given', () => {
        expect(withAntibotToken('solved-token')).toEqual({
            headers: { 'antibot-challenge-token': 'solved-token' }
        });
    });

    it('keeps the caller’s other headers next to the new one', () => {
        const result = withAntibotToken('solved-token', { headers: { 'X-Custom': '1' } });
        expect(result?.headers).toEqual({
            'X-Custom': '1',
            'antibot-challenge-token': 'solved-token'
        });
    });

    it('keeps the caller’s non-header options (e.g. onUploadProgress) alongside the header', () => {
        const result = withAntibotToken('solved-token', { onUploadProgress });
        expect(result?.onUploadProgress).toBe(onUploadProgress);
        expect(result?.headers).toEqual({ 'antibot-challenge-token': 'solved-token' });
    });
});

describe('isAntibotVerificationFailed', () => {
    it('is true for the exact refusal code', () => {
        expect(
            isAntibotVerificationFailed({ errors: [{ code: 'ANTIBOT_VERIFICATION_FAILED' }] })
        ).toBe(true);
    });

    it('is false for any other structured error', () => {
        expect(isAntibotVerificationFailed({ errors: [{ code: 'REAUTH_REQUIRED' }] })).toBe(false);
    });

    it('is false for a value with no structured error at all', () => {
        expect(isAntibotVerificationFailed(undefined)).toBe(false);
        expect(isAntibotVerificationFailed(new Error('network down'))).toBe(false);
    });
});

/** A form that holds a solved check, and the tokens its tries carried. */
const solvedForm = () => {
    const form = useAntibotToken();
    form.token.value = 'solved-token';
    return form;
};

describe('useAntibotToken', () => {
    it('starts with no token and nothing to reset', () => {
        const { token, resetSignal } = useAntibotToken();

        expect(token.value).toBeUndefined();
        expect(resetSignal.value).toBe(0);
    });

    it('hands the try the solved token, and empties the box once it was taken', () => {
        const { token, resetSignal, spendToken } = solvedForm();

        return spendToken((sent) => Promise.resolve(sent)).then((sent) => {
            expect(sent).toBe('solved-token');
            expect(token.value).toBeUndefined();
            expect(resetSignal.value).toBe(1);
        });
    });

    it('empties the box after a refused try too, and passes the refusal on', () => {
        const { token, resetSignal, spendToken } = solvedForm();
        const refusal = new Error('refused');

        return expect(spendToken(() => Promise.reject(refusal)))
            .rejects.toBe(refusal)
            .then(() => {
                expect(token.value).toBeUndefined();
                expect(resetSignal.value).toBe(1);
            });
    });

    it('raises the number again for the next solved check', () => {
        const { token, resetSignal, spendToken } = solvedForm();

        return spendToken(() => Promise.resolve())
            .then(() => {
                token.value = 'another-token';
                return spendToken(() => Promise.resolve());
            })
            .then(() => {
                expect(resetSignal.value).toBe(2);
            });
    });

    it('resets nothing for a try that carried no check', () => {
        const { resetSignal, spendToken } = useAntibotToken();

        return spendToken((sent) => Promise.resolve(sent)).then((sent) => {
            expect(sent).toBeUndefined();
            expect(resetSignal.value).toBe(0);
        });
    });
});
