<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'OrdersListPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Orders list/search page, in two scopes over the same components and the same endpoint. `mine`
 * is the account page: the viewer's own orders, always, the staff controls absent. `all` is the
 * staff page (`/sales/orders`): every order, with the search boxes, the date ranges and the
 * transfer queue. Wires the store's paginated search to a filter form and a `DataTable`, with
 * per-row view/edit/delete/hard-delete actions gated on the signed-in role. The RF-reference
 * lookup is `payments`' own `OrderReferenceSearch`, mounted here rather than reimplemented.
 */
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useRouter } from 'vue-router';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { Download, TriangleAlert } from 'lucide-vue-next';
import { saveDownload } from '@/infrastructure/http/download.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import ListEmptyState from '@/ui/molecules/ListEmptyState.vue';
import { useOrdersStore } from '../store.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { OrderReferenceSearch } from '@/modules/payments';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import type { ThemeColor } from '@/ui/types.ts';
import { useAnyFilterChoice } from '@/ui/composables/use-any-filter-choice.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { formatCurrency, formatDate } from '@/infrastructure/utils/formatters.ts';
import type { OrderListItem } from '@types';
import { exportRefusalOf } from '../domain';
import {
    DeletedFilter,
    OrderFulfillmentFilter,
    OrderPaymentStatus,
    OrderReturnStatus,
    OrderStatus
} from '../enums.ts';

import { useListSearch } from '@/ui/composables/use-list-search.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useServerSort } from '@/ui/composables/use-server-sort.ts';
import { sortFieldsOf } from '@/infrastructure/utils/sort.ts';
import { OrderSortItem } from '../enums.ts';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import ListSearchActions from '@/ui/molecules/ListSearchActions.vue';
import RowDeletedChip from '@/ui/molecules/RowDeletedChip.vue';
import DataTable from '@/ui/organisms/DataTable.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { useRowActions } from '@/ui/composables/use-row-actions.ts';
import {
    useDeletedFilterChoice,
    useDeletedFilterOptions
} from '@/ui/composables/use-deleted-filter-options.ts';

/**
 * Which orders the page lists.
 */
const props = withDefaults(
    defineProps<{
        /**
         * `mine` pins the list to the signed-in account; `all` is the staff view of every order.
         * The route says which: `OrdersList` is `mine`, `SalesOrders` is `all`.
         */
        scope?: 'mine' | 'all';
    }>(),
    { scope: 'mine' }
);

/**
 * Generic translation and notification accessors.
 */
const { t } = useI18n();

/**
 * Router instance, for the jump `handleReferenceFound` performs.
 */
const router = useRouter();

/**
 * `OrderReferenceSearch`'s own `@found` handler — that component names no route at all,
 * so this page, which owns `OrderEdit` directly, is what turns a found order into a navigation.
 *
 * @param orderId - The id of the order the reference search landed on.
 */
const handleReferenceFound = (orderId: string) =>
    router.push(routerLinkI18n({ name: 'OrderEdit', params: { id: orderId } }));

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Orders store actions and reactive list/pagination state.
 */
const { watchSearchOrders, deleteOrder, hardDeleteOrder, restoreOrder, exportOrdersCsv } =
    useOrdersStore();

/**
 * Options of the staff-only "Deleted" filter.
 */
const deletedOptions = useDeletedFilterOptions();

/**
 * Orders store reactive state — filters, the current page window and the pagination counters.
 */
const {
    filters,
    ordersList,
    pageItemList,
    selectedOrderId,
    pageCurrent,
    pageTotal,
    pageSize,
    loading
} = storeToRefs(useOrdersStore());

/**
 * Whether the signed-in user may see the admin-only row actions.
 */
const session = useSessionStore();

/**
 * Whether this is the staff page: the search-by-id/user/product/email/order-number boxes and the transfer queue
 * mean nothing on the account page, whose list is only the viewer's own. The route guard
 * (`meta.can: ['display', 'Order']`) keeps a customer off the staff page and lets in the warehouse
 * and support, who read every order and edit none.
 */
const isStaff = computed(() => props.scope === 'all');

/**
 * Current route, for the staff page to tell a `userId` the URL asked for from one left behind by
 * the account page.
 */
const route = useRoute();

/**
 * Row-action button size: `small` on desktop, Vuetify's bigger default below `sm`, where a tap
 * replaces a click and `small` misses the WCAG touch-target recommendation.
 */
const rowActionSize = useTouchFriendlySize();

/**
 * Columns of the orders table.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const tableHeaders = computed<CoreDataTableHeader<OrderListItem>[]>(() => [
    // Sorts by the id (creation order, which the number follows); the cell shows the number.
    { title: t('orders-list-page.column-order'), key: 'id' },
    { title: t('orders-list-page.column-status'), key: 'status' },
    // Reads no field of its own: the cell is the payment and return chips, in `item.payment`.
    { title: t('orders-list-page.column-payment'), key: 'payment', synthetic: true },
    { title: t('orders-list-page.column-total'), key: 'totalPrice' },
    { title: t('orders-list-page.column-date'), key: 'createdAt' },
    { title: t('orders-list-page.column-paid'), key: 'paidAt' },
    // Reads no field on the row: the cell is the `item.actions` slot below.
    { title: t('orders-list-page.column-actions'), key: 'actions', synthetic: true }
]);

/**
 * Keeps the filters and page in the URL: a deep link renders filtered, and a reload keeps the view.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: pageCurrent,
    pageSize: pageSize,
    params: {
        id: 'string',
        productId: 'string',
        email: 'string',
        orderNumber: 'string',
        status: Object.values(OrderStatus),
        fulfillmentStatus: Object.values(OrderFulfillmentFilter),
        paymentMethod: 'string',
        paymentStatus: Object.values(OrderPaymentStatus),
        returnStatus: Object.values(OrderReturnStatus),
        createdFrom: 'string',
        createdTo: 'string',
        paidFrom: 'string',
        paidTo: 'string',
        // The account page never carries the owner in its URL: it is pinned, not chosen.
        ...(isStaff.value ? { userId: 'string' as const } : {}),
        deleted: Object.values(DeletedFilter),
        sort: 'string'
    }
});

/**
 * Keeps the owner right for the scope, before the search below first reads the filters.
 *
 * - `mine`: the viewer's own id, always (the API already scopes a customer; this is what keeps a
 *   staff account's "my orders" from listing the whole shop).
 * - `all`: an owner left behind by the account page is dropped, unless the URL asked for one.
 */
const pinOwner = () => {
    if (!isStaff.value) filters.value.userId = session.viewer?.id;
    else if (filters.value.userId === session.viewer?.id && !('userId' in route.query))
        filters.value.userId = undefined;
};

pinOwner();

/**
 * Search function bound to the store's reactive `filters`/pagination, reporting
 * a failed request as a toast, and `error` (null after a success) to tell a failed load from an
 * empty one. `partial`: a row is a list item, merged over a full order already
 * cached and never replacing it, so the detail page still reads the whole order.
 */
const { search, error: searchError } = watchSearchOrders({
    partial: true,
    onError: (error) => notifyErrorMessages(addMessage, error)
});

/**
 * Whether the list has nothing to show because the search failed: with rows on screen a failed
 * later search keeps them (and toasts); with none, "no orders" would be a lie.
 */
const loadFailed = computed(
    () => Boolean(searchError.value) && !loading.value && ordersList.value.length === 0
);

/**
 * Semantic theme color per order status. `satisfies` requires every `OrderStatus` member to
 * appear here, so a status added to the contract fails the type check instead of rendering grey.
 */
const STATUS_COLORS = {
    pending: 'warning',
    paid: 'info',
    processing: 'info',
    shipped: 'secondary',
    delivered: 'success',
    canceled: 'error'
} satisfies Record<OrderStatus, ThemeColor>;

/**
 * Maps an order status onto a semantic theme color.
 *
 * @param status - Order status, possibly unset.
 * @returns The Vuetify color name, defaulting to `secondary`.
 */
const statusColor = (status?: OrderStatus) => (status ? STATUS_COLORS[status] : 'secondary');

/**
 * The status select's options: every `OrderStatus`, plus "any", re-translated on locale change.
 * The "any" row's value is `null`, not `undefined` — Vuetify reads an `undefined` item
 * value as "use the title", which would post the translated label instead of no filter at all.
 */
const statusOptions = computed(() => [
    { value: null, label: t('orders-list-page.filter-status-any') },
    ...Object.values(OrderStatus).map((status) => ({
        value: status,
        label: t(`orders-form.status-${status}`)
    }))
]);

/**
 * The status select's model: `null` (the "any" row) on screen, no `status` filter in
 * {@link filters}.
 */
const statusChoice = useAnyFilterChoice(
    () => filters.value.status,
    (value) => {
        filters.value.status = value;
    }
);

/**
 * The fulfillment select's options: every `OrderFulfillmentFilter`, plus "any" (value `null`, for
 * the same reason as {@link statusOptions}). The aggregate `awaiting_shipment` has its own label key:
 * no row carries it, so it has no chip text. The carried values reuse the chip's.
 */
const fulfillmentOptions = computed(() => [
    { value: null, label: t('orders-list-page.filter-status-any') },
    ...Object.values(OrderFulfillmentFilter).map((value) => ({
        value,
        label:
            value === OrderFulfillmentFilter.awaiting_shipment
                ? t('orders-list-page.fulfillment-filter-awaiting_shipment')
                : t(`order-target-page.fulfillment-status-${value}`)
    }))
]);

/**
 * The fulfillment select's model: `null` (the "any" row) on screen, no `fulfillmentStatus` filter in
 * {@link filters}.
 */
const fulfillmentChoice = useAnyFilterChoice(
    () => filters.value.fulfillmentStatus,
    (value) => {
        filters.value.fulfillmentStatus = value;
    }
);

/**
 * The payment-status select's options: every `OrderPaymentStatus`, plus "any" (value `null`, for
 * the same reason as {@link statusOptions}).
 */
const paymentStatusOptions = computed(() => [
    { value: null, label: t('orders-list-page.filter-status-any') },
    ...Object.values(OrderPaymentStatus).map((status) => ({
        value: status,
        label: t(`order-target-page.payment-status-${status}`)
    }))
]);

/**
 * The payment-status select's model: `null` (the "any" row) on screen, no `paymentStatus` filter in
 * {@link filters}.
 */
const paymentStatusChoice = useAnyFilterChoice(
    () => filters.value.paymentStatus,
    (value) => {
        filters.value.paymentStatus = value;
    }
);

/**
 * The return-status select's options: every `OrderReturnStatus`, plus "any".
 */
const returnStatusOptions = computed(() => [
    { value: null, label: t('orders-list-page.filter-status-any') },
    ...Object.values(OrderReturnStatus).map((status) => ({
        value: status,
        label:
            status === 'none'
                ? t('orders-list-page.return-status-none')
                : t(`order-target-page.return-status-${status}`)
    }))
]);

/**
 * The return-status select's model: `null` (the "any" row) on screen, no `returnStatus` filter in
 * {@link filters}.
 */
const returnStatusChoice = useAnyFilterChoice(
    () => filters.value.returnStatus,
    (value) => {
        filters.value.returnStatus = value;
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
 * The "awaiting transfer" filter: a `pending` order placed with `bank_transfer`, the two fields
 * an operator needs to find money still owed on a checkout choice rather than a card decline.
 * Modelled as one toggle over two filter fields, since neither is useful alone in this view.
 */
const awaitingTransferOnly = computed<boolean>({
    get: () =>
        filters.value.status === 'pending' && filters.value.paymentMethod === 'bank_transfer',
    set: (value) => {
        filters.value.status = value ? 'pending' : undefined;
        filters.value.paymentMethod = value ? 'bank_transfer' : undefined;
    }
});

/**
 * Apply and clear, both restarting from the first page and keeping the URL in step.
 */
const { handleSearch, handleReset } = useListSearch({
    filters,
    page: pageCurrent,
    search,
    onApplied: () => {
        pinOwner();
        syncUrl();
    }
});

/**
 * The columns the API can order by (the contract's `OrderSort` enum) — the table's other headers
 * stay inert rather than reorder one page.
 */
const sortableKeys = sortFieldsOf(OrderSortItem);

/**
 * The header's sort state, kept in `filters.sort` so it travels in the URL and the request.
 */
const { sortBy } = useServerSort({ filters, apply: handleSearch });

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
 * Deletes an order after an explicit confirmation.
 *
 * @param orderId - Identifier of the order to delete.
 * @returns A promise settling once the viewer has answered and, if they accepted, the
 *  delete has finished; a failure blocks the list in place ({@link rowActionError}).
 */
const handleDelete = (orderId: string) =>
    runConfirmed({
        confirm: t('orders-list-page.confirm-delete', { id: orderId }),
        action: () => deleteOrder(orderId),
        success: t('orders-list-page.success-delete')
    });

/**
 * Undoes a soft delete. No confirmation: nothing is lost by it, and a mistaken restore is one
 * delete away. The list is reloaded afterwards, since the active filter may no longer match.
 *
 * @param orderId - Identifier of the order to restore.
 * @returns A promise settling once the restore and the reload have finished; a failure blocks the
 *  list in place ({@link rowActionError}).
 */
const handleRestore = (orderId: string) =>
    run({
        action: () => restoreOrder(orderId),
        success: t('orders-list-page.success-restore'),
        afterwards: () => search(true)
    });

/**
 * Permanently deletes an order after an explicit confirmation. Unlike {@link handleDelete}, this
 * bypasses the soft-delete and cannot be undone.
 *
 * @param orderId - Identifier of the order to hard-delete.
 * @returns A promise settling once the viewer has answered and, if they accepted, the
 *  hard-delete has finished; a failure blocks the list in place ({@link rowActionError}).
 */
const handleHardDelete = (orderId: string) =>
    runConfirmed({
        confirm: t('orders-list-page.confirm-hard-delete', { id: orderId }),
        action: () => hardDeleteOrder(orderId),
        success: t('orders-list-page.success-hard-delete')
    });

/**
 * Whether an export is running. Its own flag, not the store's `loading`: the table stays usable
 * while the file streams in.
 */
const exporting = ref(false);

/**
 * The export's own blocked state, shown beside its button rather than as a toast.
 */
const {
    message: exportError,
    type: exportErrorType,
    report: reportExportError,
    warn: warnExport,
    clear: clearExportError
} = useBlockingError();

/**
 * Shows a failed export: the two expected refusals in the page's own words (a spent budget or too
 * many rows is the visitor's to fix, not a fault), anything else as a real error.
 *
 * @param error - The rejection from the export call.
 */
const showExportFailure = (error: unknown) => {
    const refusal = exportRefusalOf(error);
    if (refusal) warnExport(t(`orders-export.error-${refusal}`));
    else reportExportError(error);
};

/**
 * Downloads the orders the current filters match as a CSV file. A fresh sign-in may be asked for
 * first: the HTTP layer's step-up prompt answers it and replays the request.
 *
 * @returns A promise settling once the file was handed to the browser or the failure is on screen.
 */
const handleExport = () => {
    exporting.value = true;
    clearExportError();
    return exportOrdersCsv(filters.value)
        .then((file) => {
            saveDownload(file);
            addMessage(t('orders-export.done'));
        })
        .catch(showExportFailure)
        .finally(() => {
            exporting.value = false;
        });
};
</script>

<template>
    <div id="orders-list-page">
        <OrderReferenceSearch
            v-if="isStaff && session.can('create', 'Payment')"
            @found="handleReferenceFound"
        />

        <div v-if="isStaff && session.can('create', 'Order')" class="mb-4 flex justify-end">
            <v-btn
                color="primary"
                :to="routerLinkI18n({ name: 'OrderCreate' })"
                data-test="orders-new"
            >
                {{ t('orders-list-page.button-new-order') }}
            </v-btn>
        </div>

        <v-card class="mb-6 p-5">
            <form novalidate @submit.prevent="handleSearch">
                <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    <v-text-field
                        v-if="isStaff"
                        v-model="filters.id"
                        :label="t('orders-list-page.filter-id')"
                        data-test="filter-id"
                        hide-details
                    />
                    <v-text-field
                        v-if="isStaff"
                        v-model="filters.userId"
                        :label="t('orders-list-page.filter-user-id')"
                        data-test="filter-user-id"
                        hide-details
                    />
                    <v-text-field
                        v-if="isStaff"
                        v-model="filters.productId"
                        :label="t('orders-list-page.filter-product-id')"
                        data-test="filter-product-id"
                        hide-details
                    />
                    <v-text-field
                        v-if="isStaff"
                        v-model="filters.email"
                        :label="t('orders-list-page.filter-email')"
                        data-test="filter-email"
                        hide-details
                    />
                    <v-text-field
                        v-if="isStaff"
                        v-model="filters.orderNumber"
                        :label="t('orders-list-page.filter-order-number')"
                        :hint="t('orders-list-page.filter-order-number-hint')"
                        data-test="filter-order-number"
                        hide-details
                    />
                    <v-select
                        v-model="statusChoice"
                        :label="t('orders-list-page.filter-status')"
                        :items="statusOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-status"
                        hide-details
                    />
                    <v-select
                        v-model="fulfillmentChoice"
                        :label="t('orders-list-page.filter-fulfillment-status')"
                        :items="fulfillmentOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-fulfillment-status"
                        hide-details
                    />
                    <v-select
                        v-model="paymentStatusChoice"
                        :label="t('orders-list-page.filter-payment-status')"
                        :items="paymentStatusOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-payment-status"
                        hide-details
                    />
                    <v-select
                        v-model="returnStatusChoice"
                        :label="t('orders-list-page.filter-return-status')"
                        :items="returnStatusOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-return-status"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.createdFrom"
                        type="date"
                        :label="t('orders-list-page.filter-created-from')"
                        data-test="filter-created-from"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.createdTo"
                        type="date"
                        :label="t('orders-list-page.filter-created-to')"
                        data-test="filter-created-to"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.paidFrom"
                        type="date"
                        :label="t('orders-list-page.filter-paid-from')"
                        data-test="filter-paid-from"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.paidTo"
                        type="date"
                        :label="t('orders-list-page.filter-paid-to')"
                        data-test="filter-paid-to"
                        hide-details
                    />
                    <v-select
                        v-if="session.can('delete', 'Order')"
                        v-model="deletedChoice"
                        :label="t('generic.filter-deleted')"
                        :items="deletedOptions"
                        item-title="label"
                        item-value="value"
                        data-test="filter-deleted"
                        hide-details
                    />
                    <PageSizeSelect v-model="pageSize" />
                </div>
                <v-checkbox
                    v-if="isStaff"
                    v-model="awaitingTransferOnly"
                    :label="t('orders-list-page.filter-awaiting-transfer')"
                    data-test="filter-awaiting-transfer"
                    hide-details
                    class="mt-2"
                />
                <ListSearchActions @reset="handleReset">
                    <v-btn
                        v-if="isStaff && session.can('export', 'Order')"
                        variant="tonal"
                        color="secondary"
                        data-test="orders-export"
                        :disabled="exporting"
                        :loading="exporting"
                        @click="handleExport"
                    >
                        <Download :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('orders-export.button') }}
                    </v-btn>
                </ListSearchActions>
                <InlineErrorAlert
                    :message="exportError"
                    :type="exportErrorType"
                    class="mt-4"
                    data-test="orders-export-error"
                />
            </form>
        </v-card>

        <InlineErrorAlert
            :message="rowActionError"
            class="mb-4"
            data-test="orders-list-row-action-error"
        />

        <ListEmptyState
            v-if="loadFailed"
            :title="t('orders-list-page.load-failed')"
            :icon="TriangleAlert"
            data-test="orders-load-failed"
        >
            <template #actions>
                <v-btn variant="tonal" data-test="orders-load-retry" @click="search(true)">
                    {{ t('generic.retry') }}
                </v-btn>
            </template>
        </ListEmptyState>
        <v-empty-state
            v-else-if="!loading && ordersList.length === 0"
            :title="
                isStaff
                    ? t('orders-list-page.empty-orders-staff')
                    : t('orders-list-page.empty-orders')
            "
        >
            <template v-if="!isStaff" #actions>
                <v-btn color="primary" :to="routerLinkI18n({ name: 'Cart' })">
                    {{ t('orders-list-page.button-go-to-cart') }}
                </v-btn>
            </template>
        </v-empty-state>

        <DataTable
            v-else
            v-model="selectedOrderId"
            v-model:sort-by="sortBy"
            :server-sort-keys="sortableKeys"
            :headers="tableHeaders"
            :items="pageItemList"
            :caption="t('orders-list-page.table-caption')"
            :loading="loading"
            :loading-text="t('generic.loading-state')"
        >
            <!-- The number is what mails and invoices cite; the id stays the fallback, and the link's
                 own address, for an order that has none. -->
            <template #[`item.id`]="{ item }">
                <span data-test="row-order-number">{{ item.orderNumber }}</span>
            </template>

            <template #[`item.status`]="{ item }">
                <v-chip size="small" variant="tonal" :color="statusColor(item.status)">
                    {{ t(`orders-form.status-${item.status}`) }}
                </v-chip>
                <v-chip
                    size="small"
                    variant="outlined"
                    class="ml-1"
                    data-test="row-fulfillment-status"
                >
                    {{ t(`order-target-page.fulfillment-status-${item.fulfillmentStatus}`) }}
                </v-chip>
                <RowDeletedChip v-if="item.deletedAt" />
            </template>

            <template #[`item.payment`]="{ item }">
                <v-chip size="small" variant="tonal" data-test="row-payment-status">
                    {{ t(`order-target-page.payment-status-${item.paymentStatus}`) }}
                </v-chip>
                <v-chip
                    v-if="item.returnStatus !== 'none'"
                    size="small"
                    variant="outlined"
                    class="ml-1"
                    data-test="row-return-status"
                >
                    {{ t(`order-target-page.return-status-${item.returnStatus}`) }}
                </v-chip>
            </template>

            <template #[`item.totalPrice`]="{ item }">
                {{ formatCurrency(item.totalPrice, item.currency) }}
            </template>

            <template #[`item.createdAt`]="{ item }">
                {{ formatDate(item.createdAt) }}
            </template>

            <template #[`item.paidAt`]="{ item }">
                <span data-test="row-paid-at">{{ formatDate(item.paidAt) }}</span>
            </template>

            <template #[`item.actions`]="{ item }">
                <div class="flex flex-wrap gap-1">
                    <v-btn
                        :size="rowActionSize"
                        variant="tonal"
                        data-test="row-view"
                        :aria-label="t('orders-list-page.button-view-named', { id: item.id })"
                        :to="routerLinkI18n({ name: 'OrderTarget', params: { id: item.id } })"
                    >
                        {{ t('orders-list-page.button-view') }}
                    </v-btn>
                    <v-btn
                        v-if="session.can('update', 'Order')"
                        :size="rowActionSize"
                        variant="tonal"
                        color="secondary"
                        data-test="row-edit"
                        :aria-label="t('orders-list-page.button-edit-named', { id: item.id })"
                        :to="routerLinkI18n({ name: 'OrderEdit', params: { id: item.id } })"
                    >
                        {{ t('orders-list-page.button-edit') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions?.restore"
                        :size="rowActionSize"
                        variant="tonal"
                        color="success"
                        data-test="row-restore"
                        :aria-label="t('orders-list-page.button-restore-named', { id: item.id })"
                        :disabled="loading"
                        @click.stop="handleRestore(item.id)"
                    >
                        {{ t('orders-list-page.button-restore') }}
                    </v-btn>
                    <v-btn
                        v-else-if="item.actions?.delete"
                        :size="rowActionSize"
                        variant="tonal"
                        color="error"
                        data-test="row-delete"
                        :aria-label="t('orders-list-page.button-delete-named', { id: item.id })"
                        :disabled="loading"
                        @click.stop="handleDelete(item.id)"
                    >
                        {{ t('orders-list-page.button-delete') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions?.hardDelete"
                        :size="rowActionSize"
                        variant="tonal"
                        color="error"
                        data-test="row-hard-delete"
                        :aria-label="
                            t('orders-list-page.button-hard-delete-named', { id: item.id })
                        "
                        :disabled="loading"
                        @click.stop="handleHardDelete(item.id)"
                    >
                        {{ t('orders-list-page.button-hard-delete') }}
                    </v-btn>
                </div>
            </template>
        </DataTable>

        <ListPagination v-model="pageCurrent" :length="pageTotal" />
    </div>
</template>
