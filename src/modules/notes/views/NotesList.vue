<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'NotesListPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * In any module: a list screen wires the store's paginated search to a filter form and a `DataTable`;
 * the filters live in the URL so a view can be linked.
 * Here: Edit and Delete follow each row's `actions`; only Create, which has no row, asks `session.can`.
 * The server sorts: a header click writes `sort` into the URL state and re-searches from page 1.
 * @see docs/understand/state-and-routing.md
 */
import { computed, watch } from 'vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { Plus } from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useNoteStore } from '../store';
import { useSessionStore } from '@/infrastructure/session.ts';
import { notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import type { ThemeColor } from '@/ui/types.ts';
import { useAnyFilterChoice } from '@/ui/composables/use-any-filter-choice.ts';
import { formatDate } from '@/infrastructure/utils/formatters.ts';
import { NoteSortItem, NoteStatus } from '../enums.ts';
import { publicationOf } from '../domain';
import type { Note } from '@types';

import { useListSearch } from '@/ui/composables/use-list-search.ts';
import { useServerSort } from '@/ui/composables/use-server-sort.ts';
import { sortFieldsOf } from '@/infrastructure/utils/sort.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import ListSearchActions from '@/ui/molecules/ListSearchActions.vue';
import DataTable from '@/ui/organisms/DataTable.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useRowActions } from '@/ui/composables/use-row-actions.ts';

/**
 * Translation function.
 */
const { t, locale } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The session, for the one rule with no row to ask: whether the caller may create at all.
 */
const session = useSessionStore();

/**
 * Store actions.
 */
const { watchNotesSearch, deleteNote } = useNoteStore();

/**
 * Store state: the filters, the current page window and the pagination counters.
 */
const {
    filters,
    pageItemList,
    isPlaceholder,
    pageCurrent,
    pageSize,
    pageTotal,
    totalItems,
    loading
} = storeToRefs(useNoteStore());

/**
 * Row-action button size: `small` on desktop, Vuetify's bigger default below `sm`, where a tap
 * replaces a click and `small` misses the WCAG touch-target recommendation.
 */
const rowActionSize = useTouchFriendlySize();

/**
 * Options of the status filter. The "any" row's value is `null`, not `undefined`: Vuetify reads an
 * `undefined` item value as "use the title", which would post the translated label.
 *
 * @returns The localized options, re-translated on locale change.
 */
const statusOptions = computed(() => [
    { value: null, label: t('notes-list-page.filter-status-all') },
    ...Object.values(NoteStatus).map((value) => ({ value, label: t(`note-status.${value}`) }))
]);

/**
 * The status select's model: `null` (the "any" row) on screen, no `status` filter in the store.
 */
const statusChoice = useAnyFilterChoice(
    () => filters.value.status,
    (value) => {
        filters.value.status = value;
    }
);

/**
 * Colour of a status chip, one per status.
 */
const statusColor: Readonly<Record<NoteStatus, ThemeColor>> = {
    draft: 'warning',
    published: 'success',
    archived: 'secondary'
};

/**
 * Columns of the table.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const tableHeaders = computed<CoreDataTableHeader<Note>[]>(() => [
    { title: t('notes-list-page.column-title'), key: 'title' },
    { title: t('notes-list-page.column-status'), key: 'status' },
    { title: t('notes-list-page.column-owner'), key: 'userId' },
    { title: t('notes-list-page.column-publication'), key: 'publishedAt' },
    { title: t('notes-list-page.column-created-at'), key: 'createdAt' },
    // Reads no field on the row: the cell is the `item.actions` slot below.
    { title: t('notes-list-page.column-actions'), key: 'actions', synthetic: true }
]);

/**
 * What one row's publication reads as, in words.
 *
 * @param note - The row.
 * @returns "Live, first published …", "Withdrawn, first published …" or "Never published".
 */
const publicationText = (note: Note) => {
    const { state, firstPublishedAt } = publicationOf(note);
    return t(`note-publication.${state}`, { date: formatDate(firstPublishedAt) });
};

/**
 * Keeps the filters and page in the URL: a deep link renders filtered, and a reload keeps the view.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: pageCurrent,
    pageSize,
    params: { text: 'string', status: Object.values(NoteStatus), sort: 'string' }
});

/**
 * Search bound to the store's reactive filters and pagination, reporting a failed request as a
 * toast: a list that did not refresh is ambient, not a blocked workflow. `error` (null after a
 * success) tells the table's empty text a failed load from an empty one. A failed refresh keeps its
 * rows; a failed new search has none of its own, and the last one's rows (`isPlaceholder`, which
 * the toolkit keeps on screen meanwhile) are taken off.
 */
const {
    search,
    refetch,
    error: searchError
} = watchNotesSearch({
    // Staff act on these rows: a cached answer is never reused.
    staleTime: 0,
    onError: (error) => notifyErrorMessages(addMessage, error)
});

// A title is searched in the request's language. `refetch`, not `search`: `search` would send words
// typed and not submitted.
watch(locale, () => refetch());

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
 * The columns the API can order by (the contract's `NoteSort` enum); the other headers stay
 * inert rather than reorder one page.
 */
const sortableKeys = sortFieldsOf(NoteSortItem);

/**
 * The header's sort state, kept in `filters.sort` so it travels in the URL and the request.
 */
const { sortBy } = useServerSort({ filters, apply: handleSearch });

/**
 * The row action's own blocked state: delete is the table's only write, behind a confirm dialog
 * that has closed by the time the request answers, so one alert lives above the table.
 */
const {
    message: rowActionError,
    report: reportRowActionError,
    clear: clearRowActionError
} = useBlockingError(() => t('notes-list-page.error-delete'));

/**
 * The confirm → delete → toast pipeline, failing into {@link rowActionError}.
 */
const { runConfirmed } = useRowActions({
    report: reportRowActionError,
    clear: clearRowActionError
});

/**
 * Deletes a note after an explicit confirmation.
 *
 * @param note - The note to delete.
 * @returns A promise settling once the visitor answered and, if they accepted, the delete finished;
 *  a failure blocks the list in place.
 */
const handleDelete = (note: Note) =>
    runConfirmed({
        confirm: t('notes-list-page.confirm-delete', { title: note.title }),
        action: () => deleteNote(note.id),
        success: t('notes-list-page.success-delete')
    });
</script>

<template>
    <div id="notes-list-page">
        <v-card class="mb-6 p-5">
            <form novalidate @submit.prevent="handleSearch">
                <div class="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                    <v-text-field
                        v-model="filters.text"
                        data-test="filter-text"
                        :label="t('notes-list-page.filter-text')"
                        hide-details
                    />
                    <v-select
                        v-model="statusChoice"
                        data-test="filter-status"
                        :label="t('notes-list-page.filter-status')"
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
                    <v-btn
                        v-if="session.can('create', 'Note')"
                        color="secondary"
                        data-test="note-create"
                        :to="routerLinkI18n({ name: 'NoteCreate' })"
                    >
                        <Plus :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('notes-list-page.button-create') }}
                    </v-btn>
                </ListSearchActions>
            </form>
        </v-card>

        <InlineErrorAlert
            :message="rowActionError"
            class="mb-4"
            data-test="notes-list-row-action-error"
        />

        <DataTable
            v-model:sort-by="sortBy"
            :server-sort-keys="sortableKeys"
            :headers="tableHeaders"
            :items="searchError && isPlaceholder ? [] : pageItemList"
            :total="searchError ? undefined : totalItems"
            :caption="t('notes-list-page.table-caption')"
            :loading="loading"
            :loading-text="t('generic.loading-state')"
            :no-data-text="searchError ? t('generic.load-failed') : t('generic.no-data')"
        >
            <template #[`item.status`]="{ item }">
                <v-chip
                    size="small"
                    variant="tonal"
                    :color="statusColor[item.status]"
                    data-test="note-status"
                    :data-status="item.status"
                >
                    {{ t(`note-status.${item.status}`) }}
                </v-chip>
            </template>

            <template #[`item.publishedAt`]="{ item }">
                <span data-test="note-publication">{{ publicationText(item) }}</span>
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
                        :aria-label="t('notes-list-page.button-view-named', { title: item.title })"
                        :to="routerLinkI18n({ name: 'NoteTarget', params: { id: item.id } })"
                    >
                        {{ t('notes-list-page.button-view') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.update"
                        :size="rowActionSize"
                        variant="tonal"
                        color="secondary"
                        data-test="row-edit"
                        :aria-label="t('notes-list-page.button-edit-named', { title: item.title })"
                        :to="routerLinkI18n({ name: 'NoteEdit', params: { id: item.id } })"
                    >
                        {{ t('notes-list-page.button-edit') }}
                    </v-btn>
                    <v-btn
                        v-if="item.actions.delete"
                        :size="rowActionSize"
                        variant="tonal"
                        color="error"
                        data-test="row-delete"
                        :aria-label="
                            t('notes-list-page.button-delete-named', { title: item.title })
                        "
                        :disabled="loading"
                        @click.stop="handleDelete(item)"
                    >
                        {{ t('notes-list-page.button-delete') }}
                    </v-btn>
                </div>
            </template>
        </DataTable>

        <ListPagination v-model="pageCurrent" :length="pageTotal" />
    </div>
</template>
