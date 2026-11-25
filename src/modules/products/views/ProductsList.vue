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
import { PackagePlus } from 'lucide-vue-next';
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
 * Reports the search to the analytics relay; a no-op until the visitor has agreed.
 */
const { trackBrowsing } = useAnalyticsConsentStore();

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
 * Search trigger bound to the store's current filters.
 */
const { search } = watchSearchProducts({
    onError: (error) => notifyErrorMessages(addMessage, error)
});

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
 * came back) to the analytics relay. Sort changes and paging go through {@link applySearch} alone,
 * since they refine a search rather than make one. Sent only after the visitor consented.
 */
const handleSearch = () =>
    Promise.resolve(applySearch()).then(() =>
        trackBrowsing({
            event: 'products_searched',
            text: filters.value.text || undefined,
            resultCount: pageItemList.value.length,
            page: pageCurrent.value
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
 * Whether the facets read has settled, either way: until then their block shows a skeleton of
 * the same reserved height, so the results below do not move when the chips land.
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
 * toasting through {@link notifyErrorMessages} above — see docs/understand/request-flow.md.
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
            form would push the whole form down when they land. The block is capped (a scroll box
            of at most 10rem, a skeleton of that height while loading), so the results below
            do not move far either.
        -->
        <v-skeleton-loader
            v-if="!facetsSettled"
            type="chip, chip, chip"
            class="mb-6 h-40"
            aria-hidden="true"
            data-test="facet-chips-skeleton"
        />
        <div
            v-else-if="facets && (facets.categories.length > 0 || facets.tags.length > 0)"
            class="mb-6 max-h-40 overflow-y-auto"
            data-test="facet-chips"
        >
            <div v-if="facets.categories.length > 0" class="flex flex-wrap items-center gap-2">
                <span class="text-sm opacity-muted">{{
                    t('products-list-page.label-categories')
                }}</span>
                <!--
                    A chip with `@click` is already a keyboard stop in Vuetify (tabindex, Enter and
                    Space); what it lacks is a role and a stated state, so the selected chip is
                    announced as pressed rather than only coloured.
                -->
                <v-chip
                    v-for="facet in facets.categories"
                    :key="'category-' + facet.name"
                    :size="facetChipSize"
                    role="button"
                    data-test="category-chip"
                    :aria-pressed="filters.category === facet.name ? 'true' : 'false'"
                    :color="filters.category === facet.name ? 'primary' : undefined"
                    @click="handleCategoryChip(facet.name)"
                >
                    {{ facet.name }} ({{ facet.count }})
                </v-chip>
            </div>
            <div v-if="facets.tags.length > 0" class="mt-2 flex flex-wrap items-center gap-2">
                <span class="text-sm opacity-muted">{{ t('products-list-page.label-tags') }}</span>
                <v-chip
                    v-for="facet in facets.tags"
                    :key="'tag-' + facet.name"
                    :size="facetChipSize"
                    role="button"
                    data-test="tag-chip"
                    :aria-pressed="filters.tag === facet.name ? 'true' : 'false'"
                    :color="filters.tag === facet.name ? 'primary' : undefined"
                    @click="handleTagChip(facet.name)"
                >
                    {{ facet.name }} ({{ facet.count }})
                </v-chip>
            </div>
        </div>

        <InlineErrorAlert
            :message="rowActionError"
            class="mb-4"
            data-test="products-list-row-action-error"
        />

        <template v-if="!isStaff">
            <v-empty-state
                v-if="!loading && pageItemList.length === 0"
                :title="t('products-list-page.empty-products')"
                data-test="products-empty"
            />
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
                <ul class="grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
            :loading-text="t('generic.loading')"
        >
            <template v-slot:[`item.image`]="{ item }">
                <LazyImage
                    :src="item.imageUrl"
                    :thumbnail-src="item.thumbnailUrl"
                    :alt="t('products-list-page.image-alt', { name: item.title })"
                    :width="56"
                    :height="56"
                />
            </template>

            <template v-slot:[`item.price`]="{ item }">
                {{ formatCurrency(item.price, item.currency) }}
            </template>

            <template v-slot:[`item.purchasable`]="{ item }">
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

            <template v-slot:[`item.active`]="{ item }">
                <v-chip size="small" variant="tonal" :color="item.active ? 'success' : 'error'">
                    {{ item.active ? t('generic.enabled') : t('generic.disabled') }}
                </v-chip>
                <RowDeletedChip v-if="item.deletedAt" />
            </template>

            <template v-slot:[`item.createdAt`]="{ item }">
                {{ formatDate(item.createdAt) }}
            </template>

            <template v-slot:[`item.actions`]="{ item }">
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
