/**
 * @module
 * The shelf ranking the card, the product page and the add-to-cart button share: off sale outranks
 * the server's availability, an absent `purchasable` reads as on sale, and an availability that is
 * not loaded yet reads as nothing at all rather than a guess.
 */
import { describe, expect, it } from 'vitest';
import { LOW_STOCK_THRESHOLD, shelfStateOf } from '../domain';

/**
 * The pinned clock every case judges at.
 */
const NOW = new Date('2027-03-15T12:00:00Z');

describe('shelfStateOf', () => {
    it.each([
        ['on sale with stock', { purchasable: true }, 'in_stock', 'in-stock'],
        ['on sale, sold out', { purchasable: true }, 'out_of_stock', 'out-of-stock'],
        ['off sale, whatever the server says', { purchasable: false }, 'in_stock', 'off-sale'],
        ['off sale and sold out', { purchasable: false }, 'out_of_stock', 'off-sale'],
        ['no purchasable flag, with stock', {}, 'in_stock', 'in-stock'],
        ['no purchasable flag, sold out', {}, 'out_of_stock', 'out-of-stock'],
        ['a preorder', {}, 'preorder', 'preorder'],
        ['an off-sale preorder', { purchasable: false }, 'preorder', 'off-sale'],
        ['a backorder', {}, 'backorder', 'backorder'],
        ['an off-sale backorder', { purchasable: false }, 'backorder', 'off-sale']
    ] as const)('%s reads %s', (_label, product, availability, expected) => {
        expect(shelfStateOf(product, { availability }, NOW)).toBe(expected);
    });

    it('reads "low stock" for an in-stock product with fewer than the threshold left', () => {
        expect(
            shelfStateOf(
                {},
                { availability: 'in_stock', quantityAvailable: LOW_STOCK_THRESHOLD - 1 },
                NOW
            )
        ).toBe('low-stock');
        expect(shelfStateOf({}, { availability: 'in_stock', quantityAvailable: 1 }, NOW)).toBe(
            'low-stock'
        );
    });

    it('reads plain in stock from the threshold up, and when there is no limit', () => {
        expect(
            shelfStateOf(
                {},
                { availability: 'in_stock', quantityAvailable: LOW_STOCK_THRESHOLD },
                NOW
            )
        ).toBe('in-stock');
        expect(shelfStateOf({}, { availability: 'in_stock' }, NOW)).toBe('in-stock');
    });

    it('lets off sale and sold out outrank a low number', () => {
        expect(
            shelfStateOf(
                { purchasable: false },
                { availability: 'in_stock', quantityAvailable: 1 },
                NOW
            )
        ).toBe('off-sale');
        expect(shelfStateOf({}, { availability: 'out_of_stock', quantityAvailable: 0 }, NOW)).toBe(
            'out-of-stock'
        );
    });

    it('reads nothing while the availability is not loaded, for a product on sale', () => {
        expect(shelfStateOf({}, undefined, NOW)).toBeUndefined();
    });

    it('still reads off sale while the availability is not loaded: the details already say so', () => {
        expect(shelfStateOf({ purchasable: false }, undefined, NOW)).toBe('off-sale');
    });

    describe('preorders full', () => {
        const SOLD_OUT = { availability: 'out_of_stock' } as const;

        it('reads "preorders full" for a sold-out product whose release date is still ahead', () => {
            expect(shelfStateOf({ releaseDate: '2027-03-16' }, SOLD_OUT, NOW)).toBe(
                'preorders-full'
            );
        });

        it('compares the instant, not the day: a release hours after now, the same UTC day, is full', () => {
            expect(shelfStateOf({ releaseDate: '2027-03-15T18:00:00Z' }, SOLD_OUT, NOW)).toBe(
                'preorders-full'
            );
            expect(shelfStateOf({ releaseDate: '2027-03-15T06:00:00Z' }, SOLD_OUT, NOW)).toBe(
                'out-of-stock'
            );
        });

        it('reads plain sold out with no release date', () => {
            expect(shelfStateOf({}, SOLD_OUT, NOW)).toBe('out-of-stock');
        });

        it('keeps off sale its own state, whatever the release date', () => {
            expect(
                shelfStateOf({ purchasable: false, releaseDate: '2027-03-16' }, SOLD_OUT, NOW)
            ).toBe('off-sale');
        });

        it('leaves an in-stock or preorder shelf alone: only a sold-out one is full', () => {
            expect(
                shelfStateOf({ releaseDate: '2027-03-16' }, { availability: 'preorder' }, NOW)
            ).toBe('preorder');
        });
    });
});
