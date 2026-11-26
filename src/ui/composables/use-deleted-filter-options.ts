/**
 * @module
 * The three choices of an admin list's "Deleted" filter, shared by every list whose records can be
 * soft-deleted (products, users, orders). The value is the API's own `deleted` search filter:
 * `exclude` (the default) lists live records, `include` live and soft-deleted ones, `only` the
 * soft-deleted ones.
 *
 * Pair the options with {@link useDeletedFilterChoice} at the call site: the select shows `exclude`
 * while the store's filter is absent, so the default stays out of the URL.
 */
import { computed, type ComputedRef, type WritableComputedRef } from 'vue';
import { useI18n } from 'vue-i18n';

/**
 * The three values of the API's `deleted` filter. Declared here, not imported from the contract:
 * the lists that pass it on (products, users, orders) hand it to their own contract-typed calls,
 * so a drift fails `vue-tsc` there.
 */
export type DeletedFilter = 'exclude' | 'include' | 'only';

/** One option of the filter's select. */
export interface DeletedFilterOption {
    /** The `deleted` filter value this option sends. */
    value: DeletedFilter;
    /** The option's localized label. */
    label: string;
}

/**
 * The filter's options, re-translated on locale change.
 *
 * @returns A computed list to bind to a `v-select`'s `:items`.
 */
export const useDeletedFilterOptions = (): ComputedRef<DeletedFilterOption[]> => {
    const { t } = useI18n();

    return computed(() => [
        { value: 'exclude', label: t('generic.filter-deleted-live') },
        { value: 'include', label: t('generic.filter-deleted-include') },
        { value: 'only', label: t('generic.filter-deleted-only') }
    ]);
};

/**
 * Wraps a list's `deleted` filter field for direct `v-model` binding: `exclude` on screen while
 * the filter is absent, and absent again when `exclude` is picked (the API's own default).
 *
 * @param get - Reads the filter field's current value.
 * @param set - Writes a new value back onto the filters object.
 * @returns A computed a `v-select` can `v-model` straight onto.
 */
export const useDeletedFilterChoice = (
    get: () => DeletedFilter | undefined,
    set: (value: DeletedFilter | undefined) => void
): WritableComputedRef<DeletedFilter> =>
    computed({
        get: () => get() ?? 'exclude',
        set: (choice) => {
            set(choice === 'exclude' ? undefined : choice);
        }
    });
