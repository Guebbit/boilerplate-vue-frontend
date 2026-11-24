/**
 * @module
 * The count the held-accounts nav entry wears: accounts flagged for review that nobody has acted
 * on. Read from the held-accounts list's own total, for a person who may read purchase holds, on
 * the shared badge triggers.
 */
import { computed } from 'vue';
import type { Ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useBadgeRefresh } from '@/kernel/use-badge-refresh.ts';
import { useHeldAccountsBadgeStore } from '../held-accounts-badge-store';

/**
 * Starts the badge for the shell: call it once, from the nav entry's `badge` accessor.
 *
 * @returns The number to wear, or `undefined` while there is nothing to show.
 */
export const useHeldAccountsBadge = (): Ref<number | undefined> => {
    const store = useHeldAccountsBadgeStore();

    const session = useSessionStore();

    const { reviewTotal } = storeToRefs(store);

    useBadgeRefresh({
        readerId: computed(() =>
            session.can('read', 'PurchaseHold') ? session.viewer?.id : undefined
        ),
        read: (forced) => store.loadReviewTotal(forced),
        clear: () => {
            reviewTotal.value = undefined;
        }
    });

    return reviewTotal;
};
