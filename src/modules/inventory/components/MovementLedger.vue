<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'MovementLedger'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Movement ledger tab: every stock transition newest-first, filterable by product and reason,
 * plus the sweep action that expires stale reservation holds. Reads/writes go through
 * `useInventoryStore` directly — filters live as local refs, re-fetched on change via `watch`.
 */
import ListEmptyState from '@/ui/molecules/ListEmptyState.vue';
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { BookOpen, Timer, TriangleAlert } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import DataTable from '@/ui/organisms/DataTable.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import { useOrderLink } from '@/kernel/order-link.ts';
import { useInventoryStore } from '../store.ts';
import { useProductLines } from '@/modules/products';
import { useProductPicker, useProductPickerPin } from '../composables/use-product-picker.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { EMPTY_VALUE, formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useAnyFilterChoice } from '@/ui/composables/use-any-filter-choice.ts';
import { StockMovementReason } from '../enums.ts';
import type { StockMovement, StockMovementReason as TStockMovementReason } from '@types';
import { useDialogStore } from '@/ui/dialog.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { useAmbientError } from '@/infrastructure/utils/use-ambient-error.ts';

/**
 * Every movement newest first, with its why. The sweep is here too: releasing stale holds is a
 * write into this same ledger, so the button that drives it lives beside what it explains.
 */
const { t } = useI18n();

/**
 * A movement's order page, when its reference is an order and this build ships the page.
 */
const orderTargetTo = useOrderLink();

/**
 * The session, asked whether the sweep is this account's to press: `sweep:StockLevel` is the
 * admin's alone, so the warehouse and the manager read the ledger without the button.
 */
const session = useSessionStore();

/**
 * Toast dispatcher for the sweep action's outcome.
 */
const { addMessage } = useNotificationsStore();

/**
 * Owns the movements read and the sweep write this tab renders/drives.
 */
const inventoryStore = useInventoryStore();

/**
 * Asked before the sweep. Held from setup, not looked up at click time, so the question goes to the
 * store this component was mounted with whichever pinia is active by then.
 */
const dialogStore = useDialogStore();

/**
 * The current page of movements, their total count across pages, and the shared loading flag.
 */
const { movements, movementsTotal, loading } = storeToRefs(inventoryStore);

/**
 * Source of product titles for the ledger's product COLUMN — the filter above uses its own
 * search-backed picker instead (see `productSearchOptions` below). `loadProducts` is the cart's
 * batched `POST /products/search` read; `productOf` reads the shared products dictionary.
 */
const { loadProducts, productOf } = useProductLines();

/**
 * Small on purpose — this is an admin table to read, not a feed to scroll.
 */
const PAGE_SIZE = 10;

/**
 * Columns of the movement ledger.
 *
 * `product` reads no field on the row — a movement carries a `productId`, and the title is looked
 * up against the catalogue this page already loaded.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const movementHeaders = computed<CoreDataTableHeader<StockMovement>[]>(() => [
    { title: t('inventory-page.column-when'), key: 'createdAt' },
    { title: t('inventory-page.column-product'), key: 'product', synthetic: true },
    { title: t('inventory-page.column-on-hand'), key: 'onHandDelta' },
    { title: t('inventory-page.column-reserved'), key: 'reservedDelta' },
    { title: t('inventory-page.column-backordered'), key: 'backorderedDelta' },
    { title: t('inventory-page.column-reason'), key: 'reason' },
    { title: t('inventory-page.column-reference'), key: 'reference' },
    { title: t('inventory-page.column-note'), key: 'note' }
]);

/**
 * Which ledger page is showing.
 */
const movementsPage = ref(1);

/**
 * The ledger's filters: one product and/or one kind of transition; a missing key shows everything.
 */
const filters = ref<{ productId?: string; reason?: TStockMovementReason }>({});

/**
 * Narrows the ledger to one product; `undefined` shows every product.
 */
const movementsProductId = computed({
    get: () => filters.value.productId,
    set: (productId: string | undefined) => {
        filters.value = { ...filters.value, productId };
    }
});

/**
 * Narrows the ledger to one kind of transition; `undefined` shows every reason.
 */
const movementsReason = computed({
    get: () => filters.value.reason,
    set: (reason: TStockMovementReason | undefined) => {
        filters.value = { ...filters.value, reason };
    }
});

/**
 * Keeps the filters and page in the URL under `movements-*`, so the stock board above keeps its
 * own keys (`levels-*`) on the same screen.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: movementsPage,
    params: { productId: 'string', reason: Object.values(StockMovementReason) },
    prefix: 'movements'
});

/**
 * The product filter's search box and options — `POST /products/search`, not the products store's
 * unpaged `listProducts()`, which only ever holds the first page.
 */
const { query: productQuery, options: productSearchOptions, pin: pinProduct } = useProductPicker();

/**
 * `focusProduct` (below) sets `movementsProductId` to an id `StockBoard` named, which the current
 * search page has no reason to already contain — this is what keeps it displayable regardless.
 */
useProductPickerPin(() => movementsProductId.value, pinProduct);

/**
 * The product filter, with an "everything" row on top. Its value is `null`, not `undefined`
 * — Vuetify reads an `undefined` item value as "use the title", which would post the
 * translated label instead of no filter at all.
 */
const productFilterOptions = computed(() => [
    { value: null, title: t('inventory-page.filter-product-all') },
    ...productSearchOptions.value
]);

/**
 * The product select's model: `null` (the "everything" row) on screen, `undefined` in
 * {@link movementsProductId}.
 */
const productFilterChoice = useAnyFilterChoice(
    () => movementsProductId.value,
    (value) => {
        movementsProductId.value = value;
    }
);

/**
 * One row per transition, each labelled with what it does to the counters. Its "everything" row's
 * value is `null`, not `undefined` — same reason as {@link productFilterOptions}.
 */
const reasonFilterOptions = computed(() => [
    { value: null, title: t('inventory-page.filter-reason-all') },
    ...Object.values(StockMovementReason).map((reason) => ({
        value: reason,
        title: t(`inventory-page.reason-${reason}`)
    }))
]);

/**
 * The reason select's model: `null` (the "everything" row) on screen, `undefined` in
 * {@link movementsReason}.
 */
const reasonFilterChoice = useAnyFilterChoice(
    () => movementsReason.value,
    (value) => {
        movementsReason.value = value;
    }
);

/**
 * How many pages the current filters span.
 */
const movementsPageTotal = computed(() => Math.ceil(movementsTotal.value / PAGE_SIZE));

/**
 * `+3` / `-3` / `0` — the sign is the information, so it is never dropped.
 */
const signed = (delta: number) => (delta > 0 ? `+${delta}` : String(delta));

/**
 * The delta cell's classes: neutral for a counter this transition left alone, red for units lost,
 * green for units gained. A top-level `*_CLASSES` const, so the Tailwind lint reads the strings.
 */
const DELTA_CLASSES = {
    unchanged: 'opacity-50',
    lost: 'text-error',
    gained: 'text-success'
} as const;

/**
 * Picks the delta cell's class from the sign of the change.
 *
 * @param delta - Signed change a transition made to one counter.
 */
const deltaClass = (delta: number) => {
    if (delta === 0) return DELTA_CLASSES.unchanged;
    return delta < 0 ? DELTA_CLASSES.lost : DELTA_CLASSES.gained;
};

/**
 * Title lookup for the ledger — it stores ids, the page can still say names. A product the search
 * will not return (deleted, inactive) keeps showing its id, which is still what the history is about.
 */
const productTitle = (productId: string) => productOf(productId)?.title ?? productId;

/**
 * Fetches the titles a ledger page names that the dictionary does not hold yet, in one batched
 * read. Only the missing ids go: `loadProducts` is forced, so passing known ones would refetch them.
 *
 * @param rows - The movements now on screen.
 * @returns A promise settling once the titles are in (or the read failed).
 */
const loadMissingTitles = (rows: StockMovement[]) => {
    const missing = [...new Set(rows.map(({ productId }) => productId))].filter(
        (productId) => !productOf(productId)
    );
    if (missing.length === 0) return Promise.resolve();
    // A failed title read only leaves ids showing; the ledger's own read has its own failure path.
    return loadProducts(missing).then(
        () => undefined,
        () => undefined
    );
};

/**
 * Vue `watch(source, callback, { immediate })`: `immediate` also loads the titles of rows
 * already present when the component mounts.
 */
// eslint-disable-next-line @typescript-eslint/no-floating-promises -- loadMissingTitles drops a failed title read
watch(movements, (rows) => void loadMissingTitles(rows), { immediate: true });

/**
 * Toasts a background read's failure; these reads have no form to host an inline error.
 */
const onAmbientError = useAmbientError();

/**
 * Whether the last read failed: with no rows to show the ledger says so, not "no movements yet".
 */
const loadFailed = ref(false);

/**
 * Loads the ledger page matching the current filters.
 */
const loadMovements = () =>
    inventoryStore.fetchMovements({
        page: movementsPage.value,
        pageSize: PAGE_SIZE,
        productId: movementsProductId.value,
        reason: movementsReason.value
    });

/**
 * Reads the ledger page, toasting a failure and recording it in {@link loadFailed}.
 */
const loadLedger = () => {
    loadFailed.value = false;
    return loadMovements().catch((error: unknown) => {
        loadFailed.value = true;
        onAmbientError(error);
    });
};

watch([movementsPage, movementsProductId, movementsReason], loadLedger);

watch([movementsProductId, movementsReason], syncUrl);

/**
 * The stock board's history button jumps here: this product's story, from the first page.
 *
 * @param productId - The product the board's row named.
 */
const focusProduct = (productId: string) => {
    movementsProductId.value = productId;
    movementsPage.value = 1;
};

defineExpose({ focusProduct });

/**
 * The sweep's own blocked state — the confirm dialog that gates it has already closed by the time
 * the request answers, and this table's own read keeps working regardless, so the failure renders
 * as one alert above it rather than a toast — the same reasoning `ProductsList.vue`'s row actions
 * use for a write behind a confirm.
 */
const {
    message: sweepError,
    report: reportSweepError,
    clear: clearSweepError
} = useBlockingError();

/**
 * Expires every stale hold. Idempotent server-side, so the confirm is about intent, not danger —
 * the orders behind the released holds get canceled, and that is worth a deliberate click.
 */
const handleSweep = singleFlight(() =>
    dialogStore
        .confirm({ message: t('inventory-page.confirm-sweep'), color: 'warning' })
        .then((accepted) => {
            if (!accepted) return;
            clearSweepError();
            return inventoryStore
                .sweep()
                .then((expired) =>
                    addMessage(t('inventory-page.success-sweep', { expired: expired ?? 0 }))
                )
                .catch((error: unknown) => reportSweepError(error));
        })
);

onMounted(loadLedger);
</script>

<template>
    <div class="mb-2 flex flex-wrap items-center gap-3">
        <h2 class="text-base font-semibold">{{ t('inventory-page.ledger-title') }}</h2>
        <!--
            Vuetify v-autocomplete: `search` is the typed text (bound to the picker's own query,
            which drives the server search), `no-filter` turns off Vuetify's own client-side
            filtering of `:items` since the server already filtered them.
            https://vuetifyjs.com/en/api/v-autocomplete/
        -->
        <v-autocomplete
            v-model="productFilterChoice"
            v-model:search="productQuery"
            :items="productFilterOptions"
            item-title="title"
            item-value="value"
            no-filter
            clearable
            :label="t('inventory-page.label-product')"
            class="max-w-64"
            hide-details
            density="compact"
            data-test="movements-filter-product"
        />
        <v-select
            v-model="reasonFilterChoice"
            :items="reasonFilterOptions"
            :label="t('inventory-page.column-reason')"
            class="max-w-52"
            hide-details
            density="compact"
            data-test="movements-filter-reason"
        />
        <v-spacer />
        <!--
            The audit's honest number: how many rows MATCH, not how many are shown. A read
            that returned only the newest rows would misreport history as complete.
        -->
        <span class="text-sm opacity-muted" role="status" data-test="movements-total">
            {{ t('inventory-page.total-items', { total: movementsTotal }) }}
        </span>
        <v-btn
            v-if="session.can('sweep', 'StockLevel')"
            variant="tonal"
            color="warning"
            size="small"
            data-test="sweep-submit"
            :disabled="loading"
            @click="handleSweep"
        >
            <Timer :size="16" class="mr-1" aria-hidden="true" />
            {{ t('inventory-page.button-sweep') }}
        </v-btn>
    </div>

    <InlineErrorAlert :message="sweepError" class="mb-4" data-test="sweep-error" />

    <ListEmptyState
        v-if="loadFailed && !loading && movements.length === 0"
        :title="t('generic.load-failed')"
        :icon="TriangleAlert"
        data-test="movements-load-failed"
    >
        <template #actions>
            <v-btn variant="tonal" data-test="movements-load-retry" @click="loadLedger">
                {{ t('generic.retry') }}
            </v-btn>
        </template>
    </ListEmptyState>
    <ListEmptyState
        v-else-if="!loading && movements.length === 0"
        :title="t('inventory-page.empty')"
        :icon="BookOpen"
    >
    </ListEmptyState>

    <DataTable
        v-else
        :headers="movementHeaders"
        :items="movements"
        :caption="t('inventory-page.ledger-title')"
        :loading="loading"
        :loading-text="t('generic.loading-state')"
        :no-data-text="t('generic.no-data')"
        row-test="movement-row"
    >
        <template #[`item.createdAt`]="{ item }">
            {{ item.createdAt ? formatDateTime(item.createdAt) : EMPTY_VALUE }}
        </template>

        <template #[`item.product`]="{ item }">
            {{ productTitle(item.productId) }}
        </template>

        <template #[`item.onHandDelta`]="{ item }">
            <span :class="deltaClass(item.onHandDelta)">{{ signed(item.onHandDelta) }}</span>
        </template>

        <template #[`item.reservedDelta`]="{ item }">
            <span :class="deltaClass(item.reservedDelta)">
                {{ signed(item.reservedDelta) }}
            </span>
        </template>

        <template #[`item.backorderedDelta`]="{ item }">
            <span :class="deltaClass(item.backorderedDelta)">
                {{ signed(item.backorderedDelta) }}
            </span>
        </template>

        <template #[`item.reason`]="{ item }">
            <v-chip size="small" data-test="movement-reason">
                {{ t(`inventory-page.reason-${item.reason}`) }}
            </v-chip>
        </template>

        <template #[`item.reference`]="{ item }">
            <span class="text-xs opacity-75">
                <!-- A reference is an order id, so it links to the order it explains — when this
                     build actually ships one to link to. -->
                <router-link
                    v-if="orderTargetTo(item.reference)"
                    :to="orderTargetTo(item.reference)!"
                    class="underline"
                >
                    {{ item.reference }}
                </router-link>
                <span v-else>{{ item.reference ?? EMPTY_VALUE }}</span>
            </span>
        </template>

        <template #[`item.note`]="{ item }">
            <span class="text-xs opacity-75">{{ item.note ?? EMPTY_VALUE }}</span>
        </template>
    </DataTable>
    <ListPagination
        v-model="movementsPage"
        :length="movementsPageTotal"
        :aria-label="t('inventory-page.pagination-ledger')"
        test-id="ledger-pagination"
    />
</template>
