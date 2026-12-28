/**
 * @module
 * Composable owning per-cell writes on the dictionary board: a local draft keyed by `cellId` so a
 * blur can tell "changed" from "clicked through", the save/clear/enter handlers that call into the
 * locales store, and the transient saved-mark/error state each cell shows for its own last write.
 */
import { computed, ref, watch, type Ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { omit } from 'lodash-es';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useDialogStore } from '@/ui/dialog.ts';
import { useLocalesStore } from '../store.ts';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useCellSaves } from './use-cell-saves.ts';
import { isUnanswered, judgeStored, mayHaveMoved } from './refused-save.ts';
import type { Language, LocaleEntry } from '@types';

/**
 * How long the "saved" mark stays on a cell, in milliseconds.
 */
const SAVED_MARK_MS = 1500;

/**
 * The nearest ancestor that scrolls sideways, found by its computed style so no component class is
 * involved.
 *
 * @param element - Where to start looking, itself excluded.
 * @returns The scroller, or `null` when nothing above scrolls.
 */
const horizontalScrollerOf = (element: HTMLElement): HTMLElement | null => {
    let node = element.parentElement;
    while (node && !['auto', 'scroll'].includes(getComputedStyle(node).overflowX))
        node = node.parentElement;
    return node;
};

/**
 * Per-cell writes on the dictionary board: the draft that lets a blur tell "changed" from
 * "clicked through", the save/clear/enter handlers, and the transient saved-mark and error state
 * a cell shows for its own last write.
 *
 * @param context - What the board lends the editor.
 * @param context.app - Whose dictionary a NEW entry is created in, and part of every cell's id; an
 *  edit or removal targets the entry's own id instead.
 * @param context.entryAt - The aggregation's current entry lookup: read when typing begins, as the
 *  entry a save is made over, and again when a removal runs.
 * @param context.baselineAt - The aggregation's current baseline lookup, for the cell's accessible
 *  label.
 * @param context.afterWrite - What runs once a write settles: reload the column, the manifest, the
 *  live app.
 * @param context.putEntry - Puts a written entry into the aggregation at once, so the next read of
 *  the cell sees it before the reload lands.
 * @param context.dropEntry - Takes a removed entry out of the aggregation at once.
 */
export function useDictionaryCellEditor({
    app,
    entryAt,
    baselineAt,
    afterWrite,
    putEntry,
    dropEntry
}: {
    app: Ref<string>;
    entryAt: (tag: string, key: string) => LocaleEntry | undefined;
    baselineAt: (tag: string, key: string) => string | undefined;
    afterWrite: (tag: string) => Promise<unknown>;
    putEntry: (tag: string, entry: LocaleEntry) => void;
    dropEntry: (tag: string, id: string) => void;
}) {
    /**
     * The cell's id: app, tag and key joined by a separator no BCP 47 tag can contain, so two
     * apps' cells of one key never share a draft, a save, a mark or an error.
     */
    const cellId = (tag: string, key: string) => `${app.value}|${tag}|${key}`;

    /** Translator for the cell messages. */
    const { t } = useI18n();

    /** Toast dispatcher for write outcomes. */
    const { addMessage } = useNotificationsStore();

    /** Confirmation dialog host, asked before a destructive write. */
    const dialogStore = useDialogStore();

    /** Locales store whose entry writes this editor calls. */
    const localesStore = useLocalesStore();

    /** Who is signed in: a failure after the screen was left is told only to the one who typed. */
    const session = useSessionStore();

    /**
     * Faro only: what the person reads is this composable's own, a message per cell or one toast
     * after the screen was left. `useBlockingError` would toast that late failure a second time.
     */
    const { captureException } = useObservabilityStore();

    /**
     * Local draft per cell, so a blur can tell "changed" from "clicked through".
     */
    const drafts = ref<Partial<Record<string, string>>>({});

    /**
     * What each draft's id stands for, since nothing parses an id: the app it was typed under, the
     * column and the key. Filled with the draft, dropped with it.
     *
     * - `basis`: the entry as it was when typing began, or as a save answered; none for an empty cell.
     * - `unanswered`: the last text sent without an answer and not confirmed stored.
     */
    const cells = new Map<
        string,
        { app: string; tag: string; key: string; basis?: LocaleEntry; unanswered?: string }
    >();

    /**
     * Cells showing a colleague's wording nobody has answered yet: leaving them saves nothing.
     */
    const conflicts = new Set<string>();

    /**
     * Cells whose last save just landed; the check mark inside the field, cleared after a beat.
     */
    const savedCells = ref<Partial<Record<string, true>>>({});

    /**
     * Cells whose last write failed; the message stays under the field until the cell is edited or
     * a save lands. A conflicted cell's message also goes when the app is switched.
     */
    const cellErrors = ref<Partial<Record<string, string>>>({});

    /**
     * The board's element, so a new row's cell can be found and focused without a global query.
     */
    const boardElement = ref<HTMLElement>();

    /**
     * One write per cell at a time, and the ids whose last write failed.
     */
    const saves = useCellSaves();

    /**
     * Cells whose removal is already asked or running. A second Enter or click on the same cell
     * must not queue a second confirmation, nor delete the entry twice.
     */
    const clearing = new Set<string>();

    /**
     * Drops one cell's draft, so the cell reads the stored value again.
     */
    const forgetDraft = (id: string) => {
        drafts.value = omit(drafts.value, id);
        cells.delete(id);
        conflicts.delete(id);
    };

    /**
     * Drops one cell's error, so a fresh attempt starts clean.
     */
    const forgetError = (id: string) => {
        cellErrors.value = omit(cellErrors.value, id);
    };

    // An app switch drops the drafts: no cell may go on saying its text is kept.
    watch(app, () => {
        for (const id of conflicts) forgetError(id);
        conflicts.clear();
    });

    /**
     * Shows the saved mark on one cell, then takes it away.
     */
    const markSaved = (id: string) => {
        savedCells.value = { ...savedCells.value, [id]: true };
        setTimeout(() => {
            savedCells.value = omit(savedCells.value, id);
        }, SAVED_MARK_MS);
    };

    /**
     * The `<input>` a cell event came from, whether the key landed on it or its clear button.
     */
    const inputOf = (event: Event): HTMLElement | null =>
        (event.target as HTMLElement | null)
            ?.closest('[data-test=dictionary-cell]')
            ?.querySelector('input') ?? null;

    /**
     * What a failed cell write leaves: the message on the cell, and Faro told.
     *
     * On the cell, not a toast: the toast is gone in seconds, the cell is not — Faro still hears
     * about it, through the same call every other blocked write uses.
     */
    const failCell = (id: string, language: Language, key: string) => {
        // Read when the save leaves: after a sign-out and a sign-in, the failure is not the next person's.
        const asked = session.viewer?.id;
        return (error: unknown) => {
            if (saves.isGone()) {
                // No cell is left to carry the message: say it where the person still is.
                if (session.viewer?.id === asked)
                    addMessage(
                        t('locales-dictionary-page.error-save-named', {
                            key,
                            language: language.nativeName
                        })
                    );
            } else {
                // The colleague's wording is already on the cell, and is not an error to report.
                if (conflicts.has(id)) return;
                cellErrors.value = {
                    ...cellErrors.value,
                    [id]: t('locales-dictionary-page.error-save')
                };
            }
            captureException(error);
        };
    };

    /**
     * Reloads the column after a write that landed. Its own failure is only reported: the cell
     * was saved, so it must not wear an error.
     */
    const reloadColumn = (tag: string) => afterWrite(tag).catch(captureException);

    /**
     * The word as stored now, after a save that did not come back clean. An empty cell has no
     * entry to ask for, so its column is read; only the app the draft was typed under counts.
     */
    const readStored = (tag: string, key: string, cellApp: string, basis?: LocaleEntry) =>
        basis
            ? localesStore.fetchEntry(tag, basis.app, basis.id)
            : afterWrite(tag).then(() => {
                  const found = entryAt(tag, key);
                  return found?.app === cellApp ? found : undefined;
              });

    /**
     * Sends one cell's text over the entry it was typed over, and judges a refusal or a missing
     * answer against a second read.
     *
     * @returns The entry that now holds the text; rejects when the cell must keep its draft.
     */
    const sendCell = (
        language: Language,
        key: string,
        id: string,
        draft: string,
        basis?: LocaleEntry,
        unanswered?: string
    ): Promise<LocaleEntry | undefined> => {
        const request = basis
            ? localesStore.editEntry(language.tag, basis.app, basis.id, draft, basis.etag)
            : localesStore.addEntry(language.tag, app.value, { key, value: draft });
        const cellApp = cells.get(id)?.app ?? app.value;
        return request.catch((error: unknown) => {
            if (saves.isGone() || !mayHaveMoved(error)) throw error;
            const cell = cells.get(id);
            if (cell && isUnanswered(error)) cell.unanswered = draft;
            return readStored(language.tag, key, cellApp, basis).then(
                (stored) => {
                    const verdict = judgeStored(stored, draft, basis, unanswered);
                    if (verdict === 'stored') return stored;
                    if (verdict === 'untouched' || !stored) throw error;
                    const latest = cells.get(id);
                    // Their own lost save, not a colleague: once more, with the tag it left.
                    if (verdict === 'own') {
                        putEntry(language.tag, stored);
                        if (latest) latest.basis = stored;
                        return sendCell(language, key, id, draft, stored);
                    }
                    // Emptied meanwhile: there is no text to call kept. The basis stays, so the
                    // next save is refused and their wording is shown then.
                    if (!latest || !drafts.value[id]) throw error;
                    // Basis, mark and sentence move together: a tag is sent only once shown.
                    putEntry(language.tag, stored);
                    latest.basis = stored;
                    latest.unanswered = undefined;
                    conflicts.add(id);
                    cellErrors.value = {
                        ...cellErrors.value,
                        [id]:
                            stored.value === ''
                                ? t('locales-dictionary-page.error-emptied-by-other')
                                : t('locales-dictionary-page.error-changed-by-other', {
                                      value: stored.value
                                  })
                    };
                    throw error;
                },
                () => {
                    throw error;
                }
            );
        });
    };

    /**
     * Writes what the cell holds now: reads the draft and the entry it was typed over afresh, so a
     * repeat after another save sees what that save left. Nothing to write (no draft, the stored
     * text, or a momentary empty one while the reader is mid-edit) writes nothing and keeps the
     * draft.
     *
     * The entry goes into the aggregation BEFORE the draft goes, so the cell never reads the old
     * text in between. A draft typed meanwhile is not the one just written: it stays.
     */
    const writeCell = (language: Language, key: string, id: string): Promise<unknown> => {
        const draft = drafts.value[id];
        const cell = cells.get(id);
        if (draft === undefined || draft === '' || draft === (cell?.basis?.value ?? ''))
            return Promise.resolve();
        return sendCell(language, key, id, draft, cell?.basis, cell?.unanswered)
            .then((entry) => {
                // The store answers nothing only for a write it did not make.
                if (!entry) return;
                putEntry(language.tag, entry);
                forgetError(id);
                // Text typed meanwhile was typed over what this save left.
                const latest = cells.get(id);
                if (drafts.value[id] === draft) forgetDraft(id);
                else if (latest) {
                    latest.basis = entry;
                    latest.unanswered = undefined;
                }
                markSaved(id);
            })
            .then(() => reloadColumn(language.tag));
    };

    /**
     * Saves one cell on blur — if it actually changed.
     *
     * Two of the three outcomes live here, decided by what the cell held and what it holds now: a new
     * value over an empty cell CREATES the entry, a different value EDITS it. The third — an emptied
     * cell REMOVING its entry — is {@link handleCellClear}, and it is deliberately NOT reached from a
     * blur: a confirmation that opens because focus moved on is a dialog nobody asked for, and it
     * steals the focus it then has to give back. An emptied cell left by blur just reads its stored
     * value again.
     *
     * @param language - The column.
     * @param key - The row.
     * @returns Nothing; success is shown on the cell, failure on the cell and as a toast.
     */
    const handleCellBlur = (language: Language, key: string) => {
        const id = cellId(language.tag, key);
        const draft = drafts.value[id];
        if (draft === undefined) return;
        const shown = cells.get(id)?.basis?.value ?? '';
        // While a save runs the stored text is the OLD one, so "same as shown" proves nothing.
        if (draft === '' || (draft === shown && !saves.running.has(id))) {
            forgetDraft(id);
            return;
        }
        if (conflicts.has(id)) return;
        return saves.save(id, {
            write: () => writeCell(language, key, id),
            again: () => writeCell(language, key, id),
            onFailure: failCell(id, language, key)
        });
    };

    /**
     * Removes one cell's entry, on an explicit action: Enter on an emptied cell, or the clear button.
     *
     * Confirmed first, because an accidental select-all-and-delete must cost a click, not a
     * translation. A cancel puts the stored value and the focus back where they were. Removing an
     * entry uncovers the baseline again; it never deletes the bundled text.
     *
     * @param language - The column.
     * @param key - The row.
     * @param event - The keystroke or click, so a cancel can focus the cell it came from.
     * @returns Nothing; the outcome is reported as a toast naming the cell. A repeat for a cell
     *  whose removal is still pending does nothing.
     */
    const handleCellClear = (language: Language, key: string, event: Event) => {
        const id = cellId(language.tag, key);
        // A CREATE still travelling has no entry to show yet, but will have one to remove.
        if (!entryAt(language.tag, key) && !saves.running.has(id)) {
            forgetDraft(id);
            return;
        }
        if (clearing.has(id)) return;
        clearing.add(id);
        const origin = inputOf(event);
        /**
         * Reads the entry the cell has when it runs: after a save in flight it is the one that
         * save answered, and none at all means there is nothing left to remove.
         */
        const remove = () => {
            const entry = entryAt(language.tag, key);
            if (!entry) return Promise.resolve();
            return localesStore
                .removeEntry(language.tag, entry.app, entry.id)
                .then(() => {
                    dropEntry(language.tag, entry.id);
                    // Text typed since the question is not the cleared one: it stays.
                    const latest = cells.get(id);
                    if (drafts.value[id] === '') forgetDraft(id);
                    else if (latest) {
                        latest.basis = undefined;
                        latest.unanswered = undefined;
                    }
                    addMessage(
                        t('locales-dictionary-page.success-remove-named', {
                            key,
                            language: language.nativeName
                        })
                    );
                })
                .then(() => reloadColumn(language.tag));
        };
        return dialogStore
            .confirm({
                message: t('locales-dictionary-page.confirm-clear', {
                    key,
                    language: language.nativeName
                }),
                color: 'error'
            })
            .then((accepted) => {
                if (!accepted) {
                    forgetDraft(id);
                    origin?.focus();
                    return;
                }
                return saves.save(id, {
                    write: remove,
                    again: remove,
                    onFailure: failCell(id, language, key)
                });
            })
            .finally(() => {
                clearing.delete(id);
            });
    };

    /**
     * Enter on a cell: a removal when the cell was emptied, a save otherwise. Unlike a blur, it
     * also saves over a colleague's text the cell is showing.
     */
    const handleCellEnter = (language: Language, key: string, event: Event) => {
        const id = cellId(language.tag, key);
        if (drafts.value[id] === '') return handleCellClear(language, key, event);
        // Enter is the answer to a colleague's wording: save over it.
        conflicts.delete(id);
        return handleCellBlur(language, key);
    };

    /**
     * Records a keystroke in the cell's draft; a cell being typed into is no longer in error.
     * The field reports `null` when it is cleared; that is an empty draft, and the blur that
     * follows leaves the stored entry alone (only Enter or the clear button removes one).
     */
    const handleCellInput = (language: Language, key: string, draft: string | null) => {
        const id = cellId(language.tag, key);
        // A draft begins here: what the cell shows now is what it is typed over.
        if (drafts.value[id] === undefined)
            cells.set(id, {
                app: app.value,
                tag: language.tag,
                key,
                basis: entryAt(language.tag, key)
            });
        drafts.value[id] = draft ?? '';
        conflicts.delete(id);
        saves.forgetFailure(id);
        if (cellErrors.value[id]) forgetError(id);
    };

    /**
     * Whether a draft holds text that is not stored yet: its write is on its way, or it differs
     * from the entry. Emptied text is not counted: only Enter or the clear button removes an entry.
     * A draft typed under another app is not read against this one's entries.
     */
    const isUnsaved = (id: string, text: string) => {
        const cell = cells.get(id);
        if (cell?.app !== app.value) return false;
        return (
            saves.running.has(id) ||
            (text !== '' && text !== (entryAt(cell.tag, cell.key)?.value ?? ''))
        );
    };

    /**
     * Whether any cell holds text that is not stored yet (the tab close asks about all of it).
     */
    const hasUnsaved = computed(() =>
        Object.entries(drafts.value).some(([id, text]) => isUnsaved(id, text ?? ''))
    );

    /**
     * The in-app leave's step: commits the focused cell by blurring it (the blur runs
     * `handleCellBlur` at once), then answers whether some text is unsaved and nothing is saving it.
     * A failed cell, or one retrying after a failure, is the question; a first save is not.
     */
    const commitFocused = () => {
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && boardElement.value?.contains(focused)) focused.blur();
        return Object.entries(drafts.value).some(
            ([id, text]) => isUnsaved(id, text ?? '') && !saves.isSettling(id)
        );
    };

    /**
     * The cell's accessible name: the key, the language, and the baseline it would be replacing.
     */
    const cellLabel = (language: Language, key: string) => {
        const baseline = baselineAt(language.tag, key);
        if (entryAt(language.tag, key))
            return t('locales-dictionary-page.cell-label', { key, language: language.nativeName });
        if (baseline === undefined)
            return t('locales-dictionary-page.cell-label-missing', {
                key,
                language: language.nativeName
            });
        return t('locales-dictionary-page.cell-label-baseline', {
            key,
            language: language.nativeName,
            baseline
        });
    };

    /**
     * Keeps a focused field clear of the pinned key column: tabbing sideways scrolls the board's
     * scroller, and a field that lands under the key column cannot be seen or reached. Scrolls back
     * by exactly the overlap.
     */
    const handleBoardFocusin = (event: FocusEvent) => {
        const field = event.target;
        const keyCell = boardElement.value
            ?.querySelector('[data-test=dictionary-key]')
            ?.closest('td');
        if (!(field instanceof HTMLElement) || !keyCell) return;
        const overlap = keyCell.getBoundingClientRect().right - field.getBoundingClientRect().left;
        if (overlap > 0) horizontalScrollerOf(field)?.scrollBy({ left: -overlap });
    };

    return {
        drafts,
        savedCells,
        cellErrors,
        boardElement,
        cellId,
        handleCellBlur,
        handleCellClear,
        handleCellEnter,
        handleCellInput,
        handleBoardFocusin,
        cellLabel,
        hasUnsaved,
        commitFocused
    };
}
