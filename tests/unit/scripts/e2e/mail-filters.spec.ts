/**
 * `scripts/e2e/mail-filters.ts` — which email a spec means, on a profile that may not say.
 */
import { describe, expect, it } from 'vitest';
import { byTemplate, inLocale, mailAbout } from '../../../../scripts/e2e/mail-filters';

describe('byTemplate', () => {
    it('keeps the named template and drops the others', () => {
        const matches = byTemplate('orders.order-confirm');

        expect(matches({ to: 'a@b.c', subject: 's', template: 'orders.order-confirm' })).toBe(true);
        expect(matches({ to: 'a@b.c', subject: 's', template: 'orders.order-canceled' })).toBe(
            false
        );
    });

    it('lets an inbox email through, which has no template name', () => {
        expect(byTemplate('orders.order-confirm')({ to: 'a@b.c', subject: 's' })).toBe(true);
    });

    it('holds an inbox email to the subject fragment when one is given', () => {
        const matches = byTemplate('account.restored', 'Your account is restored');

        expect(matches({ to: 'a@b.c', subject: 'Your account is restored' })).toBe(true);
        expect(matches({ to: 'a@b.c', subject: 'Your deletion is scheduled' })).toBe(false);
    });

    it('ignores the subject fragment where the email names its template', () => {
        const matches = byTemplate('account.restored', 'Your account is restored');

        expect(matches({ to: 'a@b.c', subject: 'anything', template: 'account.restored' })).toBe(
            true
        );
        expect(matches({ to: 'a@b.c', subject: 'anything', template: 'account.deletion' })).toBe(
            false
        );
    });
});

describe('inLocale', () => {
    it('compares the recorded language', () => {
        const matches = inLocale('it');

        expect(matches({ to: 'a@b.c', subject: 's', locale: 'it' })).toBe(true);
        expect(matches({ to: 'a@b.c', subject: 's', locale: 'en' })).toBe(false);
    });

    it('falls to the subject when the email records no language', () => {
        const matches = inLocale('it', 'Ordine');

        expect(matches({ to: 'a@b.c', subject: 'Il tuo Ordine' })).toBe(true);
        expect(matches({ to: 'a@b.c', subject: 'Your order' })).toBe(false);
    });

    it('matches a recordless email when no subject fallback is given', () => {
        expect(inLocale('it')({ to: 'a@b.c', subject: 'Your order' })).toBe(true);
    });
});

describe('mailAbout', () => {
    const matches = mailAbout('order was canceled', 'ORD-17');

    it('wants the subject fragment and the order number together', () => {
        expect(
            matches({ to: 'a@b.c', subject: 'Your order was canceled', lines: ['number: ORD-17'] })
        ).toBe(true);
        expect(matches({ to: 'a@b.c', subject: 'Your order was canceled ORD-17' })).toBe(true);
    });

    it('refuses the right subject about another order, and the right order under another subject', () => {
        expect(
            matches({ to: 'a@b.c', subject: 'Your order was canceled', lines: ['number: ORD-18'] })
        ).toBe(false);
        expect(matches({ to: 'a@b.c', subject: 'Your refund ORD-17' })).toBe(false);
    });
});
