/**
 * @module
 * Pinia store for the inventory domain. Wraps `useStructureRestApi` for its shared loading
 * bookkeeping; the two reads are whole-list replacement and the three writes reload both views
 * before resolving, so no caller ever observes a counter the views have not caught up with.
 */
import { ref } from 'vue';
import { defineStore } from 'pinia';
import { listPreorderLevelsQueryPageSizeMax } from '@api/schemas';
import { useStructureRestApi } from '@guebbit/vue-toolkit';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import { useIdempotencyKeys } from '@/infrastructure/http/idempotency.ts';
import { isAnswered, isOutcomeUnknown } from '@/infrastructure/utils/errors.ts';
import {
    adjustStock,
    listInventoryLevels,
    listPreorderLevels,
    listStockMovements,
    receiveStock,
    updateInventoryLevel,
    sweepReservations
} from '@api';
import type {
    InventoryLevel,
    ListInventoryLevelsParams,
    ListStockMovementsParams,
    PreorderLevel,
    StockMovement
} from '@types';

/**
 * The largest page the contract allows (generated, never retyped), for the read that wants every row of a short list.
 */
const MAX_PAGE_SIZE = listPreorderLevelsQueryPageSizeMax;

/**
 * The stock board and the ledger behind it.
 *
 * Two reads and three writes, and the split between the writes is the domain's, not this store's:
 *
 * - a RECEIPT is stock arriving. `onHand` rises, `reserved` does not, so the delivery is available
 *   immediately. Strictly positive — a delivery that removes units is not a delivery.
 * - an ADJUSTMENT is a stocktake correction, and it is SIGNED, because shrinkage is the common
 *   case and it is negative. The API refuses to take `onHand` below what is already reserved.
 * - the SWEEP releases every hold whose window has closed. A job behind an admin endpoint — the
 *   API ships no scheduler, so the tick is driven from outside, and this store is one of the
 *   outsides. Idempotent; running it twice releases nothing the first run already released.
 *
 * A fourth write, the PREORDER LIMIT, is not a movement: it sets how many units may be claimed
 * before they exist, moves nothing on the shelf and leaves no ledger row. Absolute and idempotent,
 * so it needs no key; it reloads the board, whose rows carry the limit.
 *
 * All three answer with (or change) the counters, and all three reload the views they touched:
 * the row worth rendering is the API's, never a local guess. That is also why nothing here does
 * arithmetic on a count — `available` is derived server-side from `onHand` and `reserved`, and a
 * second implementation of that subtraction is a second thing that can be wrong.
 *
 * Both reads keep their `meta.totalItems`, because both are paginated server-side and the ledger
 * especially is the record an audit works through — a bare row count would misreport history as
 * complete.
 */
export const useInventoryStore = defineStore('inventory', () => {
    /**
     * Shared loading flag plus the request runner every read/write below goes through.
     */
    const { loading, fetchAny } = useStructureRestApi<StockMovement, string>({
        resourceKey: 'inventory',
        queryClient
    });

    /**
     * `Idempotency-Key`s for a receipt, one per product: a retry after a lost connection resends
     * the SAME key, so the API replays the first answer instead of counting the delivery twice. A
     * fault spends the key, and the stock level is re-read before the next attempt.
     */
    const receiptIdempotencyKeys = useIdempotencyKeys();

    /**
     * `Idempotency-Key`s for an adjustment, one per product, for the same reason: a delta applied
     * twice is a wrong stock count.
     */
    const adjustmentIdempotencyKeys = useIdempotencyKeys();

    /**
     * The latest movements, as last fetched.
     */
    const movements = ref<StockMovement[]>([]);

    /**
     * How many movements match the last filters, across every page.
     */
    const movementsTotal = ref(0);

    /**
     * The last movements query, so a write can reload the page being looked at.
     */
    let movementsQuery: ListStockMovementsParams = {};

    /**
     * The current shelf counts, one row per product on the current page.
     */
    const levels = ref<InventoryLevel[]>([]);

    /**
     * How many products the board holds, across every page.
     */
    const levelsTotal = ref(0);

    /**
     * The last levels query, for the same reload-what-is-shown reason.
     */
    let levelsQuery: ListInventoryLevelsParams = {};

    /**
     * The preorder allowances, one row per product that has a limit or something outstanding.
     */
    const preorderLevels = ref<PreorderLevel[]>([]);

    /**
     * Loads a page of the ledger.
     *
     * @param query - Page, size, and the two narrowings: one product's story, one kind of
     *  transition. Omitted, the last query is repeated — which is what a reload after a write
     *  wants, since the visitor is still looking at the same page.
     * @returns A promise resolving with the movements.
     */
    const fetchMovements = (query?: ListStockMovementsParams) =>
        fetchAny(() => {
            if (query) movementsQuery = query;
            return listStockMovements(movementsQuery).then((response) => {
                movements.value = response.items;
                movementsTotal.value = response.meta.totalItems;
                return movements.value;
            });
        });

    /**
     * Loads a page of the stock board, most scarce first.
     *
     * @param query - Page, size, and `lowOnly` — only products at or under the server's
     *  low-availability threshold. Omitted, the last query is repeated.
     * @returns A promise resolving with the levels.
     */
    const fetchLevels = (query?: ListInventoryLevelsParams) =>
        fetchAny(() => {
            if (query) levelsQuery = query;
            return listInventoryLevels(levelsQuery).then((response) => {
                levels.value = response.items;
                levelsTotal.value = response.meta.totalItems;
                return levels.value;
            });
        });

    /**
     * Loads every preorder allowance, the most outstanding first, page after page until the last.
     * Whole-list on purpose: the board joins it to the delivery counts by product, and a short list
     * (one row per product ever sold as a preorder) is cheaper to hold than to join page by page.
     *
     * @returns A promise resolving with every row.
     */
    const fetchPreorderLevels = () =>
        fetchAny(() => {
            const collect = (page: number, soFar: PreorderLevel[]): Promise<PreorderLevel[]> =>
                listPreorderLevels({ page, pageSize: MAX_PAGE_SIZE }).then((response) => {
                    const items = [...soFar, ...response.items];
                    return page < response.meta.totalPages ? collect(page + 1, items) : items;
                });
            return collect(1, []).then((items) => {
                preorderLevels.value = items;
                return items;
            });
        });

    /**
     * Reloads the board, then hands back the value a write produced. A named step so the write
     * wrappers stay inside the nesting cap.
     *
     * @param value - What the write returned.
     * @returns A promise resolving with that same value once the levels are fresh.
     */
    const refetchLevelsThen = <T>(value: T) => fetchLevels().then(() => value);

    /**
     * Sets how many units of a product may be backordered at once, then reloads the board.
     *
     * @param backorderLimit - The new allowance; `0` closes preordering. Lowering it below what is
     *  outstanding is allowed: only new preorders are refused.
     * @returns A promise resolving with the level after the write.
     */
    const setLimit = (productId: string, backorderLimit: number | null) =>
        fetchAny(() => updateInventoryLevel(productId, { backorderLimit }).then(refetchLevelsThen));

    /**
     * After a stock write that failed with a server fault or an unknown outcome, reloads what the
     * write may have changed before rethrowing: the counter may have moved before the 500, or the
     * first attempt may have committed and never reported, and either way the next click must start
     * from what the server holds. A refusal that says nothing about the write is rethrown as it is.
     * The reload is best effort: its own failure must not hide the error being reported.
     *
     * @param error - The rejected value, rethrown unchanged.
     * @returns A promise that always rejects with `error`.
     * @throws The original error, once the views have been reloaded.
     */
    const rereadAfterFault = (error: unknown): Promise<never> =>
        (isAnswered(error) && (error.status >= 500 || isOutcomeUnknown(error))
            ? reloadAfterWrite(undefined).then(
                  () => undefined,
                  () => undefined
              )
            : Promise.resolve()
        ).then(() => {
            throw error;
        });

    /**
     * Receives a delivery, then reloads what it changed.
     *
     * @param productId - The product the units arrived for.
     * @param quantity - How many arrived. Strictly positive.
     * @param note - The supplier, the delivery note number — whatever belongs on the row.
     * @returns A promise resolving with the counters after the delivery.
     */
    const receive = (productId: string, quantity: number, note?: string) => {
        const keeper = receiptIdempotencyKeys.forSubject(productId);
        return fetchAny(() =>
            receiveStock(productId, { quantity, note }, keeper.withKey())
                .then((response) => {
                    keeper.settle();
                    return reloadAfterWrite(response);
                })
                .catch((error: unknown) => {
                    keeper.settle(error);
                    return rereadAfterFault(error);
                })
        );
    };

    /**
     * Corrects the count after a stocktake, then reloads what it changed.
     *
     * @param productId - The product being corrected.
     * @param delta - Signed: negative for shrinkage, which is the common case.
     * @param note - Why. An unexplained correction is the thing an audit is looking for.
     * @returns A promise resolving with the counters after the correction.
     */
    const adjust = (productId: string, delta: number, note?: string) => {
        const keeper = adjustmentIdempotencyKeys.forSubject(productId);
        return fetchAny(() =>
            adjustStock(productId, { delta, note }, keeper.withKey())
                .then((response) => {
                    keeper.settle();
                    return reloadAfterWrite(response);
                })
                .catch((error: unknown) => {
                    keeper.settle(error);
                    return rereadAfterFault(error);
                })
        );
    };

    /**
     * Expires every stale reservation, then reloads both views — released holds moved `reserved`.
     *
     * @returns A promise resolving with how many holds this run released.
     */
    const sweep = () =>
        fetchAny(() => sweepReservations().then((response) => reloadAfterWrite(response.expired)));

    /**
     * Both counter writes change the same two things, so they refresh the same two things.
     *
     * Sequential rather than concurrent: the ledger explains the board, and a board that arrived
     * before the movement that justifies it reads as a number nobody wrote.
     *
     * @param level - The counters the write answered with.
     * @returns A promise resolving with those counters, once the views agree with them.
     */
    const reloadAfterWrite = <T>(level: T) =>
        fetchMovements()
            .then(() => fetchLevels())
            .then(() => level);

    /**
     * Forgets the previous person's ledger, shelf counts and the queries that reload them.
     */
    useResetOnViewerChange(() => {
        movements.value = [];
        movementsTotal.value = 0;
        movementsQuery = {};
        levels.value = [];
        levelsTotal.value = 0;
        levelsQuery = {};
        preorderLevels.value = [];
    });

    return {
        loading,
        movements,
        movementsTotal,
        levels,
        levelsTotal,
        preorderLevels,
        fetchMovements,
        fetchLevels,
        fetchPreorderLevels,
        setLimit,
        receive,
        adjust,
        sweep
    };
});
