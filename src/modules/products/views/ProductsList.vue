<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProductsListPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Products list: search/filter form, facet chips, and the paginated result. Shoppers get the
 * storefront grid (cards: picture, price, availability, add to cart); staff get the table with its
 * row actions (edit, soft delete or restore, hard delete). Both sort on the server (`filters.sort`).
 * The catalogue is public, so the split is on what the viewer may DO, not on being signed in.
 */
import { computed, onMounted, ref } from 'vue';
import { useSlot } from '@/kernel/slots';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { Check, PackagePlus, SearchX, TriangleAlert } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useProductsStore } from '../store';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { useAnyFilterChoice } from '@/ui/composables/use-any-filter-choice.ts';
import { formatCurrency, formatDate } from '@/infrastructure/utils/formatters.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import type { Product } from '@types';

import { useListSearch } from '@/ui/composables/use-list-search.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useServerSort } from '@/ui/composables/use-server-sort.ts';
import { sortFieldsOf } from '@/infrastructure/utils/sort.ts';
import { DeletedFilter, ProductSortItem } from '../enums.ts';
import TableLoadingBar from '@/ui/molecules/TableLoadingBar.vue';
import SortSelect from '@/ui/molecules/SortSelect.vue';
import ProductCard from '../components/ProductCard.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import ListSearchActions from '@/ui/molecules/ListSearchActions.vue';
import RowDeletedChip from '@/ui/molecules/RowDeletedChip.vue';
import DataTable from '@/ui/organisms/DataTable.vue';
import LazyImage from '@/ui/molecules/LazyImage.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import ListEmptyState from '@/ui/molecules/ListEmptyState.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import {
    useTouchChipSize,
    useTouchFriendlySize
} from '@/ui/composables/use-touch-friendly-size.ts';
import { useRowActions } from '@/ui/composables/use-row-actions.ts';
import {
    useDeletedFilterChoice,
    useDeletedFilterOptions
} from '@/ui/composables/use-deleted-filter-options.ts';

/**
 * Localized dictionary helper.
 */
const { t } = useI18n();

/**
 * Toast helper for search and mutation failures.
 */
const { addMessage } = useNotificationsStore();

/**
 * Products store actions.
 */
const { watchSearchProducts, deleteProduct, hardDeleteProduct, restoreProduct, fetchFacets } =
    useProductsStore();

/**
 * Products store reactive state — filters, current page window and the facets list.
 */
const {
    filters,
    pageItemList,
    selectedProductId,
    pageCurrent,
    pageTotal,
    pageSize,
    loading,
    facets
} = storeToRefs(useProductsStore());

/**
 * The availability watcher `inventory` contributes: it reads the availability of the products on
 * this page for the cards' badges and buttons (read when the page changes and when the shopper
 * comes back to the tab, but not more often than every 30 s). Details change rarely, so the list
 * keeps its five minutes; stock changes with every sale. A slot because `inventory` owns the read
 * and `products` cannot depend on it (`availability.ts` in `products`).
 */
const availabilityWatchers = useSlot('availability-watch');

/**
 * The ids on the page, for the watcher.
 */
const pageProductIds = computed(() => pageItemList.value.map((product) => product.id));

/**
 * Whether the signed-in visitor may see the admin-only actions (create, edit, delete).
 */
const session = useSessionStore();

/**
 * Whether the viewer manages the catalogue — decides table (staff) or grid (everyone else), and
 * whether the staff-only filters show. Any one write permission is enough: a role that can edit
 * but not delete is still staff.
 */
const isStaff = computed(
    () =>
        session.can('create', 'Product') ||
        session.can('update', 'Product') ||
        session.can('delete', 'Product')
);

/**
 * Row-action button size: `small` on desktop, Vuetify's bigger default below `sm`, where a tap
 * replaces a click and `small` misses the WCAG touch-target recommendation.
 */
const rowActionSize = useTouchFriendlySize();

/**
 * Facet chips are tap targets: `x-large` (44px) on touch, `small` with a mouse.
 */
const facetChipSize = useTouchChipSize();

/**
 * Options of the admin-only "Deleted" filter.
 */
const deletedOptions = useDeletedFilterOptions();

/**
 * Options of the admin-only "Active" filter — the public storefront's own
 * search always forces `active: true` server-side, so this only ever matters for an admin. The
 * "all" row's value is `null`, not `undefined` — Vuetify reads an `undefined` item value
 * as "use the title", which would post the translated label instead of no filter at all.
 *
 * @returns The localized options, re-translated on locale change.
 */
const activeOptions = computed(() => [
    { value: null, label: t('products-list-page.filter-active-all') },
    { value: true, label: t('products-list-page.filter-active-yes') },
    { value: false, label: t('products-list-page.filter-active-no') }
]);

/**
 * Options of the admin-only "Sale status" filter: on sale, or taken off sale (`purchasable`).
 * `null` for the "all" row, for the same reason as {@link activeOptions}.
 *
 * @returns The localized options, re-translated on locale change.
 */
const purchasableOptions = computed(() => [
    { value: null, label: t('products-list-page.filter-active-all') },
    { value: true, label: t('products-list-page.filter-purchasable-yes') },
    { value: false, label: t('products-list-page.filter-purchasable-no') }
]);

/**
 * The "Sale status" select's model: `null` (the "all" row) on screen, no `purchasable` filter in
 * {@link filters}.
 */
const purchasableChoice = useAnyFilterChoice(
    () => filters.value.purchasable,
    (value) => {
        filters.value.purchasable = value;
    }
);

/**
 * The "Active" select's model: `null` (the "all" row) on screen, no `active` filter in
 * {@link filters}.
 */
const activeChoice = useAnyFilterChoice(
    () => filters.value.active,
    (value) => {
        filters.value.active = value;
    }
);

/**
 * The "Deleted" select's model: `exclude` on screen, no `deleted` filter in {@link filters}.
 */
const deletedChoice = useDeletedFilterChoice(
    () => filters.value.deleted,
    (value) => {
        filters.value.deleted = value;
    }
);

/**
 * Columns of the products table.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const tableHeaders = computed<CoreDataTableHeader<Product>[]>(() => [
    /*
     * `synthetic` although `imageUrl` IS a field: the cell renders the picture, not the string,
     * and a sortable column of URLs is a control that offers an ordering nobody wants.
     */
    { title: t('products-list-page.column-image'), key: 'image', synthetic: true, width: '72px' },
    { title: t('products-list-page.column-id'), key: 'id' },
    { title: t('products-list-page.column-title'), key: 'title' },
    { title: t('products-list-page.column-price'), key: 'price' },
    { title: t('products-list-page.column-active'), key: 'active' },
    { title: t('products-list-page.column-purchasable'), key: 'purchasable' },
    { title: t('products-list-page.column-created-at'), key: 'createdAt' },
    // Reads no field on the row: the cell is the `item.actions` slot below.
    { title: t('products-list-page.column-actions'), key: 'actions', synthetic: true }
]);

/**
 * Keeps the filters and page in the URL: a deep link renders filtered, and a reload keeps the view.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: pageCurrent,
    pageSize: pageSize,
    params: {
        text: 'string',
        id: 'string',
        priceMin: 'string',
        priceMax: 'string',
        category: 'string',
        tag: 'string',
        active: 'boolean',
        purchasable: 'boolean',
        deleted: Object.values(DeletedFilter),
        sort: 'string'
    }
});

/**
 * Search trigger bound to the store's current filters, and the last search's failure (null after a
 * success): with no rows to show, the list says so instead of "no products match".
 */
const { search, error: searchError } = watchSearchProducts({
    onError: (error) => notifyErrorMessages(addMessage, error)
});

/**
 * Whether the storefront has nothing to show because the search failed: with rows on screen, a
 * failed later search keeps them (and toasts); with none, "no products match" would be a lie.
 */
const loadFailed = computed(
    () => Boolean(searchError.value) && !loading.value && pageItemList.value.length === 0
);

/**
 * Apply and clear, both restarting from the first page and keeping the URL in step.
 */
const { handleSearch: applySearch, handleReset } = useListSearch({
    filters,
    page: pageCurrent,
    search,
    onApplied: syncUrl
});

/**
 * The search form's submit: applies the filters, then reports the search (term, page, how many
 * came back) to Umami. Sort changes and paging go through {@link applySearch} alone,
 * since they refine a search rather than make one. Sent only after the visitor consented.
 */
const handleSearch = () =>
    Promise.resolve(applySearch()).then(() =>
        useAnalyticsConsentStore().trackBrowsing('products_searched', {
            ...(filters.value.text ? { text: filters.value.text } : {}),
            page: pageCurrent.value,
            result_count: pageItemList.value.length
        })
    );

/**
 * The columns the API can order by (the contract's `ProductSort` enum) — the staff table's other
 * headers stay inert rather than reorder one page.
 */
const sortableKeys = sortFieldsOf(ProductSortItem);

/**
 * The sort state, kept in `filters.sort` so it travels in the URL and the request: the staff
 * table edits it through {@link sortBy}, the shopper's select through {@link sortChoice}.
 */
const { sortBy, choice: sortChoice } = useServerSort({ filters, apply: applySearch });

/**
 * The orders the shopper's select offers on top of the default newest-first — a subset of the
 * contract's `ProductSort` enum.
 *
 * @returns The options, re-translated on locale change.
 */
const sortOptions = computed(() => [
    { value: 'price', title: t('products-list-page.sort-price-asc') },
    { value: '-price', title: t('products-list-page.sort-price-desc') },
    { value: 'title', title: t('products-list-page.sort-title-asc') },
    { value: '-title', title: t('products-list-page.sort-title-desc') }
]);

/**
 * Toggles one category chip: selecting it filters the list, selecting it again clears it.
 * Chips restart from the first page like any other filter change.
 *
 * @param name - The facet value the chip carries.
 * @returns The search promise.
 */
const handleCategoryChip = (name: string) => {
    filters.value.category = filters.value.category === name ? undefined : name;
    return applySearch();
};

/**
 * The tag twin of {@link handleCategoryChip}.
 *
 * @param name - The facet value the chip carries.
 * @returns The search promise.
 */
const handleTagChip = (name: string) => {
    filters.value.tag = filters.value.tag === name ? undefined : name;
    return applySearch();
};

/**
 * How many chips a facet group shows before its "Show all" button: the big shelves, without the
 * long tail of one-product ones.
 */
const FACET_PREVIEW = 6;

/**
 * How many of those a phone shows: the template hides the rest with a class, since its chips are
 * finger-sized.
 */
const PHONE_FACET_PREVIEW = 3;

/**
 * The facet groups showing every chip rather than the first {@link FACET_PREVIEW}.
 */
const expandedFacets = ref({ categories: false, tags: false });

/**
 * The facet groups as the template draws them, empty ones left out. A collapsed group still
 * shows its selected chip wherever it ranks: a deep link must show what it filters by.
 *
 * @returns Each group's label, chips on screen and total, with the filter a chip toggles.
 */
const facetGroups = computed(() =>
    (
        [
            {
                key: 'categories',
                chipHook: 'category-chip',
                label: t('products-list-page.label-categories'),
                selected: filters.value.category,
                toggle: handleCategoryChip
            },
            {
                key: 'tags',
                chipHook: 'tag-chip',
                label: t('products-list-page.label-tags'),
                selected: filters.value.tag,
                toggle: handleTagChip
            }
        ] as const
    )
        .map((group) => {
            const all = facets.value?.[group.key] ?? [];
            return {
                ...group,
                total: all.length,
                shown: expandedFacets.value[group.key]
                    ? all
                    : all.filter(
                          (facet, index) => index < FACET_PREVIEW || facet.name === group.selected
                      )
            };
        })
        .filter(({ total }) => total > 0)
);

/**
 * Whether the facets read has settled, either way: until then their block shows a skeleton of
 * about the collapsed block's height, so the results below barely move when the chips land.
 */
const facetsSettled = ref(false);

onMounted(() =>
    fetchFacets().finally(() => {
        facetsSettled.value = true;
    })
);

/**
 * The row actions' own blocked state — delete and hard-delete share one instance, since both
 * are write actions behind a confirm dialog rather than a form with its own field to block: the
 * table keeps working either way, so one alert above it is where a failure belongs. A search
 * failure is a different kind of thing (ambient, the table just hasn't refreshed) and keeps
 * toasting through {@link notifyErrorMessages} above, unless no rows are left to show: then the
 * list says so with a Retry ({@link loadFailed}) — see docs/understand/request-flow-strategies.md.
 */
const {
    message: rowActionError,
    report: reportRowActionError,
    clear: clearRowActionError
} = useBlockingError();

/**
 * The row-write pipelines, straight and confirmed, failing into {@link rowActionError}.
 */
const { run, runConfirmed } = useRowActions({
    report: reportRowActionError,
    clear: clearRowActionError
});

/**
 * Deletes a product after an explicit confirmation.
 *
 * @param productId - Identifier of the product to delete.
 * @param title - The row's own display name, named in the confirmation.
 * @returns A promise settling once the viewer has answered and, if they accepted, the
 *  delete has finished; a failure blocks the list in place ({@link rowActionError}).
 */
const handleDelete = (productId: string, title: string) =>
    runConfirmed({
        confirm: t('products-list-page.confirm-delete', { name: title }),
        action: () => deleteProduct(productId),
        success: t('products-list-page.success-delete')
    });

/**
 * Undoes a soft delete. No confirmation: nothing is lost by it, and a mistaken restore is one
 * delete away. The list is reloaded afterwards, since the active filter may no longer match.
 *
 * @param productId - Identifier of the product to restore.
 * @returns A promise settling once the restore and the reload have finished; a failure blocks the
 *  list in place ({@link rowActionError}).
 */
const handleRestore = (productId: string) =>
    run({
        action: () => restoreProduct(productId),
        success: t('products-list-page.success-restore'),
        afterwards: () => search(true)
    });

/**
 * Permanently deletes a product after an explicit confirmation. Unlike {@link handleDelete}, this
 * bypasses the soft-delete and cannot be undone.
 *
 * @param productId - Identifier of the product to hard-delete.
 * @param title - The row's own display name, named in the confirmation.
 * @returns A promise settling once the viewer has answered and, if they accepted, the
 *  hard-delete has finished; a failure blocks the list in place ({@link rowActionError}).
 */
const handleHardDelete = (productId: string, title: string) =>
    runConfirmed({
        confirm: t('products-list-page.confirm-hard-delete', { name: title }),
        action: () => hardDeleteProduct(productId),
        success: t('products-list-page.success-hard-delete')
    });
</script>

<template>
    <div id="products-list-page">
        <v-card class="mb-6 p-5">
            <form novalidate @submit.prevent="handleSearch">
                <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    <v-text-field
                        v-model="filters.text"
                        :label="t('products-list-page.filter-text')"
                        data-test="filter-text"
                        maxlength="200"
                        hide-details
                    />
                    <v-text-field
                        v-if="isStaff"
                        v-model="filters.id"
                        :label="t('products-list-page.filter-id')"
                        data-test="filter-id"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.priceMin"
                        data-test="filter-min-price"
                        :label="t('products-list-page.filter-min-price')"
                        inputmode="decimal"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.priceMax"
                        data-test="filter-max-price"
                        :label="t('products-list-page.filter-max-price')"
                        inputmode="decimal"
                        hide-details
                    />
                    <v-select
                        v-if="session.can('delete', 'Product')"
                        v-model="activeChoice"
                        :label="t('products-list-page.filter-active')"
                        :items="activeOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-active"
                        hide-details
                    />
                    <v-select
                        v-if="session.can('delete', 'Product')"
                        v-model="purchasableChoice"
                        :label="t('products-list-page.filter-purchasable')"
                        :items="purchasableOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-purchasable"
                        hide-details
                    />
                    <v-select
                        v-if="session.can('delete', 'Product')"
                        v-model="deletedChoice"
                        :label="t('generic.filter-deleted')"
                        :items="deletedOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-deleted"
                        hide-details
                    />
                    <SortSelect
                        v-if="!isStaff"
                        v-model="sortChoice"
                        :label="t('products-list-page.sort-label')"
                        :default-label="t('products-list-page.sort-newest')"
                        :options="sortOptions"
                    />
                    <PageSizeSelect v-model="pageSize" />
                </div>
                <ListSearchActions @reset="handleReset">
                    <v-spacer />
                    <v-btn
                        v-if="session.can('create', 'Product')"
                        color="secondary"
                        data-test="create-product"
                        :to="routerLinkI18n({ name: 'ProductCreate' })"
                    >
                        <PackagePlus :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('products-list-page.button-create-product') }}
                    </v-btn>
                </ListSearchActions>
            </form>
        </v-card>

        <!--
            Below the filters, not above: the facets arrive after first paint, and chips above the
            form would push the whole form down when they land. A group shows its first chips and
            a "Show all" button; the skeleton holds about that room while the read is in flight.
        -->
        <v-skeleton-loader
            v-if="!facetsSettled"
            type="chip, chip, chip"
            class="mb-6 h-64 sm:h-20"
            aria-hidden="true"
            data-test="facet-chips-skeleton"
        />
        <div
            v-else-if="facetGroups.length > 0"
            class="mb-6 flex flex-col gap-3"
            data-test="facet-chips"
        >
            <div
                v-for="group in facetGroups"
                :key="group.key"
                role="group"
                :aria-labelledby="`facet-label-${group.key}`"
                class="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-3"
            >
                <span
                    :id="`facet-label-${group.key}`"
                    class="text-sm opacity-muted sm:w-24 sm:shrink-0"
                >
                    {{ group.label }}
                </span>
                <div :id="`facet-list-${group.key}`" class="flex flex-wrap items-center gap-2">
                    <!--
                        A chip with `@click` is already a keyboard stop in Vuetify (tabindex, Enter
                        and Space); what it lacks is a role and a stated state, so the selected chip
                        is announced as pressed, and ticked rather than only coloured.

                        A phone folds a group to three chips, not six: its chips are finger-sized,
                        and six of them push the results a screen down. Only a group with a
                        "Show all" button folds, or its chips could not be brought back.
                    -->
                    <v-chip
                        v-for="(facet, index) in group.shown"
                        :key="facet.name"
                        :size="facetChipSize"
                        role="button"
                        :class="{
                            'max-sm:hidden':
                                group.total > FACET_PREVIEW &&
                                !expandedFacets[group.key] &&
                                index >= PHONE_FACET_PREVIEW &&
                                group.selected !== facet.name
                        }"
                        :data-test="group.chipHook"
                        :aria-pressed="group.selected === facet.name ? 'true' : 'false'"
                        :color="group.selected === facet.name ? 'primary' : undefined"
                        @click="group.toggle(facet.name)"
                    >
                        <Check
                            v-if="group.selected === facet.name"
                            :size="14"
                            class="mr-1"
                            aria-hidden="true"
                        />
                        {{ facet.name }} <span class="ml-1 opacity-muted">({{ facet.count }})</span>
                    </v-chip>
                    <v-btn
                        v-if="group.total > FACET_PREVIEW"
                        variant="text"
                        :size="rowActionSize"
                        :aria-expanded="expandedFacets[group.key] ? 'true' : 'false'"
                        :aria-controls="`facet-list-${group.key}`"
                        :data-test="`facet-show-all-${group.key}`"
                        @click="expandedFacets[group.key] = !expandedFacets[group.key]"
                    >
                        {{
                            expandedFacets[group.key]
                                ? t('products-list-page.button-facets-fewer')
                                : t(
                                      'products-list-page.button-facets-all',
                                      { count: group.total },
                                      group.total
                                  )
                        }}
                    </v-btn>
                </div>
            </div>
        </div>

        <InlineErrorAlert
            :message="rowActionError"
            class="mb-4"
            data-test="products-list-row-action-error"
        />

        <template v-if="!isStaff">
            <ListEmptyState
                v-if="loadFailed"
                :title="t('products-list-page.load-failed')"
                :icon="TriangleAlert"
                data-test="products-load-failed"
            >
                <template #actions>
                    <v-btn variant="tonal" data-test="products-load-retry" @click="search(true)">
                        {{ t('generic.retry') }}
                    </v-btn>
                </template>
            </ListEmptyState>
            <ListEmptyState
                v-else-if="!loading && pageItemList.length === 0"
                :title="t('products-list-page.empty-products')"
                :icon="SearchX"
                data-test="products-empty"
            >
                <template #actions>
                    <v-btn variant="tonal" data-test="products-empty-reset" @click="handleReset">
                        {{ t('generic.reset') }}
                    </v-btn>
                </template>
            </ListEmptyState>
            <section
                v-else
                :aria-label="t('products-list-page.grid-caption')"
                :aria-busy="loading ? 'true' : undefined"
                class="relative"
                data-test="products-grid"
            >
                <TableLoadingBar v-if="loading" />
                <component
                    :is="watcher"
                    v-for="(watcher, index) in availabilityWatchers"
                    :key="index"
                    :product-ids="pageProductIds"
                    :stale-time="30 * 1000"
                />
                <ul
                    class="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                >
                    <!-- First read in flight: reserve the cards' room, so nothing below drops (CLS). -->
                    <template v-if="loading && pageItemList.length === 0">
                        <li v-for="n in 4" :key="'skeleton-' + n">
                            <v-skeleton-loader
                                type="image, article"
                                class="min-h-80"
                                aria-hidden="true"
                                data-test="product-card-skeleton"
                            />
                        </li>
                    </template>
                    <li v-for="product in pageItemList" :key="product.id">
                        <ProductCard :product="product" />
                    </li>
                </ul>
            </section>
        </template>

        <DataTable
            v-else
            v-model="selectedProductId"
            v-model:sort-by="sortBy"
            :server-sort-keys="sortableKeys"
            :headers="tableHeaders"
            :items="pageItemList"
            :caption="t('products-list-page.table-caption')"
            :loading="loading"
            :loading-text="t('generic.loading-state')"
            :no-data-text="searchError ? t('products-list-page.load-failed') : undefined"
        >
            <template #[`item.image`]="{ item }">
                <LazyImage
                    :src="item.imageUrl"
                    :thumbnail-src="item.thumbnailUrl"
                    :alt="t('products-list-page.image-alt', { name: item.title })"
                    :width="56"
                    :height="56"
                />
            </template>

            <template #[`item.price`]="{ item }">
                {{ formatCurrency(item.price, item.currency) }}
            </template>

            <template #[`item.purchasable`]="{ item }">
                <v-chip
                    size="small"
                    variant="tonal"
                    :color="item.purchasable === false ? 'warning' : 'success'"
                >
                    {{
                        item.purchasable === false
                            ? t('products-list-page.filter-purchasable-no')
                            : t('products-list-page.filter-purchasable-yes')
                    }}
                </v-chip>
            </template>

            <template #[`item.active`]="{ item }">
                <v-chip size="small" variant="tonal" :color="item.active ? 'success' : 'error'">
                    {{ item.active ? t('generic.enabled') : t('generic.disabled') }}
                </v-chip>
                <RowDeletedChip v-if="item.deletedAt" />
            </template>

            <template #[`item.createdAt`]="{ item }">
                {{ formatDate(item.createdAt) }}
            </template>

            <template #[`item.actions`]="{ item }">
                <div class="flex flex-wrap gap-1">
                    <v-btn
                        :size="rowActionSize"
                        variant="tonal"
                        data-test="row-view"
                        :aria-label="
                            t('products-list-page.button-view-named', { name: item.title })
                        "
                        :to="routerLinkI18n({ name: 'ProductTarget', params: { id: item.id } })"
                    >
                        {{ t('products-list-page.button-view') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.update"
                        :size="rowActionSize"
                        variant="tonal"
                        color="secondary"
                        data-test="row-edit"
                        :aria-label="
                            t('products-list-page.button-edit-named', { name: item.title })
                        "
                        :to="routerLinkI18n({ name: 'ProductEdit', params: { id: item.id } })"
                    >
                        {{ t('products-list-page.button-edit') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.restore"
                        :size="rowActionSize"
                        variant="tonal"
                        color="success"
                        data-test="row-restore"
                        :aria-label="
                            t('products-list-page.button-restore-named', { name: item.title })
                        "
                        :disabled="loading"
                        @click.stop="handleRestore(item.id)"
                    >
                        {{ t('products-list-page.button-restore') }}
                    </v-btn>
                    <v-btn
                        v-else-if="item.actions.delete"
                        :size="rowActionSize"
                        variant="tonal"
                        color="error"
                        data-test="row-delete"
                        :aria-label="
                            t('products-list-page.button-delete-named', { name: item.title })
                        "
                        :disabled="loading"
                        @click.stop="handleDelete(item.id, item.title)"
                    >
                        {{ t('products-list-page.button-delete') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.hardDelete"
                        :size="rowActionSize"
                        variant="tonal"
                        color="error"
                        data-test="row-hard-delete"
                        :aria-label="
                            t('products-list-page.button-hard-delete-named', { name: item.title })
                        "
                        :disabled="loading"
                        @click.stop="handleHardDelete(item.id, item.title)"
                    >
                        {{ t('products-list-page.button-hard-delete') }}
                    </v-btn>
                </div>
            </template>
        </DataTable>

        <ListPagination v-model="pageCurrent" :length="pageTotal" />
    </div>
</template>
