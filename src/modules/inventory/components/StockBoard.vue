<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'StockBoard'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Stock board tab: current shelf counts, one row per product, filterable to low-availability
 * only. Reads through `useInventoryStore` directly; the row's history button just emits — the
 * parent view owns jumping the ledger below to that product.
 */
import { computed, onMounted, ref, watch } from 'vue';
import { Settings2, TriangleAlert } from 'lucide-vue-next';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import ListEmptyState from '@/ui/molecules/ListEmptyState.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import DataTable from '@/ui/organisms/DataTable.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useInventoryStore } from '../store.ts';
import BackorderLimitDialog from './BackorderLimitDialog.vue';
import type { InventoryLevel } from '@types';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { useAmbientError } from '@/infrastructure/utils/use-ambient-error.ts';

/**
 * The shelf counts, one row per product: what is on hand right now, three numbers each. The
 * "history" button on a row jumps the ledger below to that product's story.
 */
const { t } = useI18n();

/**
 * Owns the levels read this board renders.
 */
const inventoryStore = useInventoryStore();

/**
 * The current page of levels, their total count across pages, and the shared loading flag.
 */
const { levels, levelsTotal, loading } = storeToRefs(inventoryStore);

/**
 * The session, asked whether the preorder limit is this account's to set: it is an edit of the level
 * (`update:StockLevel`), so the manager, who only reads stock, sees the numbers without the button.
 */
const session = useSessionStore();

/**
 * The row whose preorder limit is being edited, and whether its dialog is open.
 */
const limitRow = ref<InventoryLevel>();

/**
 * Whether the backorder-limit dialog is open.
 */
const limitOpen = ref(false);

/**
 * Opens the limit dialog on a row.
 *
 * @param level - The row the button sat on.
 */
const editLimit = (level: InventoryLevel) => {
    limitRow.value = level;
    limitOpen.value = true;
};

/**
 * Emitted when a row's history button is pressed, naming the product the ledger below should
 * jump to.
 */
const emit = defineEmits<{
    /**
     * A row's history button was pressed; the ledger below should jump to this product.
     */
    history: [productId: string];
}>();

/**
 * Small on purpose — this is an admin table to read, not a feed to scroll.
 */
const PAGE_SIZE = 10;

/**
 * Row-action button size: `small` on desktop, Vuetify's bigger default below `sm`, where a tap
 * replaces a click and `small` misses the WCAG touch-target recommendation.
 */
const rowActionSize = useTouchFriendlySize();

/**
 * Columns of the stock board.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const levelHeaders = computed<CoreDataTableHeader<InventoryLevel>[]>(() => [
    { title: t('inventory-page.column-product'), key: 'title' },
    { title: t('inventory-page.column-on-hand'), key: 'onHand' },
    { title: t('inventory-page.column-reserved'), key: 'reserved' },
    { title: t('inventory-page.column-available'), key: 'available' },
    { title: t('inventory-page.column-backorder-limit'), key: 'backorderLimit' },
    { title: t('inventory-page.column-backordered'), key: 'backordered' },
    // Reads no field: the cell is a button, and the column has no heading.
    { title: '', key: 'history', synthetic: true }
]);

/**
 * Which board page is showing.
 */
const levelsPage = ref(1);

/**
 * The board's one filter: `lowOnly` narrows it to products at or under the server's
 * low-availability threshold.
 */
const filters = ref<{ lowOnly?: boolean }>({});

/**
 * The switch's model: an absent filter reads as off.
 */
const lowOnly = computed({
    get: () => filters.value.lowOnly === true,
    set: (value: boolean) => {
        filters.value = value ? { lowOnly: true } : {};
    }
});

/**
 * Keeps the page and the switch in the URL under `levels-*`, so the ledger below keeps its own
 * keys (`movements-*`) on the same screen.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: levelsPage,
    params: { lowOnly: 'boolean' },
    prefix: 'levels'
});

/**
 * How many pages the current filter spans.
 */
const levelsPageTotal = computed(() => Math.ceil(levelsTotal.value / PAGE_SIZE));

/**
 * Toasts a background read's failure; these reads have no form to host an inline error.
 */
const onAmbientError = useAmbientError();

/**
 * Whether the last read failed: with no rows to show the board says so, not nothing.
 */
const loadFailed = ref(false);

/**
 * Loads the board page matching the current filters.
 */
const loadLevels = () =>
    inventoryStore.fetchLevels({
        page: levelsPage.value,
        pageSize: PAGE_SIZE,
        lowOnly: lowOnly.value || undefined
    });

/**
 * Reads the board page, toasting a failure and recording it in {@link loadFailed}.
 */
const loadBoard = () => {
    loadFailed.value = false;
    return loadLevels().catch((error: unknown) => {
        loadFailed.value = true;
        onAmbientError(error);
    });
};

watch(lowOnly, syncUrl);

watch([levelsPage, lowOnly], loadBoard);

onMounted(loadBoard);
</script>

<template>
    <div class="mb-2 flex flex-wrap items-center gap-3">
        <h2 class="text-base font-semibold">{{ t('inventory-page.board-title') }}</h2>
        <v-switch
            v-model="lowOnly"
            :label="t('inventory-page.label-low-only')"
            color="warning"
            hide-details
            density="compact"
            data-test="levels-low-only"
        />
        <v-spacer />
        <span class="text-sm opacity-muted" role="status" data-test="levels-total">
            {{ t('inventory-page.total-items', { total: levelsTotal }) }}
        </span>
    </div>

    <ListEmptyState
        v-if="loadFailed && !loading && levels.length === 0"
        :title="t('generic.load-failed')"
        :icon="TriangleAlert"
        data-test="levels-load-failed"
    >
        <template #actions>
            <v-btn variant="tonal" data-test="levels-load-retry" @click="loadBoard">
                {{ t('generic.retry') }}
            </v-btn>
        </template>
    </ListEmptyState>

    <DataTable
        v-else-if="levels.length > 0"
        class="mb-2"
        :headers="levelHeaders"
        :items="levels"
        :caption="t('inventory-page.board-title')"
        :loading="loading"
        :loading-text="t('generic.loading-state')"
        :no-data-text="t('generic.no-data')"
        item-value="productId"
        row-test="level-row"
    >
        <template #[`item.available`]="{ item }">
            <span class="font-medium">{{ item.available }}</span>
        </template>

        <template #[`item.backorderLimit`]="{ item }">
            <span class="inline-flex items-center gap-1">
                {{ item.backorderLimit ?? t('inventory-page.unlimited') }}
                <v-btn
                    v-if="session.can('update', 'StockLevel')"
                    :size="rowActionSize"
                    variant="text"
                    icon
                    data-test="level-backorder-limit"
                    :aria-label="
                        t('inventory-page.button-backorder-limit-named', { name: item.title })
                    "
                    @click="editLimit(item)"
                >
                    <Settings2 :size="16" aria-hidden="true" />
                </v-btn>
            </span>
        </template>

        <template #[`item.history`]="{ item }">
            <v-btn
                :size="rowActionSize"
                variant="text"
                data-test="level-history"
                :aria-label="t('inventory-page.button-history-named', { name: item.title })"
                @click="emit('history', item.productId)"
            >
                {{ t('inventory-page.button-history') }}
            </v-btn>
        </template>
    </DataTable>
    <BackorderLimitDialog v-if="limitRow" v-model="limitOpen" :level="limitRow" />
    <ListPagination
        v-model="levelsPage"
        :length="levelsPageTotal"
        :aria-label="t('inventory-page.pagination-board')"
        test-id="board-pagination"
        class="mb-6"
    />
</template>
