/**
 * @module
 * Pinia setup store built on the toolkit's useCoreStore/useStructureRestApi: refs hold the
 * fetched state, and each action wraps one API call through `fetchAny` for shared loading
 * tracking.
 */

import { ref } from 'vue';
import { defineStore } from 'pinia';
import { summarizePreorderFulfillmentOrdersQueryPageSizeMax } from '@api/schemas';
import { useStructureRestApi } from '@guebbit/vue-toolkit';
import { queryClient } from '@/infrastructure/query-client.ts';
import { createRequestTickets } from '@/infrastructure/utils/request-ticket.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import {
    useIdempotencyKeys,
    type IdempotencyKeyKeeper
} from '@/infrastructure/http/idempotency.ts';
import { keepsIdempotencyKey } from '@/infrastructure/utils/errors.ts';
import { loadShop, shipToCountries as shipToCountriesOfShop } from '@/modules/shop';
import {
    listShippingMethods,
    listOrderFulfillmentOrders,
    listOrderShipments,
    processOrder,
    shipFulfillmentOrder,
    fulfillFulfillmentOrder,
    holdFulfillmentOrder,
    releaseFulfillmentOrder,
    updateShipment,
    deliverShipment,
    markShipmentLost,
    listPreorderFulfillmentOrders,
    summarizePreorderFulfillmentOrders
} from '@api';
import type {
    FulfillmentOrder,
    HoldFulfillmentOrderRequest,
    ListPreorderFulfillmentOrdersParams,
    MarkShipmentLostRequest,
    PreorderFulfillmentOrder,
    PreorderProductSummary,
    ShippingMethod,
    Shipment,
    ShipFulfillmentOrderRequest
} from '@types';

/**
 * The largest page the contract allows (generated, never retyped), for the read that wants every row of a short list.
 */
const MAX_PAGE_SIZE = summarizePreorderFulfillmentOrdersQueryPageSizeMax;

/**
 * Shipping — the methods a checkout can choose, and the fulfillment orders and shipments an order
 * ends up with.
 *
 * The methods list is quoted, not authoritative: the checkout re-prices the chosen method
 * server-side against the lines actually bought, so this store's numbers can inform a choice
 * but never commit the shop.
 */
export const useDeliveryStore = defineStore('delivery', () => {
    /**
     * Toolkit REST wrapper: `loading` is this store's flag, `fetchAny` wraps every call below.
     */
    const { loading, fetchAny } = useStructureRestApi<Shipment, string>({
        resourceKey: 'delivery',
        queryClient
    });

    /**
     * `Idempotency-Key`s for cutting a shipment, one per fulfillment order: a retry after a lost
     * connection resends the SAME key, so the API replays the first answer instead of cutting a
     * second parcel and taking the stock twice. Any other answer spends the key.
     */
    const shipIdempotencyKeys = useIdempotencyKeys();

    /**
     * `Idempotency-Key`s for the digital door, one per fulfillment order, for the same reason.
     */
    const fulfillIdempotencyKeys = useIdempotencyKeys();

    /**
     * What the shop offers, flat rates and free-above thresholds.
     */
    const methods = ref<ShippingMethod[]>([]);

    /**
     * Every country this deployment ships a physical order to (`NODE_SHIP_TO_COUNTRIES`) —
     * checkout's own real enforcement; this is only what narrows the address form's country
     * choices so a shopper never picks one it would refuse.
     */
    const shipToCountries = ref<string[]>([]);

    /**
     * The fulfillment orders of the order last read — the groups of lines that leave together.
     */
    const fulfillmentOrders = ref<FulfillmentOrder[]>([]);

    /**
     * The shipments of the order last read — what actually left, each with its own tracking code.
     */
    const shipments = ref<Shipment[]>([]);

    /**
     * One page of the preorder board's second tab: fulfillment orders made from preorder lines,
     * each with its buyer. Staff holding `display:Order` see every row, anyone else their own.
     */
    const preorderBoard = ref<PreorderFulfillmentOrder[]>([]);

    /**
     * How many rows match the board's last filters, across every page.
     */
    const preorderBoardTotal = ref(0);

    /**
     * Every product's preorder units by state, for the board's first tab. Whole-list: it is one row
     * per product that was ever sold as a preorder, which is short.
     */
    const preorderSummaries = ref<PreorderProductSummary[]>([]);

    /**
     * Marks the era of the signed-in person's answers: a viewer change kills every answer still on
     * the wire for the previous person, so it cannot land in the next one's state.
     */
    const tickets = createRequestTickets();

    /**
     * Loads a page of the preorder board's fulfillment orders.
     *
     * @param query - Page, size and the filters: `state`, `productId`, `late` (the Late view) and
     *  `dueWithin` (the Due-soon warning), and `cause` (`preorder`, `backorder` or `any`, the default:
     *  every wait that carries a promised date).
     * @returns A promise resolving with the page's rows.
     */
    const fetchPreorderBoard = (query: ListPreorderFulfillmentOrdersParams = {}) =>
        fetchAny(() => {
            const claim = tickets.take();
            return listPreorderFulfillmentOrders({ cause: 'any', ...query }).then((response) => {
                if (claim.isSameEra()) {
                    preorderBoard.value = response.items;
                    preorderBoardTotal.value = response.meta.totalItems;
                }
                return response.items;
            });
        });

    /**
     * Loads every product's preorder summary, page after page until the last.
     *
     * @returns A promise resolving with every summary.
     */
    const fetchPreorderSummaries = () =>
        fetchAny(() => {
            const claim = tickets.take();
            const collect = (
                page: number,
                soFar: PreorderProductSummary[]
            ): Promise<PreorderProductSummary[]> =>
                summarizePreorderFulfillmentOrders({ page, pageSize: MAX_PAGE_SIZE }).then(
                    (response) => {
                        const items = [...soFar, ...response.items];
                        return page < response.meta.totalPages ? collect(page + 1, items) : items;
                    }
                );
            return collect(1, []).then((items) => {
                if (claim.isSameEra()) preorderSummaries.value = items;
                return items;
            });
        });

    /**
     * Loads the methods, unfiltered — `PUT /cart/shipping-method` and checkout are what check a
     * method against the caller's real basket, server-side.
     *
     * @returns A promise resolving with the methods.
     */
    const fetchMethods = () =>
        fetchAny(() =>
            Promise.all([listShippingMethods(), loadShop()]).then(([response]) => {
                methods.value = response.methods;
                shipToCountries.value = shipToCountriesOfShop.value;
                return methods.value;
            })
        );

    /**
     * Reads an order's fulfillment into state, with no loading flag of its own: every write below
     * ends with it, inside the write's own wrapper. Two reads, one per list, replaced together.
     *
     * @param orderId - The order in question.
     * @returns A promise resolving once both lists are replaced.
     */
    const readFulfillment = (orderId: string) => {
        const claim = tickets.take();
        return Promise.all([listOrderFulfillmentOrders(orderId), listOrderShipments(orderId)]).then(
            ([plan, left]) => {
                if (!claim.isSameEra()) return;
                fulfillmentOrders.value = plan.items;
                shipments.value = left.items;
            }
        );
    };

    /**
     * Re-reads the fulfillment a write touched, then hands the write's response back untouched.
     * A named step so the write wrappers stay inside the nesting cap.
     *
     * @param response - A write's response; its `orderId` names the order to re-read.
     * @returns A promise resolving with that same response, after the lists are replaced.
     */
    const rereadAfterWrite = <T extends { orderId: string }>(response: T) =>
        readFulfillment(response.orderId).then(() => response);

    /**
     * Loads an order's fulfillment orders and shipments. Both come back empty until the order is
     * paid — absence is an answer, never a 404.
     *
     * @param orderId - The order in question.
     * @returns A promise resolving once state holds that order's fulfillment.
     */
    const fetchFulfillmentForOrder = (orderId: string) => fetchAny(() => readFulfillment(orderId));

    /**
     * Reports that fulfillment has started on a paid order (admin): the order moves
     * `paid → processing`. No result stored here — this module owns the fulfillment, not the order
     * — the caller re-reads the order.
     *
     * @param orderId - The order to start fulfilling.
     * @returns A promise resolving once the move lands.
     */
    const process = (orderId: string) =>
        fetchAny(() => processOrder(orderId).then(() => undefined));

    /**
     * Settles a keyed shipment write that was refused: spends the key unless the retry is the same
     * attempt, and re-reads the order's fulfillment so the next click starts from what the server
     * holds. Always rethrows the original failure.
     *
     * @param keeper - The key the failed call carried.
     * @param fulfillmentOrderId - The fulfillment order the call was about.
     * @param error - The rejected value.
     * @returns A promise that rejects with `error`.
     */
    const failKeyedWrite = (
        keeper: IdempotencyKeyKeeper,
        fulfillmentOrderId: string,
        error: unknown
    ): Promise<never> => {
        keeper.settle(error);
        const orderId = fulfillmentOrders.value.find(
            ({ id }) => id === fulfillmentOrderId
        )?.orderId;
        /**
         * A lost connection or an in-flight 409 is the same attempt: nothing new to read. The
         * re-read is best effort: its own failure must not hide the refusal being reported.
         */
        const reread =
            !orderId || keepsIdempotencyKey(error)
                ? Promise.resolve()
                : readFulfillment(orderId).catch(() => undefined);
        return reread.then(() => {
            throw error;
        });
    };

    /**
     * Cuts a shipment from a fulfillment order (admin). The order moves to `shipped` only when
     * nothing remains anywhere; otherwise it is `partially_fulfilled`.
     *
     * @param fulfillmentOrderId - The fulfillment order shipping.
     * @param input - `lines` (absent = everything remaining), and `trackingCode`. A `paid` order
     *  starts itself.
     * @returns A promise resolving with the new shipment, after the lists are re-read.
     */
    const ship = (fulfillmentOrderId: string, input: ShipFulfillmentOrderRequest = {}) => {
        const keeper = shipIdempotencyKeys.forSubject(fulfillmentOrderId);
        return fetchAny(() =>
            shipFulfillmentOrder(fulfillmentOrderId, input, keeper.withKey()).then(
                (response) => {
                    keeper.settle();
                    return rereadAfterWrite(response);
                },
                (error: unknown) => failKeyedWrite(keeper, fulfillmentOrderId, error)
            )
        );
    };

    /**
     * Fulfills a `digital` fulfillment order (admin): no parcel, the shipment is born delivered.
     *
     * @param fulfillmentOrderId - The digital fulfillment order.
     * @returns A promise resolving with the shipment, after the lists are re-read.
     */
    const fulfill = (fulfillmentOrderId: string) => {
        const keeper = fulfillIdempotencyKeys.forSubject(fulfillmentOrderId);
        return fetchAny(() =>
            fulfillFulfillmentOrder(fulfillmentOrderId, keeper.withKey()).then(
                (response) => {
                    keeper.settle();
                    return rereadAfterWrite(response);
                },
                (error: unknown) => failKeyedWrite(keeper, fulfillmentOrderId, error)
            )
        );
    };

    /**
     * Holds a fulfillment order back (admin). `awaiting_stock` is never staff's to give.
     *
     * @param fulfillmentOrderId - The fulfillment order to hold.
     * @param input - Why (`incorrect_address`, `high_risk`, `other`) and an optional staff note.
     * @returns A promise resolving with the held fulfillment order, after the lists are re-read.
     */
    const hold = (fulfillmentOrderId: string, input: HoldFulfillmentOrderRequest) =>
        fetchAny(() => holdFulfillmentOrder(fulfillmentOrderId, input).then(rereadAfterWrite));

    /**
     * Lifts a staff hold (admin). The server refuses `awaiting_stock`: the stock's own arrival
     * releases that one.
     *
     * @param fulfillmentOrderId - The fulfillment order to release.
     * @returns A promise resolving with the released fulfillment order, after the re-read.
     */
    const release = (fulfillmentOrderId: string) =>
        fetchAny(() => releaseFulfillmentOrder(fulfillmentOrderId).then(rereadAfterWrite));

    /**
     * Records one shipment's arrival (admin). The order moves to `delivered` only once every
     * shipment has arrived and nothing remains.
     *
     * @param shipmentId - The shipment that arrived.
     * @returns A promise resolving with the shipment, after the lists are re-read.
     */
    const deliver = (shipmentId: string) =>
        fetchAny(() => deliverShipment(shipmentId).then(rereadAfterWrite));

    /**
     * Reports a shipment lost or damaged in transit (admin). Its units reopen on the same
     * fulfillment order; the order may step back to `processing`.
     *
     * @param shipmentId - The shipment that will not arrive.
     * @param input - `reason`, and optionally a note for colleagues and a message for the buyer.
     * @returns A promise resolving with the shipment, after the lists are re-read.
     */
    const markLost = (shipmentId: string, input: MarkShipmentLostRequest) =>
        fetchAny(() => markShipmentLost(shipmentId, input).then(rereadAfterWrite));

    /**
     * Corrects a shipment's tracking code (admin), whatever its status.
     *
     * @param shipmentId - The shipment to correct.
     * @param trackingCode - The corrected code.
     * @returns A promise resolving with the shipment, after the lists are re-read.
     */
    const editTracking = (shipmentId: string, trackingCode: string) =>
        fetchAny(() => updateShipment(shipmentId, { trackingCode }).then(rereadAfterWrite));

    /**
     * Forgets the previous person's fulfillment and any answer still on the wire for them. Not
     * `methods` or `shipToCountries`: the shop's own, public.
     */
    useResetOnViewerChange(() => {
        fulfillmentOrders.value = [];
        shipments.value = [];
        preorderBoard.value = [];
        preorderBoardTotal.value = 0;
        preorderSummaries.value = [];
        tickets.reset();
    });

    return {
        loading,
        methods,
        shipToCountries,
        fulfillmentOrders,
        shipments,
        preorderBoard,
        preorderBoardTotal,
        preorderSummaries,
        fetchPreorderBoard,
        fetchPreorderSummaries,
        fetchMethods,
        fetchFulfillmentForOrder,
        process,
        ship,
        fulfill,
        hold,
        release,
        deliver,
        markLost,
        editTracking
    };
});
