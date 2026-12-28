<script setup lang="ts">
/**
 * @module
 * The delivery log's filter bar, table and pager. Owns the filter form's local state and turns
 * it into the parent's `search` emit; everything renders declaratively off the props the parent
 * feeds back in, so this component never fetches anything itself — same split
 * `admin/components/AdminAuditTab.vue` uses, filters/table/pager together in one component.
 */
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRouter } from 'vue-router';
import { Search, RotateCw } from 'lucide-vue-next';
import type { ThemeColor } from '@/ui/types.ts';
import DataTable from '@/ui/organisms/DataTable.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import { EMPTY_VALUE, formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { useAnyFilterChoice } from '@/ui/composables/use-any-filter-choice.ts';
import { eventTargetRouteOf } from '@/kernel/record-routes.ts';
import { linkIfRouted } from '@/kernel/route-link.ts';
import { canAccess } from '@/kernel/route-access.ts';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import type { WebhookDeliveryFilters } from '../types.ts';
import { WebhookDeliveryStatus } from '../enums.ts';
import type { WebhookDelivery, WebhookSubscription } from '@types';

/**
 * i18n translator for this component's template and messages.
 */
const { t } = useI18n();

/**
 * The router, for the `hasRoute` guard and for resolving a record page's own access rule.
 */
const router = useRouter();

/**
 * The session, for the record page's access rule.
 */
const session = useSessionStore();

/**
 * Delivery rows, pagination totals, the subscriptions the subscription filter offers, the
 * parent's load and failure state, and which delivery ids currently have a replay in flight.
 */
const props = defineProps<{
    deliveries: WebhookDelivery[];
    total: number;
    pages: number;
    loading: boolean;
    failed?: boolean;
    subscriptions: WebhookSubscription[];
    replayingIds: Set<string>;
    initialFilters?: Partial<WebhookDeliveryFilters>;
}>();

/**
 * Events this bar raises toward the parent view.
 */
const emit = defineEmits<{
    /**
     * The visitor asked for a filtered page. The parent owns the fetching — and the URL query
     * sync that makes this screen bookmarkable — which a callback prop invoked here could only
     * duplicate.
     */
    search: [filters: WebhookDeliveryFilters];
    /**
     * The visitor asked to replay one delivery. The parent owns the call so it can also own the
     * in-flight `replayingIds` set this component reads back.
     */
    replay: [id: string];
    /**
     * The visitor asked to read the same page again, past the one-hour cache. The parent owns
     * the read, so it keeps the filters and page it already holds.
     */
    refresh: [];
}>();

/**
 * Live filter form state, sent as-is to the parent's search handler. Seeded from
 * `initialFilters` so a deep link (e.g. "view deliveries for this subscription", from the
 * subscription detail page) renders with the right filter already applied.
 */
// eslint-disable-next-line vue/no-setup-props-reactivity-loss -- read once on purpose: it seeds a form that owns its state afterwards
const filters = reactive<WebhookDeliveryFilters>({
    subscriptionId: props.initialFilters?.subscriptionId,
    status: props.initialFilters?.status,
    page: props.initialFilters?.page ?? 1
});

/**
 * Options of the subscription select — every known subscription, by URL rather than by its
 * (meaningless to a reader) id. The "all" row's value is `null`, not `undefined` —
 * Vuetify reads an `undefined` item value as "use the title", which would post the translated
 * label instead of no filter at all.
 *
 * @returns The "all subscriptions" option first, then one per subscription in the cache.
 */
const subscriptionOptions = computed(() => [
    { value: null, label: t('webhook-deliveries-page.filter-subscription-all') },
    ...props.subscriptions.map((subscription) => ({
        value: subscription.id,
        label: subscription.url
    }))
]);

/**
 * The subscription select's model: `null` (the "all" row) on screen, no `subscriptionId` filter
 * in {@link filters}.
 */
const subscriptionChoice = useAnyFilterChoice(
    () => filters.subscriptionId,
    (value) => {
        filters.subscriptionId = value;
    }
);

/**
 * Options of the status select. The "all" row's value is `null`, not `undefined` — same reason as
 * {@link subscriptionOptions}.
 *
 * @returns The localized "all statuses" choice plus one per {@link WebhookDeliveryStatus}.
 */
const statusOptions = computed(() => [
    { value: null, label: t('webhook-deliveries-page.filter-status-all') },
    ...Object.values(WebhookDeliveryStatus).map((value) => ({
        value,
        label: t(`webhook-deliveries-page.status-${value}`)
    }))
]);

/**
 * The status select's model: `null` (the "all" row) on screen, no `status` filter in
 * {@link filters}.
 */
const statusChoice = useAnyFilterChoice(
    () => filters.status,
    (value) => {
        filters.status = value;
    }
);

/**
 * Columns of the deliveries table.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const tableHeaders = computed<CoreDataTableHeader<WebhookDelivery>[]>(() => [
    { title: t('webhook-deliveries-page.column-created-at'), key: 'createdAt' },
    { title: t('webhook-deliveries-page.column-subscription'), key: 'subscriptionId' },
    { title: t('webhook-deliveries-page.column-event-type'), key: 'eventType' },
    { title: t('webhook-deliveries-page.column-event-id'), key: 'eventId' },
    { title: t('webhook-deliveries-page.column-attempt'), key: 'attempt' },
    { title: t('webhook-deliveries-page.column-status'), key: 'status' },
    { title: t('webhook-deliveries-page.column-response-code'), key: 'responseCode' },
    { title: t('webhook-deliveries-page.column-duration'), key: 'durationMs' },
    { title: t('webhook-deliveries-page.column-error'), key: 'error' },
    { title: t('webhook-deliveries-page.column-next-attempt-at'), key: 'nextAttemptAt' },
    { title: t('webhook-deliveries-page.column-actions'), key: 'actions', synthetic: true }
]);

/**
 * Resolves a subscription id to its URL for display, since the raw id means nothing to a reader.
 *
 * @param subscriptionId - The delivery row's `subscriptionId`.
 * @returns The subscription's URL, or the id itself when the subscription is not in the cache
 *  (e.g. deleted since).
 */
const subscriptionLabel = (subscriptionId: string) =>
    props.subscriptions.find((subscription) => subscription.id === subscriptionId)?.url ??
    subscriptionId;

/**
 * Where a delivery's record is shown: the page the module that owns the event's family declared
 * (`AppModule.eventTargets`), opened on the record the event is ordered by. No link when the row
 * carries no `subjectId` (an old row, or a caller who may not read the event), the family has no
 * page, the build lacks the route, or the visitor may not enter it.
 *
 * @param delivery - The delivery row.
 * @returns The locale-prefixed route location, or `undefined`.
 */
const subjectLink = (delivery: WebhookDelivery) => {
    const route = eventTargetRouteOf(delivery.eventType);
    if (!route || !delivery.subjectId) return undefined;

    const link = linkIfRouted(router, route, { id: delivery.subjectId });
    return link && canAccess(router.resolve(link).meta, session) ? routerLinkI18n(link) : undefined;
};

/**
 * Localized label of a delivery's status.
 *
 * @param status - The delivery row's `status`.
 */
const statusLabel = (status: WebhookDeliveryStatus) =>
    t(`webhook-deliveries-page.status-${status}`);

/**
 * Chip color for a delivery's status — greyed while still in progress, the verdict color once
 * settled.
 *
 * @param status - The delivery row's `status`.
 */
const statusColor = (status: WebhookDeliveryStatus): ThemeColor => {
    if (status === 'succeeded') return 'success';
    if (status === 'exhausted') return 'error';
    return 'secondary';
};

/**
 * Runs the search with the current filters, back to the first page — the previous page number
 * belongs to the previous filter set.
 */
const handleSearch = () => {
    filters.page = 1;
    emit('search', { ...filters });
};

/**
 * Turning the pager re-runs the search on that page.
 *
 * @param page - The 1-based page the pager moved to.
 */
const handlePageChange = (page: number) => {
    filters.page = page;
    emit('search', { ...filters });
};
</script>

<template>
    <div class="grid grid-cols-1 gap-4">
        <v-card class="p-5" variant="flat" border>
            <form novalidate @submit.prevent="handleSearch">
                <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                    <v-select
                        v-model="subscriptionChoice"
                        data-test="webhook-delivery-filter-subscription"
                        :items="subscriptionOptions"
                        item-title="label"
                        item-value="value"
                        :label="t('webhook-deliveries-page.filter-subscription')"
                        hide-details
                        @update:model-value="handleSearch"
                    />
                    <v-select
                        v-model="statusChoice"
                        data-test="webhook-delivery-filter-status"
                        :items="statusOptions"
                        item-title="label"
                        item-value="value"
                        :label="t('webhook-deliveries-page.filter-status')"
                        hide-details
                        @update:model-value="handleSearch"
                    />
                </div>
                <div class="mt-4 flex flex-wrap gap-2">
                    <v-btn type="submit" color="primary" :disabled="props.loading">
                        <Search :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('generic.search') }}
                    </v-btn>
                    <v-btn
                        variant="tonal"
                        data-test="webhook-deliveries-refresh"
                        :loading="props.loading"
                        @click="emit('refresh')"
                    >
                        <RotateCw :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('webhook-deliveries-page.button-refresh') }}
                    </v-btn>
                </div>
            </form>
        </v-card>

        <p v-if="!props.failed" class="m-0 text-sm opacity-muted" role="status">
            {{
                t('webhook-deliveries-page.showing', {
                    shown: props.deliveries.length,
                    total: props.total
                })
            }}
        </p>

        <DataTable
            :headers="tableHeaders"
            :items="props.deliveries"
            :caption="t('webhook-deliveries-page.table-caption')"
            :loading="props.loading"
            :loading-text="t('generic.loading-state')"
            :no-data-text="props.failed ? t('generic.load-failed') : t('generic.no-data')"
            row-test="webhook-delivery-row"
        >
            <template #[`item.createdAt`]="{ item }">
                {{ formatDateTime(item.createdAt) }}
            </template>

            <template #[`item.subscriptionId`]="{ item }">
                {{ subscriptionLabel(item.subscriptionId) }}
            </template>

            <template #[`item.eventType`]="{ item }">
                <RouterLink
                    v-if="subjectLink(item)"
                    :to="subjectLink(item)!"
                    class="text-link underline"
                    data-test="webhook-delivery-subject"
                >
                    <span data-test="webhook-delivery-event">{{ item.eventType }}</span>
                </RouterLink>
                <span v-else data-test="webhook-delivery-event">{{ item.eventType }}</span>
            </template>

            <template #[`item.eventId`]="{ item }">
                <span class="font-mono text-xs wrap-anywhere" data-test="webhook-delivery-event-id">
                    {{ item.eventId }}
                </span>
            </template>

            <template #[`item.status`]="{ item }">
                <v-chip
                    size="small"
                    variant="tonal"
                    :color="statusColor(item.status)"
                    data-test="webhook-delivery-status"
                    :data-status="item.status"
                >
                    {{ statusLabel(item.status) }}
                </v-chip>
            </template>

            <template #[`item.responseCode`]="{ item }">
                {{ item.responseCode ?? EMPTY_VALUE }}
            </template>

            <template #[`item.durationMs`]="{ item }">
                {{
                    item.durationMs !== undefined
                        ? t('webhook-deliveries-page.duration-ms', { ms: item.durationMs })
                        : EMPTY_VALUE
                }}
            </template>

            <template #[`item.error`]="{ item }">
                <span v-if="item.error" class="max-w-48 wrap-break-word text-xs">
                    {{ item.error }}
                </span>
                <span v-else>{{ EMPTY_VALUE }}</span>
            </template>

            <template #[`item.nextAttemptAt`]="{ item }">
                {{ item.nextAttemptAt ? formatDateTime(item.nextAttemptAt) : EMPTY_VALUE }}
            </template>

            <template #[`item.actions`]="{ item }">
                <v-btn
                    v-if="item.actions.replay"
                    size="small"
                    variant="tonal"
                    color="secondary"
                    :disabled="props.replayingIds.has(item.id)"
                    :loading="props.replayingIds.has(item.id)"
                    :aria-label="t('webhook-deliveries-page.button-replay-named', { id: item.id })"
                    data-test="webhook-delivery-replay"
                    @click="emit('replay', item.id)"
                >
                    <RotateCw :size="14" class="mr-1" aria-hidden="true" />
                    {{ t('webhook-deliveries-page.button-replay') }}
                </v-btn>
            </template>
        </DataTable>

        <ListPagination
            :model-value="filters.page"
            :length="props.pages"
            @update:model-value="handlePageChange"
        />
    </div>
</template>
