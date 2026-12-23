<script setup lang="ts">
/**
 * @module
 * Audit-log tab: filter form, table and pager over one audit trail. Self-fetching — `endpoint`
 * picks which of the two contract-backed reads {@link useAuditTrail} drives, so this one component covers the platform dashboard's audit tab,
 * a record's own history and the site-wide audit page without duplicating the fetch/pagination
 * wiring three times.
 */
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRouter } from 'vue-router';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import DataTable from '@/ui/organisms/DataTable.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import CopyButton from '@/ui/molecules/CopyButton.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import ListSearchActions from '@/ui/molecules/ListSearchActions.vue';
import AuditMetadataDetail from './AuditMetadataDetail.vue';
import { auditTargetLocation, shortTargetId } from '../audit-target.ts';
import { useAuditTrail, type AuditEndpoint } from '../composables/use-audit-trail.ts';
import { ListAuditEntriesOutcome } from '../enums.ts';
import type { AuditEntryItem } from '@types';
import type { AdminAuditFilters } from '../types.ts';
import { declaredAuditFlags } from '@/kernel/audit-flags.ts';
import { EMPTY_VALUE, formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { useAnyFilterChoice } from '@/ui/composables/use-any-filter-choice.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';

/**
 * i18n translator for this component's template and messages.
 */
const { t } = useI18n();

/**
 * Which trail to read, and where the target filter starts.
 */
const props = defineProps<{
    endpoint: AuditEndpoint;
    /** The target filter's starting value (e.g. one record's id, from a "History" link). The
     * visitor can edit or clear it; it is not a fixed scope. Tenant trail only. */
    target?: string;
}>();

/**
 * The router, for linking a row's target to its page.
 */
const router = useRouter();

/**
 * Whether the filters the platform trail's contract does not declare (`target`, `credential`, `flag`) show.
 */
const isTenant = computed(() => props.endpoint === 'tenant');

/**
 * The flags the enabled modules raise on audit entries. None: no flag filter, no flag badge.
 */
const auditFlags = declaredAuditFlags();

/**
 * Rows, pagination totals and load/error state for {@link props.endpoint} — fetched by this
 * component itself rather than handed down, which is what lets every caller reuse it as-is.
 */
// eslint-disable-next-line vue/no-setup-props-reactivity-loss -- `endpoint` picks the trail once: a tab reads one trail for its whole life
const { entries, total, pages, loading, error, fetchPage } = useAuditTrail(props.endpoint);

/**
 * What the table asks for when nobody has chosen.
 */
const DEFAULT_PAGE_SIZE = 50;

/**
 * The criteria the form edits; the page and its size are their own refs below.
 */
type AuditCriteria = Omit<AdminAuditFilters, 'page' | 'pageSize'>;

/**
 * Live audit filter form state.
 */
// eslint-disable-next-line vue/no-setup-props-reactivity-loss -- read once on purpose: it seeds a form that owns its state afterwards
const filters = ref<AuditCriteria>({
    target: props.endpoint === 'tenant' ? props.target : undefined
});

/**
 * The page shown, 1-based. Kept apart from {@link filters} so the URL helper can restore the
 * criteria without touching it.
 */
const page = ref(1);

/**
 * Rows per page.
 */
const pageSize = ref(DEFAULT_PAGE_SIZE);

/**
 * Keeps the criteria, page and page size in the URL under `audit-`, so a filtered trail can be
 * handed to support as a link.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page,
    pageSize,
    prefix: 'audit',
    params: {
        actor: 'string',
        action: 'string',
        outcome: Object.values(ListAuditEntriesOutcome),
        since: 'string',
        until: 'string',
        target: 'string',
        credential: 'string',
        flag: auditFlags
    }
});

/**
 * A pasted whole key or personal token (`sk_` or `pat_`, then 8, `_` and the secret) cut to its
 * public name: the prefix and the 8. The name is all the trail stores, and the secret must not land
 * in the address bar, the browser's history or a request log.
 *
 * A paste often carries a space or a newline, so the value is trimmed first.
 *
 * @param value - What the visitor typed or a link carried.
 * @returns The trimmed value, or the public name when it was a whole credential.
 */
const toKeyName = (value?: string) => {
    const trimmed = value?.trim();
    // Group 1 is the public name, which the capture bounds: `.{8}` then the `_` that starts the secret.
    return trimmed?.match(/^((?:sk|pat)_.{8})_/)?.[1] ?? trimmed;
};

// A link that carries a whole key starts on its name only.
// eslint-disable-next-line vue/no-ref-object-reactivity-loss -- read once on purpose: it seeds a form that owns its state afterwards
filters.value.credential = toKeyName(filters.value.credential);

// A link without a `target` still starts a record's own history on that record.
// eslint-disable-next-line vue/no-ref-object-reactivity-loss -- read once on purpose: it seeds a form that owns its state afterwards
if (filters.value.target === undefined && props.endpoint === 'tenant' && props.target)
    // eslint-disable-next-line vue/no-setup-props-reactivity-loss -- read once on purpose: it seeds a form that owns its state afterwards
    filters.value.target = props.target;

/**
 * Reads the page the criteria and page state name.
 *
 * @returns The fetch promise, resolving once the page is loaded (or `error` is set).
 */
const load = () => fetchPage({ ...filters.value, page: page.value, pageSize: pageSize.value });

/**
 * Options of the outcome select. The "all" row's value is `null`, not `undefined` —
 * Vuetify reads an `undefined` item value as "use the title", which would post the translated
 * label instead of no filter at all.
 *
 * @returns The localized `all`/`success`/`failure` choices.
 */
const outcomeOptions = computed(() => [
    { value: null, label: t('admin-page.audit-filter-outcome-all') },
    ...Object.values(ListAuditEntriesOutcome).map((value) => ({
        value,
        label: t(`admin-page.audit-filter-outcome-${value}`)
    }))
]);

/**
 * The outcome select's model: `null` (the "all" row) on screen, no `outcome` filter in
 * {@link filters}.
 */
const outcomeChoice = useAnyFilterChoice(
    () => filters.value.outcome,
    (value) => {
        filters.value.outcome = value;
    }
);

/**
 * Options of the flag select: every flag a module declared, behind an "all entries" row whose
 * value is `null` for the same reason as {@link outcomeOptions}.
 *
 * @returns The localized choices.
 */
const flagOptions = computed(() => [
    { value: null, label: t('admin-page.audit-filter-flag-all') },
    ...auditFlags.map((value) => ({
        value,
        label: t(`audit-flag.${value}`)
    }))
]);

/**
 * The flag select's model: `null` (the "all" row) on screen, no `flag` filter in {@link filters}.
 */
const flagChoice = useAnyFilterChoice(
    () => filters.value.flag,
    (value) => {
        filters.value.flag = value;
    }
);

/**
 * The flags a row carries, in the order the modules declared them.
 *
 * @param item - The audit row.
 * @returns Each flag whose `metadata.<flag>` is `true`.
 */
const flagsOf = (item: AuditEntryItem) =>
    auditFlags.filter((flag) => item.metadata?.[flag] === true);

/**
 * Selectable page sizes, bounded by the `maximum: 100` the contract declares — an option the API
 * answers with a 422 is not an option.
 */
const pageSizeOptions = [20, 50, 100];

/**
 * Columns of the audit table.
 *
 * @returns The localized headers, keyed on the audit event fields.
 */
const tableHeaders = computed<CoreDataTableHeader<AuditEntryItem>[]>(() => [
    { title: t('admin-page.audit-col-timestamp'), key: 'timestamp' },
    { title: t('admin-page.audit-col-actor'), key: 'actorUserId' },
    // The key behind the row (its public name), on the tenant trail only: the operator's feed does not filter by it.
    ...(isTenant.value
        ? [{ title: t('admin-page.audit-col-credential'), key: 'actorCredentialId' as const }]
        : []),
    { title: t('admin-page.audit-col-role'), key: 'actorRole' },
    { title: t('admin-page.audit-col-action'), key: 'action' },
    { title: t('admin-page.audit-col-target'), key: 'targetId' },
    { title: t('admin-page.audit-col-outcome'), key: 'outcome' },
    { title: t('admin-page.audit-col-ip'), key: 'ip' },
    { title: t('admin-page.audit-col-request-id'), key: 'requestId' },
    { title: t('admin-page.audit-col-trace-id'), key: 'traceId' }
]);

/**
 * Runs the search with the current filters.
 *
 * @returns The fetch promise, resolving once the page is loaded (or `error` is set).
 */
const handleSearch = () => {
    // Back to the first page: the previous page number belongs to the previous result set.
    page.value = 1;
    // Before the URL and the request: a pasted whole key leaves the field as its name.
    filters.value.credential = toKeyName(filters.value.credential);
    syncUrl();
    return load();
};

/**
 * Turning the pager re-runs the search on that page.
 *
 * The page is not remembered across a filter change: the trail is append-only and paged from the
 * newest end, so a page number that outlived its filters would point at a different set of rows
 * than the one the visitor was reading.
 *
 * @param next - The 1-based page the pager moved to.
 * @returns The fetch promise, resolving once the page is loaded.
 */
const handlePageChange = (next: number) => {
    page.value = next;
    return load();
};

/**
 * Clears every filter (keeping the default page size) and re-runs the search.
 *
 * @returns The fetch promise, resolving once the page is loaded.
 */
const handleReset = () => {
    filters.value = {};
    pageSize.value = DEFAULT_PAGE_SIZE;
    return handleSearch();
};

/**
 * Where a row's target link goes, localized.
 *
 * @param item - The audit row.
 * @returns The record's page, or `undefined` when the target has none (it is then plain text).
 */
const targetLink = (item: AuditEntryItem) => {
    const location = auditTargetLocation(router, item.targetType, item.targetId);
    return location ? routerLinkI18n(location) : undefined;
};

/**
 * Shortens a correlation id so it fits in a table cell.
 *
 * @param value - Request/trace id, possibly missing.
 * @param length - Number of leading characters to keep. Defaults to `8`.
 * @returns The truncated id followed by an ellipsis, or a dash when absent.
 */
const truncateId = (value?: string, length = 8) =>
    value ? `${value.slice(0, length)}...` : EMPTY_VALUE;

/** The initial load: the first page, unfiltered. */
// eslint-disable-next-line @typescript-eslint/no-floating-promises -- load records or toasts its own failure
void load();
</script>

<template>
    <div class="grid grid-cols-1 gap-4">
        <v-card class="p-5" variant="flat" border>
            <form novalidate @submit.prevent="handleSearch">
                <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                    <v-text-field
                        v-model="filters.actor"
                        type="text"
                        data-test="filter-actor"
                        :label="t('admin-page.audit-filter-actor')"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.action"
                        type="text"
                        data-test="filter-action"
                        :label="t('admin-page.audit-filter-action')"
                        hide-details
                    />
                    <v-select
                        v-model="outcomeChoice"
                        data-test="filter-outcome"
                        :items="outcomeOptions"
                        item-title="label"
                        item-value="value"
                        :label="t('admin-page.audit-filter-outcome-all')"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.since"
                        type="datetime-local"
                        data-test="filter-since"
                        :label="t('admin-page.audit-filter-since')"
                        hide-details
                    />
                    <v-text-field
                        v-model="filters.until"
                        name="until"
                        autocomplete="off"
                        type="datetime-local"
                        data-test="filter-until"
                        :label="t('admin-page.audit-filter-until')"
                        hide-details
                    />
                    <v-text-field
                        v-if="isTenant"
                        v-model="filters.target"
                        type="text"
                        data-test="filter-target"
                        :label="t('admin-page.audit-filter-target')"
                        hide-details
                    />
                    <v-text-field
                        v-if="isTenant"
                        v-model="filters.credential"
                        type="text"
                        name="credential"
                        autocomplete="off"
                        data-test="filter-credential"
                        :label="t('admin-page.audit-filter-credential')"
                        hide-details
                    />
                    <v-select
                        v-if="isTenant && auditFlags.length > 0"
                        v-model="flagChoice"
                        data-test="filter-flag"
                        :items="flagOptions"
                        item-title="label"
                        item-value="value"
                        :label="t('admin-page.audit-filter-flag')"
                        hide-details
                    />
                    <PageSizeSelect
                        v-model="pageSize"
                        :sizes="pageSizeOptions"
                        @update:model-value="handleSearch"
                    />
                </div>
                <ListSearchActions :loading="loading" @reset="handleReset" />
            </form>
        </v-card>

        <p class="m-0 text-sm opacity-muted" role="status">
            {{
                t('admin-page.audit-showing', {
                    shown: entries.length,
                    total
                })
            }}
        </p>

        <v-alert v-if="error" type="error" :text="error" />

        <DataTable
            v-else
            :headers="tableHeaders"
            :items="entries"
            :caption="t('admin-page.audit-table-caption')"
            :loading="loading"
            :no-data-text="t('generic.no-data')"
        >
            <template #[`item.timestamp`]="{ item }">
                <span class="whitespace-nowrap">{{ formatDateTime(item.timestamp) }}</span>
            </template>

            <template #[`item.action`]="{ item }">
                <span class="inline-flex flex-wrap items-center gap-2">
                    {{ item.action }}
                    <!-- A flag the row carries (e.g. own money: allowed, and recorded as such). -->
                    <v-chip
                        v-for="flag in flagsOf(item)"
                        :key="flag"
                        size="x-small"
                        variant="tonal"
                        color="info"
                        :data-test="`audit-flag-${flag}`"
                    >
                        {{ t(`audit-flag.${flag}`) }}
                    </v-chip>
                </span>
                <!-- What the entry recorded beyond the action: an update's changed fields, among others. -->
                <AuditMetadataDetail :metadata="item.metadata" />
            </template>

            <template #[`item.targetId`]="{ item }">
                <component
                    :is="targetLink(item) ? RouterLink : 'span'"
                    v-if="item.targetId"
                    class="whitespace-nowrap"
                    :class="
                        targetLink(item)
                            ? 'inline-flex min-h-11 items-center text-link underline sm:min-h-0'
                            : undefined
                    "
                    data-test="audit-target"
                    :to="targetLink(item)"
                >
                    {{ item.targetType }} {{ shortTargetId(item.targetId) }}
                </component>
                <template v-else>{{ EMPTY_VALUE }}</template>
            </template>

            <template #[`item.actorCredentialId`]="{ item }">
                <span
                    v-if="item.actorCredentialId"
                    class="font-mono text-xs"
                    data-test="audit-credential"
                >
                    {{ item.actorCredentialId }}
                </span>
                <template v-else>{{ EMPTY_VALUE }}</template>
            </template>

            <template #[`item.actorRole`]="{ item }">
                <v-chip
                    size="small"
                    variant="tonal"
                    :color="item.actorRole === 'admin' ? 'tertiary' : 'secondary'"
                >
                    {{ item.actorRole }}
                </v-chip>
            </template>

            <template #[`item.outcome`]="{ item }">
                <v-chip
                    size="small"
                    variant="tonal"
                    :color="item.outcome === 'success' ? 'success' : 'error'"
                >
                    {{ item.outcome }}
                </v-chip>
            </template>

            <template #[`item.ip`]="{ item }">
                {{ item.ip ?? EMPTY_VALUE }}
            </template>

            <template #[`item.requestId`]="{ item }">
                <!--
                    The truncated id is for the eye only (hidden from a reader); the copy button
                    carries the full id in its name, for a screen reader and a finger alike.
                -->
                <span v-if="item.requestId" class="inline-flex items-center gap-1">
                    <span class="font-mono text-xs" aria-hidden="true">
                        {{ truncateId(item.requestId) }}
                    </span>
                    <CopyButton
                        :text="item.requestId"
                        :label="t('admin-page.audit-copy-request-id', { id: item.requestId })"
                        failure-key="admin-page.audit-copy-failed"
                        data-test="audit-copy-requestId"
                    />
                </span>
                <template v-else>{{ EMPTY_VALUE }}</template>
            </template>

            <template #[`item.traceId`]="{ item }">
                <!--
                    The truncated id is for the eye only (hidden from a reader); the copy button
                    carries the full id in its name, for a screen reader and a finger alike.
                -->
                <span v-if="item.traceId" class="inline-flex items-center gap-1">
                    <span class="font-mono text-xs" aria-hidden="true">
                        {{ truncateId(item.traceId) }}
                    </span>
                    <CopyButton
                        :text="item.traceId"
                        :label="t('admin-page.audit-copy-trace-id', { id: item.traceId })"
                        failure-key="admin-page.audit-copy-failed"
                        data-test="audit-copy-traceId"
                    />
                </span>
                <template v-else>{{ EMPTY_VALUE }}</template>
            </template>
        </DataTable>

        <ListPagination
            :model-value="page"
            :length="pages"
            :aria-label="t('admin-page.audit-pagination')"
            @update:model-value="handlePageChange"
        />
    </div>
</template>
