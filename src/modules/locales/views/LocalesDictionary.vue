<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'LocalesDictionaryPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Route view: client-side paginated, debounced-filtered board over every key across every
 * language, delegating the three-source read model to `useDictionaryAggregation` and per-cell
 * writes to `useDictionaryCellEditor` — this file owns only filtering, paging and the "add key"
 * flow.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { debounce } from 'lodash-es';
import {
    ArrowLeft,
    Check,
    CircleAlert,
    FileText,
    Pencil,
    Plus,
    Search,
    TriangleAlert
} from 'lucide-vue-next';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import ListEmptyState from '@/ui/molecules/ListEmptyState.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useLocalesStore } from '../store.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { absentIs, isAnswered } from '@/infrastructure/utils/errors.ts';
import LanguageFormDialog from '../components/LanguageFormDialog.vue';
import DataTable from '@/ui/organisms/DataTable.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import type { CoreDataTableHeader } from '@/ui/organisms/data-table-headers.ts';
import { useDictionaryAggregation } from '../composables/use-dictionary-aggregation.ts';
import { useDictionaryCellEditor } from '../composables/use-dictionary-cell-editor.ts';
import type { Language } from '@types';

/**
 * The dictionary board: every key down the side, every language across the top, one cell each.
 *
 * EVERY key — not only the edited ones. The rows are the union of what the dictionaries actually
 * contain: for THIS frontend's app, the keys it bundles (shared file plus every module's
 * slice); for the backend app, the keys the API's deployed files declare; for any other app
 * — another client this API serves — nothing but what is stored, because its files live in a
 * repository this build cannot see; plus, in every app, whatever has been stored as an entry.
 * The entries page lists edits; this page lists the language.
 *
 * A cell is one of three things, and looks like it:
 *   - an ENTRY — a stored override, shown as the field's value;
 *   - a BASELINE — the bundled or deployed text nobody has overridden, shown as a marked
 *     placeholder, so a translator sees what they would be replacing;
 *   - MISSING — neither, which is the gap the header counts and the toggle isolates.
 *
 * Writing a cell creates, edits or removes the entry; nothing here ever writes a baseline — the
 * files are a deploy, not a form. A language this build does not bundle has no baseline at all
 * in this frontend's app, so every key is missing there until translated — which is exactly
 * the work queue a new language is.
 *
 * Paged client-side. A whole language is a few hundred rows at most and the export already pages
 * it to completion, so this reuses that read per language rather than inventing a matrix endpoint
 * the contract does not have.
 *
 * Three concerns share one board and interlock through it: filtering/pagination (below), per-cell
 * writes (`useDictionaryCellEditor`), and the three-source aggregation both of those read through
 * (`useDictionaryAggregation`) — entries, the API's baseline, this build's bundled baseline, and
 * keys added but not yet saved. Splitting further than that would cut along a shared computed
 * property rather than a real seam.
 */
const { t } = useI18n();

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The locales store, held whole: its actions and its `storeToRefs` slice are both read.
 */
const localesStore = useLocalesStore();

/**
 * Rows per page of the board.
 */
const PAGE_SIZE = 25;

/**
 * Whose dictionary the board shows; a key lives in exactly one app. This build's own by default.
 */
const app = ref(localesStore.ownApp);

/**
 * The dictionary board's aggregated rows and the state behind them.
 */
const {
    loading,
    appKind,
    hasBaseline,
    languages,
    appOptions,
    allKeys,
    missingByTag,
    entryAt,
    baselineAt,
    isMissing,
    cellState,
    loadFailed,
    loadBoard,
    loadLanguage,
    putEntry,
    dropEntry,
    afterWrite,
    addPendingKey,
    resetPendingKeys
} = useDictionaryAggregation(app);

/**
 * Per-cell editing: what is being edited, and the writes that commit it.
 */
const {
    drafts,
    savedCells,
    cellErrors,
    quotedWords,
    boardElement,
    cellId,
    handleCellBlur,
    handleCellClear,
    handleCellEnter,
    handleCellInput,
    handleBoardFocusin,
    hasUnsaved,
    commitFocused
} = useDictionaryCellEditor({ app, entryAt, afterWrite, putEntry, dropEntry });

/**
 * Who is signed in: a forced sign-out is not a leave the person chose, so it never asks.
 */
const session = useSessionStore();

/**
 * A link or Back saves the focused cell and leaves; it asks only about text nothing is saving, so
 * the question never costs the text it asks about. A tab close asks about all of it.
 */
useLeaveGuard(hasUnsaved, () => session.isAuth, commitFocused);

/**
 * Client-side text filter over keys and values.
 */
const filterText = ref('');

/**
 * The filter the board is actually drawn from, a short beat behind {@link filterText}.
 *
 * The two are separate refs because the board is expensive to redraw — `filteredKeys` walks every
 * key across every language, and the page renders a field per cell — so filtering on the raw
 * keystroke makes the field itself stutter. Waiting for a Search press would also fix it, and is a
 * strange thing to ask of a filter that never leaves the browser: there is no request to spare,
 * only frames.
 *
 * Debouncing spends those frames instead of the interaction. The Search button still works and
 * still applies immediately — see {@link handleSearch} — for someone who types and reaches for it
 * faster than the delay.
 */
const appliedFilter = ref('');

/**
 * Show only the keys at least one language is missing.
 */
const incompleteOnly = ref(false);

/**
 * The board's current page.
 */
const pageCurrent = ref(1);

/**
 * The "add key" field's draft, cleared once the key is added.
 */
const newKey = ref('');

/**
 * Whether the "create language" dialog is open.
 */
const languageFormOpen = ref(false);

/**
 * The language dialog, reached for its `applyServerErrors` when a save names a field.
 */
const languageDialog = ref<{
    applyServerErrors: (error: unknown, options: { onUnmapped: () => void }) => boolean;
}>();

/**
 * The create-language dialog's own blocked state — the form already validated clean, so anything
 * here is a save failure the dialog stays open for, rendered through its `error` slot.
 */
const {
    message: createLanguageError,
    report: reportCreateLanguageError,
    clear: clearCreateLanguageError
} = useBlockingError();

// A stale failure from a canceled attempt must not greet the next open.
watch(languageFormOpen, (open) => {
    if (open) clearCreateLanguageError();
});

/**
 * The keys matching the filters: text across key and values, and the incomplete-only toggle.
 */
const filteredKeys = computed(() => {
    const needle = appliedFilter.value.trim().toLowerCase();
    return allKeys.value.filter((key) => {
        if (
            incompleteOnly.value &&
            languages.value.every((language) => !isMissing(language.tag, key))
        )
            return false;
        if (needle === '') return true;
        return (
            key.toLowerCase().includes(needle) ||
            languages.value.some((language) =>
                (entryAt(language.tag, key)?.value ?? baselineAt(language.tag, key))
                    ?.toLowerCase()
                    .includes(needle)
            )
        );
    });
});

/**
 * How many pages {@link filteredKeys} spans, at least one even when it is empty.
 */
const pageTotal = computed(() => Math.max(1, Math.ceil(filteredKeys.value.length / PAGE_SIZE)));

/**
 * Rows of the current page. The row object carries the key only; cells read the index.
 */
const pageRows = computed(() =>
    filteredKeys.value
        .slice((pageCurrent.value - 1) * PAGE_SIZE, pageCurrent.value * PAGE_SIZE)
        .map((key) => ({ key }))
);

/**
 * Width of the pinned key column. One value for width, min and max, so the column never flexes and
 * the focus correction knows how much of the left edge it covers.
 */
const KEY_COLUMN_WIDTH = '12rem';

/**
 * Columns of the board: the key column plus one synthetic column per language.
 */
const tableHeaders = computed<CoreDataTableHeader<{ key: string }>[]>(() => [
    {
        title: t('locales-dictionary-page.column-key'),
        key: 'key',
        fixed: 'start',
        width: KEY_COLUMN_WIDTH,
        minWidth: KEY_COLUMN_WIDTH,
        maxWidth: KEY_COLUMN_WIDTH
    },
    ...languages.value.map((language) => ({
        title: `${language.nativeName} (${language.tag})`,
        key: language.tag,
        synthetic: true as const
    }))
]);

/**
 * Draws the baseline's placeholder at the theme's medium emphasis instead of Vuetify's disabled
 * opacity (0.38, under AA on this surface): the baseline is text the translator has to read.
 */
const BASELINE_PLACEHOLDER_CLASS = '[--v-disabled-opacity:var(--v-medium-emphasis-opacity)]';

/**
 * What each cell state shows through props: the baseline is a tinted fill, the missing cell a red
 * outline. An entry keeps the field's default look.
 */
const CELL_STATE_PROPS = {
    entry: {},
    baseline: { variant: 'filled' },
    missing: { baseColor: 'error' }
} as const;

/**
 * The icon each non-entry state carries in the field, so the state is not colour alone.
 */
const CELL_STATE_ICONS = { entry: undefined, baseline: FileText, missing: CircleAlert } as const;

/**
 * The sentence that names a cell, by its state.
 */
const CELL_NAME_KEYS = {
    entry: 'locales-dictionary-page.cell-label',
    baseline: 'locales-dictionary-page.cell-label-baseline',
    missing: 'locales-dictionary-page.cell-label-missing'
} as const;

/**
 * The id of the element that names one cell. Encoded: a key may hold a space, and
 * `aria-labelledby` reads a space as the start of a second id.
 */
const cellNameId = (tag: string, key: string) =>
    `cell-name-${encodeURIComponent(cellId(tag, key))}`;

/**
 * The Vuetify props one cell gets from its state.
 *
 * @param tag - The cell's language.
 * @returns The state-keyed props, plus the clear button for an entry.
 */
const cellFieldProps = (tag: string, key: string) => ({
    ...CELL_STATE_PROPS[cellState(tag, key)],
    clearable: cellState(tag, key) === 'entry'
});

/**
 * Puts the typed text on the board and returns to the first page, which the new list redefines.
 */
const applyFilter = () => {
    appliedFilter.value = filterText.value;
    pageCurrent.value = 1;
};

/**
 * Long enough that a whole word is one redraw rather than six, short enough to still read as the
 * board following the typing.
 */
const FILTER_DEBOUNCE_MS = 250;

/**
 * The debounced filter apply the field's own typing drives.
 *
 * lodash-es `debounce(fn, wait)` fires trailing-edge by default — after typing stops for
 * {@link FILTER_DEBOUNCE_MS}, not on every keystroke — which is what a "stopped typing" filter wants.
 */
const applyFilterSoon = debounce(applyFilter, FILTER_DEBOUNCE_MS);

watch(filterText, () => applyFilterSoon());

// A filter left in flight when the page goes has nowhere to land.
onBeforeUnmount(() => applyFilterSoon.cancel());

/**
 * Submitting the filter form applies what is typed AT ONCE, cancelling the pending debounce —
 * otherwise the queued call would fire straight after and apply the same value a second time.
 */
const handleSearch = () => {
    applyFilterSoon.cancel();
    applyFilter();
};

/**
 * Adds a row to the board. Nothing is written: the key only exists once a cell is filled, which
 * is also how the API sees it — there is no "key" record, only entries that happen to share one.
 */
const handleAddKey = () => {
    const key = newKey.value.trim();
    if (key === '') return;
    if (allKeys.value.includes(key)) {
        addMessage(t('locales-dictionary-page.error-key-exists'));
        return;
    }
    addPendingKey(key);
    newKey.value = '';
    appliedFilter.value = '';
    filterText.value = '';
    incompleteOnly.value = false;
    /*
     * Clearing `filterText` schedules a debounced apply like any other edit would, and that one
     * would land 250ms from now and reset `pageCurrent` — undoing the page this function is about
     * to compute, so the new row would scroll away from the cursor just placed in it.
     */
    applyFilterSoon.cancel();
    // Land on the page the new row sorted into, so the translator sees where to type.
    pageCurrent.value = Math.floor(allKeys.value.indexOf(key) / PAGE_SIZE) + 1;
    // And put the cursor there: the page moved under them, and the row is the reason it did.
    return nextTick().then(() => {
        boardElement.value
            ?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"] input`)
            ?.focus();
    });
};

/**
 * Whether the create-language dialog's own save is in flight.
 */
const creatingLanguage = ref(false);

/**
 * Creates a language from the dialog, then loads its column onto the board.
 *
 * @param fields - The dialog's own validated fields.
 * @returns A promise resolving once the write settles; a failure blocks the dialog in place
 *  ({@link createLanguageError}) rather than closing it.
 */
const handleCreateLanguage = (fields: {
    tag: string;
    name: string;
    nativeName: string;
    direction: Language['direction'];
    active: boolean;
}) => {
    clearCreateLanguageError();
    creatingLanguage.value = true;
    return localesStore
        .createLanguage(fields)
        .finally(() => {
            creatingLanguage.value = false;
        })
        .then(() => {
            languageFormOpen.value = false;
            addMessage(t('locales-dictionary-page.success-language'));
            return loadLanguage(fields.tag);
        })
        .catch((error: unknown) => {
            // Nobody answered (no response, or a proxy's 502 or 504): the language may exist. The
            // whole board is read, or its new column would show every word as missing.
            if (!isAnswered(error) || absentIs(error, 502, 504))
                // eslint-disable-next-line @typescript-eslint/no-floating-promises -- loadBoard toasts its own failure
                void loadBoard();
            // A duplicate tag names its field; anything else blocks the dialog.
            if (languageDialog.value)
                languageDialog.value.applyServerErrors(error, {
                    onUnmapped: () => reportCreateLanguageError(error)
                });
            else reportCreateLanguageError(error);
        });
};

// An app switch is a different board: different keys, different page count, stale drafts.
watch(app, () => {
    pageCurrent.value = 1;
    drafts.value = {};
    resetPendingKeys();
});

// The toggle narrows the list; a page that no longer exists would render empty.
watch(incompleteOnly, () => {
    pageCurrent.value = 1;
});

onMounted(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- loadBoard toasts its own failure
    void loadBoard();
});
</script>

<template>
    <div id="locales-dictionary-page">
        <div class="mb-4 flex flex-wrap items-center gap-3">
            <v-btn
                variant="text"
                data-test="back-link"
                :to="routerLinkI18n({ name: 'LocalesList' })"
            >
                <ArrowLeft :size="16" class="mr-1" aria-hidden="true" />
                {{ t('locales-dictionary-page.back') }}
            </v-btn>
            <p class="max-w-2xl text-sm opacity-muted">{{ t('locales-dictionary-page.intro') }}</p>
            <v-spacer />
            <span class="text-sm opacity-muted" role="status" data-test="dictionary-key-count">
                {{
                    t(
                        'locales-dictionary-page.meta-keys',
                        { count: filteredKeys.length },
                        filteredKeys.length
                    )
                }}
            </span>
            <v-btn color="secondary" data-test="language-create" @click="languageFormOpen = true">
                <Plus :size="16" class="mr-1" aria-hidden="true" />
                {{ t('locales-dictionary-page.button-add-language') }}
            </v-btn>
        </div>

        <v-card class="mb-6 p-5" variant="flat" border>
            <form novalidate @submit.prevent="handleSearch">
                <div class="flex flex-wrap items-center gap-3">
                    <v-text-field
                        v-model="filterText"
                        :label="t('locales-dictionary-page.filter-text')"
                        maxlength="200"
                        hide-details
                        class="w-full sm:w-auto sm:min-w-64"
                        data-test="dictionary-filter-text"
                    />
                    <v-select
                        v-model="app"
                        :items="appOptions"
                        :label="t('locales-dictionary-page.filter-app')"
                        hide-details
                        class="max-w-64"
                        data-test="dictionary-filter-app"
                    />
                    <v-switch
                        v-model="incompleteOnly"
                        :label="t('locales-dictionary-page.filter-incomplete')"
                        color="primary"
                        hide-details
                        inset
                        data-test="dictionary-filter-incomplete"
                    />
                    <v-btn type="submit" color="primary">
                        <Search :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('generic.search') }}
                    </v-btn>
                </div>
            </form>
            <form novalidate class="mt-3" @submit.prevent="handleAddKey">
                <div class="flex flex-wrap items-center gap-3">
                    <v-text-field
                        v-model="newKey"
                        :label="t('locales-dictionary-page.new-key-label')"
                        :hint="t('locales-dictionary-page.new-key-hint')"
                        persistent-hint
                        class="w-full font-mono sm:w-auto sm:min-w-64"
                        data-test="dictionary-new-key"
                    />
                    <v-btn type="submit" variant="tonal" data-test="dictionary-add-key">
                        <Plus :size="16" class="mr-1" aria-hidden="true" />
                        {{ t('locales-dictionary-page.button-add-key') }}
                    </v-btn>
                </div>
            </form>
        </v-card>

        <!--
            An app whose files live elsewhere shows stored rows only; say so, or an empty column
            reads as "nothing translated" when it means "nothing this build can see".
        -->
        <v-alert
            v-if="!hasBaseline"
            type="info"
            variant="tonal"
            density="compact"
            class="mb-4"
            data-test="dictionary-no-baseline"
            :text="
                t('locales-dictionary-page.no-baseline', {
                    app: localesStore.appLabel(app)
                })
            "
        />

        <!-- What the three cell looks mean: each state is a fill, an outline or an icon plus this text. -->
        <ul
            v-if="languages.length > 0"
            class="mb-3 flex list-none flex-wrap gap-x-6 gap-y-1 p-0 text-sm"
            :aria-label="t('locales-dictionary-page.legend-label')"
            data-test="dictionary-legend"
        >
            <li class="flex items-center gap-1">
                <Pencil :size="14" aria-hidden="true" />
                {{ t('locales-dictionary-page.cell-entry') }}
            </li>
            <li class="flex items-center gap-1">
                <FileText :size="14" aria-hidden="true" />
                {{ t(`locales-dictionary-page.cell-baseline-${appKind}`) }}
            </li>
            <li class="flex items-center gap-1 text-error">
                <CircleAlert :size="14" aria-hidden="true" />
                {{ t('locales-dictionary-page.cell-missing') }}
            </li>
        </ul>

        <ListEmptyState
            v-if="loadFailed && !loading && languages.length === 0"
            :title="t('locales-dictionary-page.load-failed')"
            :icon="TriangleAlert"
            data-test="dictionary-load-failed"
        >
            <template #actions>
                <v-btn variant="tonal" data-test="dictionary-load-retry" @click="loadBoard">
                    {{ t('generic.retry') }}
                </v-btn>
            </template>
        </ListEmptyState>
        <v-empty-state
            v-else-if="!loading && languages.length === 0"
            :title="t('locales-dictionary-page.no-languages')"
            data-test="dictionary-no-languages"
        />

        <v-empty-state
            v-else-if="!loading && filteredKeys.length === 0"
            :title="
                incompleteOnly || appliedFilter
                    ? t('locales-dictionary-page.empty-filtered')
                    : t('locales-dictionary-page.empty')
            "
            data-test="dictionary-empty"
        />

        <div v-else ref="boardElement" @focusin="handleBoardFocusin">
            <DataTable
                :headers="tableHeaders"
                :items="pageRows"
                :caption="t('locales-dictionary-page.table-caption')"
                :loading="loading"
                :loading-text="t('generic.loading-state')"
                :no-data-text="t('generic.no-data')"
                item-value="key"
            >
                <template
                    v-for="language in languages"
                    :key="`header-${language.tag}`"
                    #[`header.${language.tag}`]
                >
                    <div class="flex flex-col">
                        <span>
                            <span :lang="language.tag" :dir="language.direction">{{
                                language.nativeName
                            }}</span>
                            ({{ language.tag }})
                        </span>
                        <!--
                            The board's one number per language. Zero reads as "complete", which
                            is the goal, rather than as a count of nothing.
                        -->
                        <span
                            class="text-xs font-normal"
                            :class="missingByTag[language.tag] ? 'text-error' : 'text-success'"
                            role="status"
                            data-test="dictionary-missing-count"
                        >
                            {{
                                missingByTag[language.tag]
                                    ? t('locales-dictionary-page.missing-count', {
                                          missing: missingByTag[language.tag],
                                          total: allKeys.length
                                      })
                                    : t('locales-dictionary-page.complete')
                            }}
                        </span>
                    </div>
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
                    <span
                        class="font-mono text-sm wrap-anywhere"
                        data-test="dictionary-key"
                        translate="no"
                    >
                        {{ item.key }}
                    </span>
                </template>

                <template
                    v-for="language in languages"
                    :key="language.tag"
                    #[`item.${language.tag}`]="{ item }"
                >
                    <span
                        :id="cellNameId(language.tag, item.key)"
                        hidden
                        data-test="dictionary-cell-name"
                    >
                        <i18n-t
                            :keypath="CELL_NAME_KEYS[cellState(language.tag, item.key)]"
                            tag="span"
                            scope="global"
                        >
                            <template #key
                                ><span translate="no">{{ item.key }}</span></template
                            >
                            <template #language>{{ language.nativeName }}</template>
                            <template #baseline>
                                <span :lang="language.tag">{{
                                    baselineAt(language.tag, item.key)
                                }}</span>
                            </template>
                        </i18n-t>
                    </span>
                    <!--
                        Three looks for three states — see the component note. The baseline is a
                        tinted fill with a file icon, the missing cell a red outline with an alert
                        icon; the legend above spells them out, so none depends on colour alone.
                        The baseline's placeholder is drawn at the theme's medium emphasis, not
                        Vuetify's disabled opacity: it is text the translator must read.
                    -->
                    <!-- css-allow vuetify-variable -- Vuetify draws a placeholder at disabled opacity and has no prop for it; the baseline is text to read (WCAG 1.4.3) -->
                    <v-text-field
                        :model-value="
                            drafts[cellId(language.tag, item.key)] ??
                            entryAt(language.tag, item.key)?.value ??
                            ''
                        "
                        :placeholder="baselineAt(language.tag, item.key)"
                        persistent-placeholder
                        :aria-labelledby="cellNameId(language.tag, item.key)"
                        :lang="language.tag"
                        :dir="language.direction"
                        v-bind="{
                            ...fieldErrorProps(cellErrors[cellId(language.tag, item.key)]),
                            ...cellFieldProps(language.tag, item.key)
                        }"
                        density="compact"
                        hide-details="auto"
                        class="min-w-48"
                        :class="
                            cellState(language.tag, item.key) === 'baseline'
                                ? BASELINE_PLACEHOLDER_CLASS
                                : ''
                        "
                        data-test="dictionary-cell"
                        :data-state="cellState(language.tag, item.key)"
                        :data-key="item.key"
                        @update:model-value="(draft) => handleCellInput(language, item.key, draft)"
                        @blur="handleCellBlur(language, item.key)"
                        @keydown.enter.prevent="handleCellEnter(language, item.key, $event)"
                        @click:clear="handleCellClear(language, item.key, $event)"
                    >
                        <template v-if="quotedWords[cellId(language.tag, item.key)]" #message>
                            <i18n-t
                                keypath="locales-dictionary-page.error-changed-by-other"
                                tag="span"
                                scope="global"
                            >
                                <template #value>
                                    <bdi :lang="language.tag">{{
                                        quotedWords[cellId(language.tag, item.key)]
                                    }}</bdi>
                                </template>
                            </i18n-t>
                        </template>
                        <template
                            v-if="cellState(language.tag, item.key) !== 'entry'"
                            #prepend-inner
                        >
                            <component
                                :is="CELL_STATE_ICONS[cellState(language.tag, item.key)]"
                                :size="16"
                                :class="{
                                    'text-error': cellState(language.tag, item.key) === 'missing'
                                }"
                                aria-hidden="true"
                            />
                        </template>
                        <template v-if="savedCells[cellId(language.tag, item.key)]" #append-inner>
                            <Check
                                :size="16"
                                class="text-success"
                                data-test="dictionary-cell-saved"
                                role="img"
                                :aria-label="
                                    t('locales-dictionary-page.success-save-named', {
                                        key: item.key,
                                        language: language.nativeName
                                    })
                                "
                            />
                        </template>
                    </v-text-field>
                </template>
            </DataTable>
        </div>

        <ListPagination
            v-model="pageCurrent"
            :length="pageTotal"
            :aria-label="t('locales-dictionary-page.pagination-label')"
        />

        <LanguageFormDialog
            ref="languageDialog"
            v-model="languageFormOpen"
            :saving="creatingLanguage"
            @save="handleCreateLanguage"
        >
            <template #error>
                <InlineErrorAlert :message="createLanguageError" data-test="language-form-error" />
            </template>
        </LanguageFormDialog>
    </div>
</template>
