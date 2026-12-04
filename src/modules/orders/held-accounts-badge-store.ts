/**
 * @module
 * Pinia store for the held-accounts nav badge alone: one count read. Kept apart from the list's store
 * because the badge accessor runs in the shell's entry chunk, and the list's store must stay in the
 * orders route chunk.
 */
import { ref } from 'vue';
import { defineStore } from 'pinia';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useStructureRestApi } from '@guebbit/vue-toolkit';
import { queryClient } from '@/infrastructure/query-client.ts';
import { asPassive } from '@/infrastructure/http/passive.ts';
import { BADGE_FRESH_MS } from '@/kernel/use-badge-refresh.ts';
import { listPurchaseHolds } from '@api';
import type { HeldAccount } from '@types';

/**
 * Accounts flagged for purchase-hold review: the staff badge's count.
 */
export const useHeldAccountsBadgeStore = defineStore('held-accounts-badge', () => {
    /**
     * The toolkit's REST slice, used only for `fetchAny`: the count is not a record.
     */
    const { fetchAny } = useStructureRestApi<HeldAccount, string>({
        resourceKey: 'held-accounts-badge',
        queryClient
    });

    /**
     * The count the badge wears; `undefined` until read, and after sign-out.
     */
    const reviewTotal = ref<number>();

    /**
     * Reads the count: the total of the list the badge opens. Passive: the app asks, not the person.
     *
     * @param forced - Skip the freshness window.
     * @returns A promise resolving once the count is kept.
     */
    const loadReviewTotal = (forced = false): Promise<void> =>
        fetchAny(
            // One row is enough: only `meta.totalItems` is read.
            () => listPurchaseHolds({ pageSize: 1, review: true }, asPassive()),
            {
                key: ['review-total', useSessionStore().viewer?.id ?? 'guest'],
                staleTime: BADGE_FRESH_MS,
                forced
            }
        ).then((page) => {
            if (page) reviewTotal.value = page.meta.totalItems;
        });

    return { reviewTotal, loadReviewTotal };
});
