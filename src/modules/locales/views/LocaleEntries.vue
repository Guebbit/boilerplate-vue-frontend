<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'LocaleEntriesPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Route view: reads `:tag` from the route, drives the toolkit's paginated search over one
 * language's entries, and wraps every write with a refresh of the running app's own dictionary so
 * an edit is visible immediately.
 */
import { computed, ref, watch } from 'vue';
import { useHistoryLink } from '@/kernel/history-link.ts';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { omit } from 'lodash-es';
import {
    ArrowLeft,
    BookOpenText,
    Check,
    Download,
    Plus,
    Search,
    TriangleAlert,
    Upload
} from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { downloadBlob } from '@guebbit/js-toolkit';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import ListEmptyState from '@/ui/molecules/ListEmptyState.vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { refreshRunningLocale } from '@/infrastructure/locale-overrides.ts';
import { useLocalesStore } from '../store.ts';
import { expandEntries } from '../dictionaries.ts';
import { useCellSaves } from '../composables/use-cell-saves.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { absentIs, isAnswered, notifyErrorMessages } from '@/infrastructure/utils/errors.ts';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import EntryFormDialog from '../components/EntryFormDialog.vue';
import EntriesImportDialog from '../components/EntriesImportDialog.vue';
import DataTable from '@/ui/organisms/DataTable.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import type { LocaleEntry } from '@types';
import type { DictionaryRow } from '../dictionaries.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useTouchFriendlySize } from '@/ui/composables/use-touch-friendly-size.ts';
import { useListUrlState } from '@/ui/composables/use-list-url-state.ts';
import { useAmbientError } from '@/infrastructure/utils/use-ambient-error.ts';

/**
 * One language's translation rows: paginated, searched, edited inline.
 *
 * The row is the unit of editing — flat and dotted, exactly as stored — while the nested tree
 * stays the server's business. Keys render disabled because they ARE identity: changing one is a
 * delete plus an add, and the API refuses the shortcut.
 *
 * After every successful write the RUNNING app's dictionary for this language is refreshed from
 * the API, so an admin editing the language they are reading sees their own edit take effect
 * without a reload — the same merge path boot uses, nothing bespoke.
 */
const { t } = useI18n();

/**
 * Current route, read for its params, query and name.
 */
const route = useRoute();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The locales store, held whole: its actions and its `storeToRefs` slice are both read.
 */
const localesStore = useLocalesStore();

/**
 * The locales store's reactive slice: what this build offers, the apps, and the search's
 * filters and page window.
 */
const {
    capabilities,
    apps,
    filters,
    pageItemList,
    isPlaceholder,
    pageCurrent,
    entriesPageTotal,
    loading
} = storeToRefs(localesStore);

/**
 * The language whose rows this page shows, from `/locales/:tag`.
 */
const tag = computed(() => String(route.params.tag));

/**
 * The History link: the audit log filtered on this language (its tag is the record's target).
 * Hidden without `read:AuditLog`, or on a build with no audit log.
 */
const historyTo = useHistoryLink(tag);

/**
 * This language's manifest row, for the header. Absent until the manifest loads.
 */
const capability = computed(() =>
    capabilities.value.find((language) => language.tag === tag.value)
);

/**
 * Row-action button size: `small` on desktop, Vuetify's bigger default below `sm`, where a tap
 * replaces a click and `small` misses the WCAG touch-target recommendation.
 */
const rowActionSize = useTouchFriendlySize();

/**
 * Whether the "add entry" dialog is open.
 */
const entryFormOpen = ref(false);

/**
 * The add-entry dialog, reached for its `applyServerErrors` when a save names a field.
 */
const entryDialog = ref<{
    applyServerErrors: (error: unknown, options: { onUnmapped: () => void }) => boolean;
}>();

/**
 * The add-entry dialog's own blocked state — the form already validated clean, so anything here
 * is a save failure the dialog stays open for, rendered through its `error` slot.
 */
const { message: addError, report: reportAddError, clear: clearAddError } = useBlockingError();

// A stale failure from a canceled attempt must not greet the next open.
watch(entryFormOpen, (open) => {
    if (open) clearAddError();
});

/**
 * Whether the import dialog is open.
 */
const importOpen = ref(false);

/**
 * The import dialog's own blocked state — the JSON already parsed clean, so anything here is a
 * save failure the dialog stays open for, rendered through its `error` slot.
 */
const {
    message: importError,
    type: importErrorType,
    report: reportImportError,
    clear: clearImportError
} = useBlockingError();

// A stale failure from a canceled attempt must not greet the next open.
watch(importOpen, (open) => {
    if (open) clearImportError();
});

/**
 * Local draft per row id, so a blur can tell "changed" from "clicked through".
 */
const drafts = ref<Record<string, string>>({});

/**
 * Every row a value was typed into, as it was then and as each write answered: the row to save when
 * it is no longer on the page (another page, a filter, or a language left behind).
 */
const rows = new Map<string, LocaleEntry>();

/**
 * One write per row at a time; a save asked meanwhile runs after it.
 */
const saves = useCellSaves();

/**
 * Who is signed in: a forced sign-out is not a leave the person chose, so it never asks.
 */
const session = useSessionStore();

/**
 * Row ids whose last save just landed; the check mark beside the field, cleared after a beat.
 */
const savedRows = ref<Record<string, true>>({});

/**
 * The "every app" choice of the app select.
 */
const ANY_APP = '';

/**
 * The app filter's options: an "every app" sentinel plus the registry.
 */
const appFilterOptions = computed(() => [
    /*
     * A real empty-string value, NOT `undefined`: Vuetify reads an item with no value as
     * "use the title", and the page then sent the title itself to the API.
     */
    { value: ANY_APP, title: t('locale-entries-page.filter-app-all') },
    ...apps.value.map(({ id, label }) => ({ value: id, title: `${label} (${id})` }))
]);

/**
 * The select's model: the sentinel on screen, `undefined` — no filter — in the store.
 */
const appChoice = computed({
    get: () => filters.value.app ?? ANY_APP,
    set: (choice: string) => {
        filters.value.app = choice === ANY_APP ? undefined : choice;
    }
});

/**
 * Keeps the text and app filters and the page in the URL. Runs before the tag is put into the
 * filters below, because a link that names a filter replaces the whole filter object.
 */
const { sync: syncUrl } = useListUrlState({
    filters,
    page: pageCurrent,
    params: { text: 'string', app: 'string' }
});

/*
 * The tag rides INSIDE the filters so the search cache keys on it — see the store. Immediate,
 * because the first search must not fire before the tag is in place.
 */
// eslint-disable-next-line vue/no-ref-object-reactivity-loss -- a seed: the watch on `tag` below keeps it current
filters.value.tag = tag.value;

/**
 * Search function bound to the store's reactive filters and pagination, and its last failure (null
 * after a success): with no rows to show, the page says so instead of "no entries yet".
 */
const { search, error: searchError } = localesStore.watchSearchEntries({
    // Staff act on these rows: a cached answer is never reused.
    staleTime: 0,
    onError: (error) => notifyErrorMessages(addMessage, error)
});

/**
 * The rows of the search on screen: none while a new one has failed, so the last one's (another
 * filter, another language) do not stay under it. A failed refresh keeps its own.
 */
const shownRows = computed(() =>
    searchError.value && isPlaceholder.value ? [] : pageItemList.value
);

/**
 * Whether the page has nothing to show because the search failed: with rows on screen a failed
 * refresh keeps them (and toasts); with none, "no entries yet" would be a lie.
 */
const loadFailed = computed(
    () => Boolean(searchError.value) && !loading.value && shownRows.value.length === 0
);

watch(tag, (nextTag) => {
    filters.value.tag = nextTag;
    pageCurrent.value = 1;
    drafts.value = {};
    rows.clear();
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- search is the toolkit's watch-search: its onError handler reports a failure
    void search();
});

/**
 * Toasts a background read's failure; these reads have no form to host an inline error.
 */
const onAmbientError = useAmbientError();

/**
 * Reads the language again after a write nobody answered (no response, or a proxy's 502 or 504):
 * it may have been done, and its count and revision moved. Not awaited, so no button is held
 * longer; a page that was left has no line to show, and reads nothing.
 *
 * @param error - The write's rejection.
 * @param language - The written language's tag.
 */
const rereadIfUnanswered = (error: unknown, language: string) => {
    if (saves.isGone()) return;
    if (!isAnswered(error) || absentIs(error, 502, 504))
        localesStore.fetchLanguage(language).catch(onAmbientError);
};

/**
 * The header needs this one language (not the whole manifest) and the selects the registry;
 * harmless when the list page already loaded them. Again whenever the route names another tag.
 */
watch(tag, (next) => localesStore.fetchLanguage(next).catch(onAmbientError), { immediate: true });
// Likewise for the app registry.
if (apps.value.length === 0) localesStore.fetchApps().catch(onAmbientError);

/**
 * Applies the text/app filters, returning to the first page.
 */
const handleSearch = () => {
    pageCurrent.value = 1;
    syncUrl();
    return search();
};

/**
 * Whether the add-entry dialog's own save is in flight.
 */
const addingEntry = ref(false);

/**
 * Adds one entry from the "add entry" dialog, then refreshes the page and the running app.
 *
 * @param fields - The dialog's own validated fields.
 * @returns A promise resolving once the write settles; a failure blocks the dialog in place
 *  ({@link addError}) rather than closing it.
 */
const handleAdd = (fields: { app: string; key: string; value: string }) => {
    clearAddError();
    const { app, ...entry } = fields;
    addingEntry.value = true;
    return localesStore
        .addEntry(tag.value, app, entry)
        .finally(() => {
            addingEntry.value = false;
        })
        .then(() => {
            entryFormOpen.value = false;
            addMessage(t('locale-entries-page.success-add'));
            return Promise.all([search(true), refreshRunningLocale(tag.value)]);
        })
        .catch((error: unknown) => {
            rereadIfUnanswered(error, tag.value);
            // A duplicate key names its field; anything else blocks the dialog.
            if (entryDialog.value)
                entryDialog.value.applyServerErrors(error, {
                    onUnmapped: () => reportAddError(error)
                });
            else reportAddError(error);
        });
};

/**
 * Columns of the entries table.
 *
 * @returns The localized headers, re-translated on locale change.
 */
const tableHeaders = computed<CoreDataTableHeader<LocaleEntry>[]>(() => [
    { title: t('locale-entries-page.column-app'), key: 'app' },
    { title: t('locale-entries-page.column-key'), key: 'key' },
    { title: t('locale-entries-page.column-value'), key: 'value', width: '40%' },
    { title: t('locale-entries-page.column-updated-at'), key: 'updatedAt' },
    // Reads no field on the row: the cell is the `item.actions` slot below.
    { title: t('locale-entries-page.column-actions'), key: 'actions', synthetic: true }
]);

/**
 * The row writes' own blocked state — an inline value edit and a confirmed delete alike, since
 * both are writes with no per-row slot of their own to host an alert; the table keeps working
 * either way, so one alert above it is where a failure belongs. The list's own search stays a
 * toast (ambient) — see docs/understand/request-flow.md.
 */
const {
    message: rowActionError,
    report: reportRowActionError,
    clear: clearRowActionError
} = useBlockingError();

/**
 * Records a keystroke in one row's value. A text equal to the stored one is no draft, unless a
 * save of the row is on its way: the stored text is then about to change, and the typed-back text
 * is the newer one.
 *
 * @param item - The row as the page shows it.
 * @param text - What the field holds now.
 */
const handleValueInput = (item: LocaleEntry, text: string) => {
    rows.set(item.id, item);
    if (text === item.value && !saves.running.has(item.id))
        drafts.value = omit(drafts.value, item.id);
    else drafts.value[item.id] = text;
};

/**
 * Writes what one row holds now: reads the draft and the row afresh, so a repeat after another save
 * sees what that save left. Nothing to write writes nothing.
 *
 * The write names the entry's own language, never the page's: a save that waited may run after
 * the viewer left for another one.
 */
const writeRow = (id: string): Promise<unknown> => {
    const entry = pageItemList.value.find((item) => item.id === id) ?? rows.get(id);
    const draft = drafts.value[id] as string | undefined;
    if (!entry || draft === undefined || draft === entry.value) return Promise.resolve();
    return localesStore.editEntry(entry.locale, entry.app, entry.id, draft).then((saved) => {
        // The store answers nothing only for a write it did not make.
        if (!saved) return;
        rows.set(id, saved);
        if (drafts.value[id] === draft) drafts.value = omit(drafts.value, id);
        // Feedback on the row, not a toast: ten edits in a row would be ten toasts.
        savedRows.value[id] = true;
        setTimeout(() => {
            savedRows.value = omit(savedRows.value, id);
        }, 1500);
        return refreshRunningLocale(saved.locale);
    });
};

/**
 * Saves one row's value on blur or Enter — if it actually changed.
 *
 * @param id - The row.
 * @returns Nothing; success shows on the row, a failure blocks the list in place
 *  ({@link rowActionError}). A save asked while one of the row travels waits for it.
 */
const handleValueBlur = (id: string) => {
    const entry = pageItemList.value.find((item) => item.id === id) ?? rows.get(id);
    const draft = drafts.value[id] as string | undefined;
    // While a save runs the stored text is the OLD one, so "same as stored" proves nothing.
    if (!entry || draft === undefined || (draft === entry.value && !saves.running.has(id))) return;
    clearRowActionError();
    return saves.save(id, {
        write: () => writeRow(id),
        again: () => writeRow(id),
        onFailure: (error) => {
            rereadIfUnanswered(error, entry.locale);
            // With the page gone no list is left to block: the toast has to name the row.
            reportRowActionError(
                error,
                saves.isGone()
                    ? t('locale-entries-page.error-save-named', { key: entry.key })
                    : undefined
            );
        }
    });
};

/**
 * Whether any row holds text that is not stored yet. A draft here always differs from its row, or
 * its save is running; emptied text counts, this page saves it.
 */
const hasUnsaved = computed(() => Object.keys(drafts.value).length > 0);

/**
 * The in-app leave's step: blurs the value field being typed in (the blur saves it at once), then
 * answers whether some text is unsaved and nothing is saving it. A failed row, or one retrying
 * after a failure, is the question; a first save is not.
 */
const commitFocused = () => {
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && focused.closest('[data-test=entry-value-field]'))
        focused.blur();
    return Object.keys(drafts.value).some((id) => !saves.isSettling(id));
};

/**
 * A link or Back saves the focused row and leaves; it asks only about text nothing is saving, so
 * the question never costs the text it asks about. A tab close asks about all of it.
 */
useLeaveGuard(hasUnsaved, () => session.isAuth, commitFocused);

/**
 * Confirms, then removes one entry and refreshes the page and the running app.
 *
 * @param entry - The row to remove.
 * @returns A promise settling once the viewer has answered and, if they accepted, the removal
 *  has finished; a failure blocks the list in place ({@link rowActionError}).
 */
const handleDelete = singleFlight((entry: LocaleEntry) => {
    return useDialogStore()
        .confirm({
            message: t('locale-entries-page.confirm-delete-entry', { key: entry.key }),
            color: 'error'
        })
        .then((accepted) => {
            if (!accepted) return;
            clearRowActionError();
            return localesStore
                .removeEntry(tag.value, entry.app, entry.id)
                .then(() => {
                    drafts.value = omit(drafts.value, entry.id);
                    addMessage(t('locale-entries-page.success-delete'));
                    return Promise.all([search(true), refreshRunningLocale(tag.value)]);
                })
                .catch((error: unknown) => {
                    rereadIfUnanswered(error, tag.value);
                    reportRowActionError(error);
                });
        });
});

/**
 * Whether the import's own write is in flight; the reads that follow it are not.
 */
const importing = ref(false);

/**
 * Runs the import dialog's batch, then refreshes the page, the manifest and the running app.
 *
 * @param payload - The dialog's own confirmed mode, destination app and parsed rows.
 * @returns A promise resolving once the write settles; a failure blocks the dialog in place
 *  ({@link importError}) rather than closing it.
 */
const handleImport = (payload: {
    mode: 'merge' | 'replace';
    app: string;
    entries: DictionaryRow[];
}) => {
    clearImportError();
    importing.value = true;
    return localesStore
        .importEntries(tag.value, payload.mode, payload.app, payload.entries)
        .finally(() => {
            importing.value = false;
        })
        .then((result) => {
            importOpen.value = false;
            addMessage(t('locale-entries-page.success-import', { ...result }));
            /*
             * The contract's own assertion: a merge never deletes. A non-zero `removed` here
             * means the wrong operation ran, which is worth shouting about, not hiding.
             */
            if (payload.mode === 'merge' && result?.removed)
                addMessage(t('locale-entries-page.error-merge-removed'));
            // A replace deleted every row of the app that was not sent: their drafts have no row left.
            if (payload.mode === 'replace') {
                const sent = new Set(payload.entries.map(({ key }) => key));
                for (const [id, row] of rows)
                    if (row.app === payload.app && !sent.has(row.key))
                        drafts.value = omit(drafts.value, id);
            }
            return Promise.all([
                search(true),
                localesStore.fetchLanguage(tag.value),
                refreshRunningLocale(tag.value)
            ]);
        })
        .catch((error: unknown) => {
            rereadIfUnanswered(error, tag.value);
            reportImportError(error);
        });
};

/**
 * The export button's own blocked state — one dedicated control, so a failure blocks it in place
 * rather than joining the toast queue.
 */
const {
    message: exportError,
    report: reportExportError,
    clear: clearExportError
} = useBlockingError();

/**
 * Saves rows as one nested JSON file.
 *
 * @param name - The file's name.
 * @param entries - The rows it holds.
 */
const saveDictionary = (name: string, entries: LocaleEntry[]) => {
    const json = JSON.stringify(expandEntries(entries), undefined, 4);
    downloadBlob(new Blob([json], { type: 'application/json' }), name);
};

/**
 * Downloads the whole language as nested JSON, paged to completion, one file per app: an import
 * writes one app, and the same key in two apps is two unrelated strings. No rows: one `{}` file.
 *
 * Reads the entries collection rather than the messages route, which is `app`-only and invisible
 * for an inactive language; an export carries what is STORED.
 *
 * @returns Nothing; a failure blocks the button in place ({@link exportError}).
 */
const handleExport = () => {
    clearExportError();
    return localesStore
        .fetchAllEntries(tag.value)
        .then((allEntries) => {
            const rows = allEntries ?? [];
            const apps = new Set(rows.map(({ app }) => app));
            if (apps.size === 0) saveDictionary(`${tag.value}.json`, []);
            for (const app of apps)
                saveDictionary(
                    `${tag.value}.${app}.json`,
                    rows.filter((row) => row.app === app)
                );
        })
        .catch((error: unknown) => reportExportError(error));
};
</script>

<template>
    <div id="locale-entries-page">
        <div class="mb-4 flex flex-wrap items-center gap-3">
            <v-btn
                variant="text"
                data-test="back-link"
                :to="routerLinkI18n({ name: 'LocalesList' })"
            >
                <ArrowLeft :size="16" class="mr-1" aria-hidden="true" />
                {{ t('locale-entries-page.back') }}
            </v-btn>
            <div v-if="capability" class="flex flex-wrap items-baseline gap-2">
                <span class="font-mono text-lg font-semibold">{{ capability.tag }}</span>
                <span :dir="capability.direction">{{ capability.nativeName }}</span>
                <span class="text-sm opacity-muted" role="status">
                    {{
                        t(
                            'locale-entries-page.meta-entries',
                            { count: capability.entryCount },
                            capability.entryCount
                        )
                    }}
                    ·
                    {{ t('locale-entries-page.meta-revision', { revision: capability.revision }) }}
                </span>
            </div>
            <v-spacer />
            <v-btn
                variant="text"
                data-test="dictionary-link-header"
                :to="routerLinkI18n({ name: 'LocalesDictionary' })"
            >
                <BookOpenText :size="16" class="mr-1" aria-hidden="true" />
                {{ t('locale-entries-page.button-dictionary') }}
            </v-btn>
            <v-btn v-if="historyTo" variant="text" data-test="locale-history" :to="historyTo">
                {{ t('generic.button-history') }}
            </v-btn>
            <v-btn variant="tonal" data-test="entries-export" @click="handleExport">
                <Download :size="16" class="mr-1" aria-hidden="true" />
                {{ t('locale-entries-page.button-export') }}
            </v-btn>
            <v-btn variant="tonal" data-test="entries-import-open" @click="importOpen = true">
                <Upload :size="16" class="mr-1" aria-hidden="true" />
                {{ t('locale-entries-page.button-import') }}
            </v-btn>
            <v-btn color="primary" data-test="entry-create" @click="entryFormOpen = true">
                <Plus :size="16" class="mr-1" aria-hidden="true" />
                {{ t('locale-entries-page.button-add') }}
            </v-btn>
        </div>

        <InlineErrorAlert :message="exportError" class="mb-4" data-test="entries-export-error" />

        <v-card class="mb-6 p-5" variant="flat" border>
            <form novalidate @submit.prevent="handleSearch">
                <div class="flex flex-wrap items-center gap-3">
                    <v-text-field
                        v-model="filters.text"
                        :label="t('locale-entries-page.filter-text')"
                        hide-details
                        class="w-full sm:w-auto sm:min-w-64"
                        data-test="entries-filter-text"
                    />
                    <v-select
                        v-model="appChoice"
                        :items="appFilterOptions"
                        :label="t('locale-entries-page.filter-app')"
                        hide-details
                        class="max-w-64"
                        data-test="entries-filter-app"
                    />
                    <v-btn type="submit" color="primary">
                        <Search :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('generic.search') }}
                    </v-btn>
                </div>
            </form>
        </v-card>

        <InlineErrorAlert
            :message="rowActionError"
            class="mb-4"
            data-test="entries-row-action-error"
        />

        <ListEmptyState
            v-if="loadFailed"
            :title="t('locale-entries-page.load-failed')"
            :icon="TriangleAlert"
            data-test="entries-load-failed"
        >
            <template #actions>
                <v-btn variant="tonal" data-test="entries-load-retry" @click="search(true)">
                    {{ t('generic.retry') }}
                </v-btn>
            </template>
        </ListEmptyState>
        <v-empty-state
            v-else-if="!loading && shownRows.length === 0"
            :title="t('locale-entries-page.empty')"
            :text="t('locale-entries-page.empty-hint')"
            data-test="entries-empty"
        >
            <template #actions>
                <!--
                    Only the EDITED rows live here. Every key the app and the API actually use,
                    edited or not, is the dictionary board's job — and the answer to "where are
                    the other keys?".
                -->
                <v-btn
                    variant="tonal"
                    data-test="dictionary-link"
                    :to="routerLinkI18n({ name: 'LocalesDictionary' })"
                >
                    <BookOpenText :size="16" class="mr-1" aria-hidden="true" />
                    {{ t('locale-entries-page.button-dictionary') }}
                </v-btn>
            </template>
        </v-empty-state>

        <DataTable
            v-else
            :headers="tableHeaders"
            :items="shownRows"
            :caption="t('locale-entries-page.table-caption', { tag })"
            :loading="loading"
            :loading-text="t('generic.loading-state')"
            :no-data-text="t('generic.no-data')"
        >
            <template #[`item.app`]="{ item }">
                <v-chip
                    size="small"
                    variant="tonal"
                    :color="item.app === localesStore.backendApp ? 'tertiary' : 'secondary'"
                >
                    {{ localesStore.appLabel(item.app) }}
                </v-chip>
            </template>

            <template #[`header.key`]="{ column }">
                <div class="flex flex-col">
                    <span>{{ column.title }}</span>
                    <!-- Visible, not a tooltip: a finger cannot hover, a reader gets it in the header. -->
                    <span class="text-xs font-normal">
                        {{ t('locale-entries-page.key-immutable') }}
                    </span>
                </div>
            </template>

            <template #[`item.key`]="{ item }">
                <span class="font-mono text-sm" translate="no">{{ item.key }}</span>
            </template>

            <template #[`item.value`]="{ item }">
                <v-text-field
                    :model-value="drafts[item.id] ?? item.value"
                    :aria-label="t('locale-entries-page.value-field-label', { key: item.key })"
                    density="compact"
                    hide-details
                    data-test="entry-value-field"
                    @update:model-value="(text: string) => handleValueInput(item, text)"
                    @blur="handleValueBlur(item.id)"
                    @keydown.enter.prevent="handleValueBlur(item.id)"
                >
                    <template v-if="savedRows[item.id]" #append-inner>
                        <Check
                            :size="16"
                            class="text-success"
                            data-test="entry-saved"
                            role="img"
                            :aria-label="t('locale-entries-page.success-edit')"
                        />
                    </template>
                </v-text-field>
            </template>

            <template #[`item.updatedAt`]="{ item }">
                <span class="text-sm">{{ formatDateTime(item.updatedAt) }}</span>
            </template>

            <template #[`item.actions`]="{ item }">
                <v-btn
                    :size="rowActionSize"
                    variant="tonal"
                    color="error"
                    data-test="entry-delete"
                    :aria-label="t('locale-entries-page.button-delete-named', { key: item.key })"
                    :disabled="loading"
                    @click="handleDelete(item)"
                >
                    {{ t('locale-entries-page.button-delete') }}
                </v-btn>
            </template>
        </DataTable>

        <ListPagination
            v-model="pageCurrent"
            :length="entriesPageTotal"
            :aria-label="t('locale-entries-page.pagination-label')"
        />

        <EntryFormDialog
            ref="entryDialog"
            v-model="entryFormOpen"
            :apps="apps"
            :initial-app="filters.app"
            :saving="addingEntry"
            @save="handleAdd"
        >
            <template #error>
                <InlineErrorAlert :message="addError" data-test="entry-form-error" />
            </template>
        </EntryFormDialog>
        <EntriesImportDialog
            v-model="importOpen"
            :apps="apps"
            :initial-app="filters.app"
            :saving="importing"
            @import="handleImport"
        >
            <template #error>
                <InlineErrorAlert
                    :message="importError"
                    :type="importErrorType"
                    data-test="entries-import-error"
                />
            </template>
        </EntriesImportDialog>
    </div>
</template>
