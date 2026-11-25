/**
 * `useDeletedFilterChoice` — the "Deleted" select's model shared by the products, users and orders
 * lists. `exclude` is the API's default, so the select shows it while the store's filter is absent
 * and picking it clears the filter again.
 */
import { describe, it, expect } from 'vitest';
import { ref } from 'vue';
import { useDeletedFilterChoice } from '@/ui/composables/use-deleted-filter-options.ts';
import type { DeletedFilter } from '@types';

/** The composable over a filter holding `start`, with the filter exposed for the assertions. */
const setup = (start?: DeletedFilter) => {
    const filter = ref<DeletedFilter | undefined>(start);
    const choice = useDeletedFilterChoice(
        () => filter.value,
        (value) => {
            filter.value = value;
        }
    );
    return { filter, choice };
};

describe('useDeletedFilterChoice', () => {
    it('reads an absent filter as exclude, and a set one as itself', () => {
        const { filter, choice } = setup();

        expect(choice.value).toBe('exclude');
        filter.value = 'only';
        expect(choice.value).toBe('only');
    });

    it('clears the filter when exclude is picked, and stores any other value', () => {
        const { filter, choice } = setup('include');

        choice.value = 'exclude';
        expect(filter.value).toBeUndefined();
        choice.value = 'only';
        expect(filter.value).toBe('only');
    });
});
