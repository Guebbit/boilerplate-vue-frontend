/**
 * @module
 * Pinia store for the signed-in buyer's own purchase hold: the one `purchaseHold` member `orders`
 * adds to `GET /account`. The account module's profile store keeps the writable `Account` and drops
 * what other modules add to the view, so this module reads its own member itself.
 */
import { ref } from 'vue';
import { defineStore } from 'pinia';
import { useStructureRestApi } from '@guebbit/vue-toolkit';
import { queryClient } from '@/infrastructure/query-client.ts';
import { createRequestTickets } from '@/infrastructure/utils/request-ticket.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { getAccount } from '@api';
import type { AccountView, PurchaseHold } from '@types';

/**
 * How long a read of the hold is fresh: a page that mounts the notice again soon after reuses it.
 */
const FRESH_MS = 30_000;

/**
 * The buyer's own hold in force (as the API sees it), `undefined` when there is none.
 */
export const useOwnPurchaseHoldStore = defineStore('own-purchase-hold', () => {
    /**
     * The toolkit's REST slice, used only for `fetchAny`: the hold is not a record.
     */
    const { fetchAny } = useStructureRestApi<AccountView, string>({
        resourceKey: 'own-purchase-hold',
        queryClient
    });

    /**
     * The hold the last read found.
     */
    const hold = ref<PurchaseHold>();

    /**
     * Marks the era of the signed-in person's answers: a viewer change kills a read still on the
     * wire for the previous person.
     */
    const tickets = createRequestTickets();

    /**
     * Reads the account answer and keeps its `purchaseHold`.
     *
     * @param forced - Skip the freshness window.
     * @returns A promise resolving once the hold is kept; a failure rejects, for the caller to ignore.
     */
    const load = (forced = false): Promise<void> => {
        const claim = tickets.take();
        return fetchAny(() => getAccount().then((view) => view.purchaseHold ?? null), {
            key: ['own-purchase-hold', useSessionStore().viewer?.id ?? 'guest'],
            staleTime: FRESH_MS,
            forced
        }).then((found) => {
            if (claim.isSameEra()) hold.value = found ?? undefined;
        });
    };

    /**
     * Forgets the previous person's hold and any read still on the wire for them.
     */
    useResetOnViewerChange(() => {
        hold.value = undefined;
        tickets.reset();
    });

    return { hold, load };
});
