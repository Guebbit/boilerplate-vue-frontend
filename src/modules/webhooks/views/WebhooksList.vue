<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'WebhooksListPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Webhook subscriptions list/search page. Wires the store's paginated search to a filter form
 * and a `DataTable`, with per-row view/edit/delete actions.
 */
import { computed } from 'vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { Plus } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useWebhooksStore } from '../store';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { useAnyFilterChoice } from '@/ui/composables/use-any-filter-choice.ts';
import { formatDate, EMPTY_VALUE } from '@/infrastructure/utils/formatters.ts';
import type { WebhookSubscription } from '@types';
import {
    filterOfStatus,
    statusOfFilter,
    type SubscriptionStatus
} from '../domain/subscription-status.ts';
import { shownEventTypes } from '../domain/event-options.ts';

import { useListSearch } from '@/ui/composables/use-list-search.ts';
import { useServerSort } from '@/ui/composables/use-server-sort.ts';
import { sortFieldsOf } from '@/infrastructure/utils/sort.ts';
import { WebhookSubscriptionSortItem } from '../enums.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import SubscriptionStatusChip from '../components/SubscriptionStatusChip.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import ListSearchActions from '@/ui/molecules/ListSearchActions.vue';
import DataTable from '@/ui/organisms/DataTable.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { useRowActions } from '@/ui/composables/use-row-actions.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * Webhooks store actions.
 */
const { watchSubscriptionsSearch, deleteSubscription } = useWebhooksStore();

/**
 * Webhooks store reactive state — filters, the current page window and the pagination counters.
 */
const {
    subscriptionFilters: filters,
    subscriptionPageItemList: pageItemList,
    subscriptionsArePlaceholder: isPlaceholder,
    subscriptionPageCurrent: pageCurrent,
    subscriptionPageSize: pageSize,
    subscriptionsPageTotal: pageTotal,
    subscriptionsTotalItems: totalItems,
    loadingSubscriptions: loading
} = storeToRefs(useWebhooksStore());

/**
 * Row-action button size: `small` on desktop, Vuetify's bigger default below `sm`, where a tap
 * replaces a click and `small` misses the WCAG touch-target recommendation.
 */
const rowActionSize = useTouchFriendlySize();

/**
 * Options of the status filter select, one per state the chip shows. The "any" row's value is
 * `null`, not `undefined` — Vuetify reads an `undefined` item value as "use the title", which
 * would post the translated label instead of no filter at all.
 *
 * @returns The localized options, re-translated on locale change.
 */
const statusOptions = computed<{ value: SubscriptionStatus | null; label: string }[]>(() => [
    { value: null, label: t('webhooks-list-page.filter-enabled-all') },
    { value: 'enabled', label: t('webhooks-list-page.filter-enabled-yes') },
    { value: 'paused', label: t('webhooks-list-page.filter-enabled-paused') },
    { value: 'auto-disabled', label: t('webhooks-list-page.filter-enabled-auto') }
]);

/**
 * The status select's model, over the two server filters the three states are made of: `enabled`
 * (switched on or off) and `autoDisabled` (switched off by the failure guard or not). Paused is
 * "off, and not by the guard"; the chip in each row reads the same two fields back.
 */
const statusChoice = useAnyFilterChoice<SubscriptionStatus>(
    () => statusOfFilter(filters.value),
    (value) => {
        filters.value = {
            ...filters.value,
            enabled: undefined,
            autoDisabled: undefined,
            ...filterOfStatus(value)
        };
    }
);

/**
 * Columns of the subscriptions table.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const tableHeaders = computed<CoreDataTableHeader<WebhookSubscription>[]>(() => [
    { title: t('webhooks-list-page.column-id'), key: 'id' },
    { title: t('webhooks-list-page.column-url'), key: 'url' },
    { title: t('webhooks-list-page.column-description'), key: 'description' },
    { title: t('webhooks-list-page.column-event-types'), key: 'eventTypes' },
    { title: t('webhooks-list-page.column-enabled'), key: 'enabled' },
    { title: t('webhooks-list-page.column-created-at'), key: 'createdAt' },
    // Reads no field on the row: the cell is the `item.actions` slot below.
    { title: t('webhooks-list-page.column-actions'), key: 'actions', synthetic: true }
]);

/**
 * Keeps the filters and page in the URL: a deep link renders filtered, and a reload keeps the view.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: pageCurrent,
    pageSize: pageSize,
    params: { enabled: 'boolean', autoDisabled: 'boolean', sort: 'string' }
});

/**
 * Search function bound to the store's reactive `filters`/pagination, reporting a failed request
 * as a toast, and `error` (null after a success) for the table's empty text.
 */
const { search, error: searchError } = watchSubscriptionsSearch({
    onError: (error) => notifyErrorMessages(addMessage, error)
});

/**
 * Apply and clear, both restarting from the first page and keeping the URL in step.
 */
const { handleSearch, handleReset } = useListSearch({
    filters,
    page: pageCurrent,
    search,
    onApplied: syncUrl
});

/**
 * The columns the API can order by (the contract's `WebhookSubscriptionSort` enum); the other
 * headers stay inert rather than reorder one page.
 */
const sortableKeys = sortFieldsOf(WebhookSubscriptionSortItem);

/**
 * The header's sort state, kept in `filters.sort` so it travels in the URL and the request.
 */
const { sortBy } = useServerSort({ filters, apply: handleSearch });

/**
 * The row action's own blocked state — delete is the table's only write action, behind a confirm
 * dialog that has already closed by the time the request answers, so its own row button has
 * nowhere to host an alert; one lives above the table instead. A search failure is a different
 * kind of thing (ambient, the table just hasn't refreshed) and keeps toasting through
 * {@link notifyErrorMessages} above — see docs/understand/request-flow.md.
 */
const {
    message: rowActionError,
    report: reportRowActionError,
    clear: clearRowActionError
} = useBlockingError();

/**
 * The confirm → write → toast pipeline, failing into {@link rowActionError}.
 */
const { runConfirmed } = useRowActions({
    report: reportRowActionError,
    clear: clearRowActionError
});

/**
 * Deletes a subscription after an explicit confirmation.
 *
 * @param subscription - The subscription to delete.
 * @returns A promise settling once the viewer has answered and, if they accepted, the delete has
 *  finished; a failure blocks the list in place ({@link rowActionError}).
 */
const handleDelete = (subscription: WebhookSubscription) =>
    runConfirmed({
        confirm: t('webhooks-list-page.confirm-delete', { url: subscription.url }),
        action: () => deleteSubscription(subscription.id),
        success: t('webhooks-list-page.success-delete')
    });
</script>

<template>
    <div id="webhooks-list-page">
        <v-card class="mb-6 p-5" variant="flat" border>
            <form novalidate @submit.prevent="handleSearch">
                <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                    <v-select
                        v-model="statusChoice"
                        data-test="filter-enabled"
                        :label="t('webhooks-list-page.filter-enabled')"
                        :items="statusOptions"
                        item-title="label"
                        item-value="value"
                        hide-details
                        @update:model-value="handleSearch"
                    />
                    <PageSizeSelect v-model="pageSize" />
                </div>
                <ListSearchActions @reset="handleReset">
                    <v-spacer />
                    <v-btn color="secondary" :to="routerLinkI18n({ name: 'WebhookCreate' })">
                        <Plus :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('webhooks-list-page.button-create') }}
                    </v-btn>
                </ListSearchActions>
            </form>
        </v-card>

        <InlineErrorAlert
            :message="rowActionError"
            class="mb-4"
            data-test="webhooks-list-row-action-error"
        />

        <DataTable
            v-model:sort-by="sortBy"
            :server-sort-keys="sortableKeys"
            :headers="tableHeaders"
            :items="searchError && isPlaceholder ? [] : pageItemList"
            :total="searchError ? undefined : totalItems"
            :caption="t('webhooks-list-page.table-caption')"
            :loading="loading"
            :loading-text="t('generic.loading-state')"
            :no-data-text="searchError ? t('generic.load-failed') : t('generic.no-data')"
        >
            <template #[`item.description`]="{ item }">
                {{ item.description ?? EMPTY_VALUE }}
            </template>

            <template #[`item.eventTypes`]="{ item }">
                <div class="flex flex-wrap gap-1 py-2">
                    <v-chip
                        v-for="eventType in shownEventTypes(item.eventTypes)"
                        :key="eventType"
                        size="small"
                        variant="tonal"
                        color="tertiary"
                        class="h-auto py-1 whitespace-normal"
                    >
                        {{ eventType === '*' ? t('webhooks-form.event-types-all') : eventType }}
                    </v-chip>
                </div>
            </template>

            <template #[`item.enabled`]="{ item }">
                <SubscriptionStatusChip :subscription="item" />
            </template>

            <template #[`item.createdAt`]="{ item }">
                {{ formatDate(item.createdAt) }}
            </template>

            <template #[`item.actions`]="{ item }">
                <div class="flex flex-wrap gap-1 py-2 sm:flex-nowrap">
                    <v-btn
                        :size="rowActionSize"
                        variant="tonal"
                        data-test="row-view"
                        :aria-label="t('webhooks-list-page.button-view-named', { url: item.url })"
                        :to="routerLinkI18n({ name: 'WebhookTarget', params: { id: item.id } })"
                    >
                        {{ t('webhooks-list-page.button-view') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.update"
                        :size="rowActionSize"
                        variant="tonal"
                        color="secondary"
                        data-test="row-edit"
                        :aria-label="t('webhooks-list-page.button-edit-named', { url: item.url })"
                        :to="routerLinkI18n({ name: 'WebhookEdit', params: { id: item.id } })"
                    >
                        {{ t('webhooks-list-page.button-edit') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.delete"
                        :size="rowActionSize"
                        variant="tonal"
                        color="error"
                        data-test="row-delete"
                        :aria-label="t('webhooks-list-page.button-delete-named', { url: item.url })"
                        :disabled="loading"
                        @click.stop="handleDelete(item)"
                    >
                        {{ t('webhooks-list-page.button-delete') }}
                    </v-btn>
                </div>
            </template>
        </DataTable>

        <ListPagination v-model="pageCurrent" :length="pageTotal" />
    </div>
</template>
