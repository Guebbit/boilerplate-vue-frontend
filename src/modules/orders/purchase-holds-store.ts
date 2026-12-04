/**
 * @module
 * Pinia store for the staff list of held accounts: one page of `GET /purchase-holds`, its two
 * filters, and the two writes (`placeHold`, `liftHold`). Rows are not records of a resource the
 * toolkit's CRUD primitive could cache (an account's standing has no id of its own), so the page is
 * read and held here as it came, and a write reloads it.
 */
import { ref } from 'vue';
import { defineStore } from 'pinia';
import { listPurchaseHolds, placePurchaseHold, liftPurchaseHold } from '@api';
import type { HeldAccount, PlacePurchaseHoldRequest } from '@types';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import { useHeldAccountsBadgeStore } from './held-accounts-badge-store';

/**
 * Keeps the nav badge honest after a write: a placed or lifted hold changes the flagged count.
 *
 * @returns A promise settling once the count is read again; its failure is the badge's own.
 */
const refreshBadge = (): Promise<void> =>
    useHeldAccountsBadgeStore()
        .loadReviewTotal(true)
        .catch(() => undefined);

/**
 * The held-accounts list: the current page, its filters and its writes.
 */
export const usePurchaseHoldsStore = defineStore('purchase-holds', () => {
    /**
     * The rows of the page on screen.
     */
    const items = ref<HeldAccount[]>([]);

    /**
     * Which of the two `true`-only filters are on: accounts under a hold right now, and accounts
     * flagged for review that nobody acted on. Absent means everyone with a record.
     */
    const filters = ref<{ held?: true; review?: true }>({});

    /**
     * The page on screen, its size and the counters the pager needs.
     */
    const pageCurrent = ref(1);

    const pageSize = ref(10);

    const pageTotal = ref(1);

    /**
     * Whether a read or a write is in flight.
     */
    const loading = ref(false);

    /**
     * Reads the current page with the current filters.
     *
     * @returns A promise settling once the rows are kept; a failure rejects, for the page to report.
     */
    const load = (): Promise<void> => {
        loading.value = true;
        return listPurchaseHolds({
            page: pageCurrent.value,
            pageSize: pageSize.value,
            ...filters.value
        })
            .then((response) => {
                items.value = response.items;
                pageTotal.value = Math.max(1, response.meta.totalPages);
            })
            .finally(() => {
                loading.value = false;
            });
    };

    /**
     * Pauses checkout for one account (`POST /purchase-holds/{userId}/place`), then reloads the page.
     *
     * @param userId - The account.
     * @param hold - When checkout opens again, and an optional note the buyer reads.
     * @returns The held account the API answered.
     */
    const placeHold = (userId: string, hold: PlacePurchaseHoldRequest): Promise<HeldAccount> =>
        placePurchaseHold(userId, hold).then((account) =>
            Promise.all([load(), refreshBadge()]).then(() => account)
        );

    /**
     * Ends a hold now (`POST /purchase-holds/{userId}/lift`): this is also the staff review, and it
     * restarts the count of cancellations. Reloads the page.
     *
     * @param userId - The account.
     * @returns The account as it stands after the lift.
     */
    const liftHold = (userId: string): Promise<HeldAccount> =>
        liftPurchaseHold(userId).then((account) =>
            Promise.all([load(), refreshBadge()]).then(() => account)
        );

    /**
     * Forgets the previous person's rows. Not `filters` or `pageCurrent`: `useListUrlState` watches
     * them, and resetting them on a mounted page would call `router.replace` against the
     * navigation the sign-out is already making.
     */
    useResetOnViewerChange(() => {
        items.value = [];
    });

    return { items, filters, pageCurrent, pageSize, pageTotal, loading, load, placeHold, liftHold };
});
