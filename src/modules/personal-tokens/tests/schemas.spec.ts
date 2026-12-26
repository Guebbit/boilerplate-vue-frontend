/**
 * @module
 * The mint form's schema: name, permissions, and an expiry in the future and no later than the date
 * the server offers.
 */
import { describe, expect, it } from 'vitest';
import { personalTokenCreateSchema } from '../schemas.ts';

/** The latest expiry the server offers in these cases, in the form's own `datetime-local` spelling. */
const MAX = '2099-06-30T12:00';

/** A valid form, one field to override. */
const form = (overrides: Record<string, unknown> = {}) => ({
    name: 'a script',
    permissions: ['read:Account'],
    expiresAt: '2099-01-01T00:00',
    ...overrides
});

const schema = personalTokenCreateSchema(() => new Date(MAX).toISOString());

describe('personalTokenCreateSchema', () => {
    it('accepts a valid form', () => {
        expect(schema.safeParse(form()).success).toBe(true);
    });

    it.each([
        ['an empty name', { name: '' }],
        ['a name past the contract’s maximum', { name: 'x'.repeat(201) }],
        ['no permission', { permissions: [] }],
        ['an empty expiry', { expiresAt: '' }],
        ['a past expiry', { expiresAt: '2020-01-01T00:00' }],
        ['one minute past the latest', { expiresAt: '2099-06-30T12:01' }]
    ])('refuses %s', (_case, overrides) => {
        expect(schema.safeParse(form(overrides)).success).toBe(false);
    });

    it('accepts the latest date itself', () => {
        expect(schema.safeParse(form({ expiresAt: MAX })).success).toBe(true);
    });

    it('leaves the upper bound to the server while none is published', () => {
        const open = personalTokenCreateSchema(() => undefined);

        expect(open.safeParse(form({ expiresAt: '2150-01-01T00:00' })).success).toBe(true);
    });
});
