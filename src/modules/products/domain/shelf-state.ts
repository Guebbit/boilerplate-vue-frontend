/**
 * @module
 * What a shopper is told about a product's shelf, in one value. Off sale outranks the server's
 * `availability`, which is Google Merchant's (`in_stock`, `out_of_stock`, `preorder`, `backorder`).
 * Pure: reads the product's `purchasable`, `releaseDate` and availability, never a count; the clock
 * is a parameter.
 * One home so the card, the product page and the add-to-cart button never disagree.
 */
import type { Product, ProductAvailability } from '@types';

/**
 * Below this many units, an in-stock product is shown as "Only N left". A frontend constant on
 * purpose: the server serves the number (`quantityAvailable`) and no field says what is "low".
 */
export const LOW_STOCK_THRESHOLD = 5;

/**
 * The shelf as a shopper sees it: `off-sale` ("Not available right now"), `preorder` (buyable now,
 * ships from its release date), `backorder` (buyable now, out of stock, ships by its restock date or
 * within 30 days), `out-of-stock`, `preorders-full` (out of stock before its release date: it was
 * to be bought ahead and every unit is spoken for), `low-stock` (in stock, fewer than
 * {@link LOW_STOCK_THRESHOLD} can be bought), or `in-stock`.
 */
export type ShelfState =
    | 'off-sale'
    | 'preorder'
    | 'backorder'
    | 'out-of-stock'
    | 'preorders-full'
    | 'low-stock'
    | 'in-stock';

/**
 * Ranks the product's flag and its availability into the one state to show.
 *
 * @param product - The product's details; only `purchasable` and `releaseDate` are read. An absent
 *  `purchasable` reads as on sale.
 * @param availability - What `GET /products/{id}/availability` answered, `undefined` while it is not loaded.
 *  Its `quantityAvailable` decides `low-stock`; absent is no limit.
 * @param now - The instant to judge the release date at: compared as an instant, like the backend's
 *  `isPreorder`, not as a shop-time-zone date.
 * @returns `off-sale` when `purchasable` is `false` (the server calls that `out_of_stock` too; the
 *  details tell them apart), `preorders-full` when it is `out_of_stock` with a release date after
 *  `now`, else the availability's own state, or `undefined` while it is unknown.
 */
export const shelfStateOf = (
    { purchasable, releaseDate }: Pick<Product, 'purchasable' | 'releaseDate'>,
    availability: Pick<ProductAvailability, 'availability' | 'quantityAvailable'> | undefined,
    now: Date
): ShelfState | undefined => {
    if (purchasable === false) return 'off-sale';
    switch (availability?.availability) {
        case 'in_stock': {
            const left = availability.quantityAvailable;
            return left !== undefined && left < LOW_STOCK_THRESHOLD ? 'low-stock' : 'in-stock';
        }
        case 'preorder': {
            return 'preorder';
        }
        case 'backorder': {
            return 'backorder';
        }
        case 'out_of_stock': {
            return releaseDate !== undefined && new Date(releaseDate).getTime() > now.getTime()
                ? 'preorders-full'
                : 'out-of-stock';
        }
        default: {
            return undefined;
        }
    }
};
