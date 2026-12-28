/**
 * @module
 * `use-dictionary-cell-editor.ts` — per-cell writes on the dictionary board.
 *
 * The store, the dialog and the notifications are faked at the module boundary, so what is
 * asserted is which of create/edit/remove a given cell state chooses and what it leaves behind.
 * The blur rules carry the most weight: three outcomes decided by the draft against the stored
 * value, and one of them — remove — deliberately unreachable from a blur.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { effectScope, ref } from 'vue';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import { useDictionaryCellEditor } from '../composables/use-dictionary-cell-editor.ts';
import type { Language, LocaleEntry } from '@types';
import { asStub } from '../../../../tests/support/stub.ts';

/** The column every test writes into. */
const ENGLISH = asStub<Language>({ tag: 'en', nativeName: 'English', source: 'dynamic' });

/** The app a NEW entry is created in. */
const OWN_APP = 'demo-fe';

/** One stored entry, as the store answers a write. */
const answered = (
    id: string,
    tag: string,
    app: string,
    key: string,
    value: string
): LocaleEntry => ({ id, locale: tag, app, key, value, etag: '"0."' });

/** The store's three writes, re-created per test so call counts start at zero. */
const addEntry = vi.fn((tag: string, app: string, body: { key: string; value: string }) =>
    Promise.resolve<LocaleEntry | undefined>(
        answered(`created-${body.key}`, tag, app, body.key, body.value)
    )
);

/** Stub for the store's `editEntry`; the key is the one every test uses. */
const editEntry = vi.fn((tag: string, app: string, id: string, value: string) =>
    Promise.resolve<LocaleEntry | undefined>(answered(id, tag, app, 'greeting', value))
);

/** Stub for the store's `removeEntry`. */
const removeEntry = vi.fn((_tag: string, _app: string, _id: string) => Promise.resolve());

/** What `dialogStore.confirm()` resolves with; flipped per test. */
let confirmAnswer = true;

/** How many times a confirmation was asked during a test. */
const confirm = vi.fn(() => Promise.resolve(confirmAnswer));

/** A write that settles when the test says so. */
const held = <T>() => Promise.withResolvers<T>();

/** Every toast raised during a test. */
let messages: string[] = [];

vi.mock('../store.ts', () => ({
    useLocalesStore: () => ({
        addEntry: (...arguments_: Parameters<typeof addEntry>) => addEntry(...arguments_),
        editEntry: (...arguments_: Parameters<typeof editEntry>) => editEntry(...arguments_),
        removeEntry: (...arguments_: Parameters<typeof removeEntry>) => removeEntry(...arguments_)
    })
}));

vi.mock('@/ui/dialog.ts', () => ({
    useDialogStore: () => ({ confirm: () => confirm() })
}));

vi.mock('@guebbit/vue-toolkit', () => ({
    useNotificationsStore: () => ({
        addMessage: (message: string) => {
            messages.push(message);
        }
    })
}));

/**
 * The i18n key is echoed back so an assertion can name the message the cell chose without
 * depending on the vocabulary.
 */
vi.mock('vue-i18n', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    useI18n: () => ({ t: (key: string) => key })
}));

/** Every error sent to Faro during a test. */
let reportedErrors: unknown[] = [];

/** One stored entry, as the board's lookup returns it. */
const greetingEntry = (value = 'Hello'): LocaleEntry => ({
    id: 'entry-greeting',
    locale: 'en',
    app: OWN_APP,
    key: 'greeting',
    value,
    etag: '"0."'
});

/**
 * The composable wired to a set of stored entries, kept by key like the aggregation keeps them:
 * `putEntry` and `dropEntry` change what `entryAt` answers, as in the app.
 *
 * `afterWrite` is a spy rather than a no-op: "the column was reloaded" is part of what a
 * successful write promises, and a mutation that drops the call is otherwise invisible.
 */
const editorWith = (
    stored: Record<string, LocaleEntry | undefined> = {},
    baselines: Record<string, string | undefined> = {}
) => {
    const app = ref(OWN_APP);
    const afterWrite = vi.fn((_tag: string) => Promise.resolve<unknown>(undefined));
    const putEntry = vi.fn((_tag: string, entry: LocaleEntry) => {
        stored[entry.key] = entry;
    });
    const dropEntry = vi.fn((_tag: string, id: string) => {
        for (const [key, entry] of Object.entries(stored))
            if (entry?.id === id) stored[key] = undefined;
    });
    const editor = useDictionaryCellEditor({
        app,
        entryAt: (_tag, key) => stored[key],
        baselineAt: (_tag, key) => baselines[key],
        afterWrite,
        putEntry,
        dropEntry
    });
    return { editor, afterWrite, putEntry, dropEntry, app, stored };
};

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    vi.useRealTimers();
    confirmAnswer = true;
    messages = [];
    reportedErrors = [];
    vi.spyOn(useObservabilityStore(), 'captureException').mockImplementation((error) => {
        reportedErrors.push(error);
    });
});

describe('handleCellBlur', () => {
    it('does nothing when the cell was never typed into', () => {
        const { editor, afterWrite } = editorWith({ greeting: greetingEntry() });

        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeUndefined();
        expect(addEntry).not.toHaveBeenCalled();
        expect(editEntry).not.toHaveBeenCalled();
        expect(afterWrite).not.toHaveBeenCalled();
    });

    /**
     * "Clicked through" — focus moved on, nothing changed. A save here would write the value the
     * cell already holds on every pass of the keyboard.
     */
    it('does nothing when the draft matches the stored value', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Hello');

        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeUndefined();
        expect(editEntry).not.toHaveBeenCalled();
    });

    it('does nothing when an empty draft matches an absent entry', () => {
        const { editor } = editorWith();
        editor.handleCellInput(ENGLISH, 'greeting', '');

        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeUndefined();
        expect(addEntry).not.toHaveBeenCalled();
    });

    it('treats a cleared field (null) as an empty draft: blur writes and removes nothing', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', null);

        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeUndefined();
        expect(editEntry).not.toHaveBeenCalled();
        expect(addEntry).not.toHaveBeenCalled();
    });

    it('creates an entry in the chosen app when the cell was empty', () => {
        const { editor, afterWrite } = editorWith();
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(addEntry).toHaveBeenCalledWith('en', OWN_APP, {
                key: 'greeting',
                value: 'Ciao'
            });
            expect(editEntry).not.toHaveBeenCalled();
            expect(afterWrite).toHaveBeenCalledWith('en');
        });
    });

    it('edits the stored entry by its own id when the cell held one', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(editEntry).toHaveBeenCalledWith('en', 'demo-fe', 'entry-greeting', 'Ciao');
            expect(addEntry).not.toHaveBeenCalled();
        });
    });

    /**
     * The rule the composable's own doc calls out: a confirmation that opens because focus moved
     * on is a dialog nobody asked for. An emptied cell left by blur just reads its stored value
     * again.
     */
    it('never removes an entry — an emptied cell only forgets its draft', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', '');

        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeUndefined();
        expect(removeEntry).not.toHaveBeenCalled();
        expect(editor.drafts.value[editor.cellId('en', 'greeting')]).toBeUndefined();
    });

    it('drops the draft and shows the saved mark once a write lands', () => {
        vi.useFakeTimers();
        const { editor } = editorWith();
        const id = editor.cellId('en', 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(editor.savedCells.value[id]).toBe(true);
            expect(editor.drafts.value[id]).toBeUndefined();

            // The mark is transient — it must not outlive the beat it was given.
            vi.advanceTimersByTime(1500);
            expect(editor.savedCells.value[id]).toBeUndefined();
        });
    });

    it('leaves the error on the cell, not a toast, when the write fails', () => {
        editEntry.mockRejectedValueOnce(new Error('nope'));
        const { editor, afterWrite } = editorWith({ greeting: greetingEntry() });
        const id = editor.cellId('en', 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(editor.cellErrors.value[id]).toBe('locales-dictionary-page.error-save');
            expect(messages).toEqual([]);
            // The column is not reloaded after a failure: nothing changed to reload.
            expect(afterWrite).not.toHaveBeenCalled();
        });
    });

    it('still reports the failure to Faro, just not as a toast', () => {
        const error = new Error('nope');
        editEntry.mockRejectedValueOnce(error);
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(reportedErrors).toContain(error);
        });
    });
});

describe('handleCellInput', () => {
    it('records the draft', () => {
        const { editor } = editorWith();
        editor.handleCellInput(ENGLISH, 'greeting', 'Ci');

        expect(editor.drafts.value[editor.cellId('en', 'greeting')]).toBe('Ci');
    });

    it('clears a previous error, so a fresh attempt starts clean', () => {
        editEntry.mockRejectedValueOnce(new Error('nope'));
        const { editor } = editorWith({ greeting: greetingEntry() });
        const id = editor.cellId('en', 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(editor.cellErrors.value[id]).toBeDefined();

            editor.handleCellInput(ENGLISH, 'greeting', 'Ciao!');
            expect(editor.cellErrors.value[id]).toBeUndefined();
        });
    });
});

describe('handleCellClear', () => {
    it('removes the entry once confirmed and names the cell in the toast', () => {
        const { editor, afterWrite } = editorWith({ greeting: greetingEntry() });

        return editor.handleCellClear(ENGLISH, 'greeting', new Event('click'))!.then(() => {
            expect(removeEntry).toHaveBeenCalledWith('en', 'demo-fe', 'entry-greeting');
            expect(messages).toContain('locales-dictionary-page.success-remove-named');
            expect(afterWrite).toHaveBeenCalledWith('en');
        });
    });

    /**
     * A cancel has to put the cell back exactly as it was — the stored value AND the focus, which
     * the dialog took.
     */
    it('removes nothing and restores the draft when the confirmation is declined', () => {
        confirmAnswer = false;
        const { editor } = editorWith({ greeting: greetingEntry() });
        const id = editor.cellId('en', 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', '');

        return editor.handleCellClear(ENGLISH, 'greeting', new Event('click'))!.then(() => {
            expect(removeEntry).not.toHaveBeenCalled();
            expect(editor.drafts.value[id]).toBeUndefined();
        });
    });

    it('ignores a second clear on the same cell while the first is still pending', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });

        const first = editor.handleCellClear(ENGLISH, 'greeting', new Event('keydown'));
        const second = editor.handleCellClear(ENGLISH, 'greeting', new Event('click'));

        expect(second).toBeUndefined();
        return first!.then(() => {
            expect(removeEntry).toHaveBeenCalledOnce();
        });
    });

    it('asks nothing when the cell has no stored entry to remove', () => {
        const { editor } = editorWith();
        editor.handleCellInput(ENGLISH, 'greeting', '');

        expect(editor.handleCellClear(ENGLISH, 'greeting', new Event('click'))).toBeUndefined();
        expect(removeEntry).not.toHaveBeenCalled();
    });

    it('returns focus to the input the event came from on cancel', () => {
        confirmAnswer = false;
        document.body.innerHTML =
            '<div data-test="dictionary-cell"><input id="cell" /><button id="clear"></button></div>';
        const input = document.querySelector<HTMLInputElement>('#cell')!;
        const button = document.querySelector<HTMLButtonElement>('#clear')!;
        const { editor } = editorWith({ greeting: greetingEntry() });

        const event = new Event('click');
        Object.defineProperty(event, 'target', { value: button });

        return editor.handleCellClear(ENGLISH, 'greeting', event)!.then(() => {
            // The click landed on the clear button; the focus belongs on the field beside it.
            expect(document.activeElement).toBe(input);
        });
    });
});

describe('handleCellEnter', () => {
    it('removes when the cell was emptied', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', '');

        return editor.handleCellEnter(ENGLISH, 'greeting', new Event('keydown'))!.then(() => {
            expect(removeEntry).toHaveBeenCalledOnce();
            expect(editEntry).not.toHaveBeenCalled();
        });
    });

    it('saves when the cell holds a value — the same save a blur would do', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellEnter(ENGLISH, 'greeting', new Event('keydown'))!.then(() => {
            expect(editEntry).toHaveBeenCalledWith('en', 'demo-fe', 'entry-greeting', 'Ciao');
            expect(removeEntry).not.toHaveBeenCalled();
        });
    });

    it('saves rather than removes when the cell was never typed into', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });

        /**
         * An undefined draft is not an emptied cell: Enter on an untouched cell must not confirm
         * a removal.
         */
        expect(editor.handleCellEnter(ENGLISH, 'greeting', new Event('keydown'))).toBeUndefined();
        expect(removeEntry).not.toHaveBeenCalled();
    });
});

describe('cellLabel', () => {
    it('names the baseline the cell would replace', () => {
        const { editor } = editorWith({}, { greeting: 'Hello' });

        expect(editor.cellLabel(ENGLISH, 'greeting')).toBe(
            'locales-dictionary-page.cell-label-baseline'
        );
    });

    it('omits the baseline when the cell already holds an entry', () => {
        const { editor } = editorWith({ greeting: greetingEntry('Ciao') }, { greeting: 'Hello' });

        expect(editor.cellLabel(ENGLISH, 'greeting')).toBe('locales-dictionary-page.cell-label');
    });

    it('says the cell is missing when there is neither an entry nor a baseline', () => {
        const { editor } = editorWith();

        expect(editor.cellLabel(ENGLISH, 'greeting')).toBe(
            'locales-dictionary-page.cell-label-missing'
        );
    });
});

describe('handleBoardFocusin', () => {
    it('scrolls the board back by the part of a focused field hidden under the key column', () => {
        document.body.innerHTML = `
            <div id="scroller" style="overflow-x: auto">
                <table><tr>
                    <td><span data-test="dictionary-key">k</span></td>
                    <td><input id="cell" /></td>
                </tr></table>
            </div>`;
        const scroller = document.querySelector<HTMLElement>('#scroller')!;
        const input = document.querySelector<HTMLInputElement>('#cell')!;
        const keyCell = document.querySelector<HTMLElement>('td')!;
        scroller.scrollBy = vi.fn();
        keyCell.getBoundingClientRect = () => asStub<DOMRect>({ right: 192 });
        input.getBoundingClientRect = () => asStub<DOMRect>({ left: 150 });
        const { editor } = editorWith();
        editor.boardElement.value = scroller;

        editor.handleBoardFocusin(new FocusEvent('focusin', { relatedTarget: null }));
        expect(scroller.scrollBy).not.toHaveBeenCalled();

        Object.defineProperty(input, 'parentElement', { value: scroller });
        const event = new FocusEvent('focusin');
        Object.defineProperty(event, 'target', { value: input });
        editor.handleBoardFocusin(event);

        expect(scroller.scrollBy).toHaveBeenCalledWith({ left: -42 });
    });
});

describe('cellId', () => {
    /**
     * The separator has to be something no BCP 47 tag can contain, or two different cells could
     * share a draft.
     */
    it('joins tag and key with a separator no tag can contain', () => {
        const { editor } = editorWith();

        expect(editor.cellId('pt-BR', 'a.b')).toBe('demo-fe|pt-BR|a.b');
        expect(editor.cellId('en', 'x')).not.toBe(editor.cellId('e', 'nx'));
    });

    it('carries the app, so two apps cells of one key share no draft', () => {
        const { editor, app } = editorWith();
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        const first = editor.cellId('en', 'greeting');

        app.value = 'other-app';

        expect(editor.cellId('en', 'greeting')).not.toBe(first);
        expect(editor.drafts.value[editor.cellId('en', 'greeting')]).toBeUndefined();
        expect(editor.drafts.value[first]).toBe('Ciao');
    });
});

describe('one save per cell at a time', () => {
    it('writes once when Enter and the blur that follows both save the same text', () => {
        const create = held<LocaleEntry | undefined>();
        addEntry.mockReturnValueOnce(create.promise);
        const { editor } = editorWith();
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        const entering = editor.handleCellEnter(ENGLISH, 'greeting', new Event('keydown'));
        const blurring = editor.handleCellBlur(ENGLISH, 'greeting');
        create.resolve(answered('created-greeting', 'en', OWN_APP, 'greeting', 'Ciao'));

        expect(blurring).toBeUndefined();
        return entering!.then(() => {
            expect(addEntry).toHaveBeenCalledOnce();
            expect(editEntry).not.toHaveBeenCalled();
        });
    });

    it('puts the written entry into the board before the draft goes', () => {
        const { editor, putEntry } = editorWith();
        const id = editor.cellId('en', 'greeting');
        const draftWhenPut: (string | undefined)[] = [];
        putEntry.mockImplementationOnce(() => {
            draftWhenPut.push(editor.drafts.value[id]);
        });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(draftWhenPut).toEqual(['Ciao']);
            expect(editor.drafts.value[id]).toBeUndefined();
        });
    });

    it('edits the entry a travelling create answered when newer text is blurred meanwhile', () => {
        const create = held<LocaleEntry | undefined>();
        addEntry.mockReturnValueOnce(create.promise);
        const { editor } = editorWith();
        editor.handleCellInput(ENGLISH, 'greeting', 'Ci');
        const first = editor.handleCellBlur(ENGLISH, 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        // The cell is busy: the save waits, so nothing is returned.
        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeUndefined();

        create.resolve(answered('created-greeting', 'en', OWN_APP, 'greeting', 'Ci'));
        return first!.then(() => {
            expect(addEntry).toHaveBeenCalledOnce();
            expect(editEntry).toHaveBeenCalledExactlyOnceWith(
                'en',
                OWN_APP,
                'created-greeting',
                'Ciao'
            );
            expect(editor.drafts.value[editor.cellId('en', 'greeting')]).toBeUndefined();
        });
    });

    it('ends with the first text written when it is typed back while the second saves', () => {
        const edit = held<LocaleEntry | undefined>();
        editEntry.mockReturnValueOnce(edit.promise);
        const { editor } = editorWith({ greeting: greetingEntry('A') });
        editor.handleCellInput(ENGLISH, 'greeting', 'B');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');
        // A is what is stored until B lands: unchanged to the eye, newer than B to the save.
        editor.handleCellInput(ENGLISH, 'greeting', 'A');
        // The cell is busy: the save waits, so nothing is returned.
        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeUndefined();

        edit.resolve(answered('entry-greeting', 'en', OWN_APP, 'greeting', 'B'));
        return saving!.then(() => {
            expect(editEntry.mock.calls.map((call) => call[3])).toEqual(['B', 'A']);
        });
    });

    it('keeps text typed while a save travelled', () => {
        const create = held<LocaleEntry | undefined>();
        addEntry.mockReturnValueOnce(create.promise);
        const { editor } = editorWith();
        const id = editor.cellId('en', 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', 'Ci');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        create.resolve(answered('created-greeting', 'en', OWN_APP, 'greeting', 'Ci'));
        return saving!.then(() => {
            expect(editor.drafts.value[id]).toBe('Ciao');
        });
    });

    it('writes nothing for a momentary empty text, and keeps it', () => {
        const create = held<LocaleEntry | undefined>();
        addEntry.mockReturnValueOnce(create.promise);
        const { editor } = editorWith();
        const id = editor.cellId('en', 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', 'Ci');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', 'Cia');
        // The cell is busy: the save waits, so nothing is returned.
        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeUndefined();
        // The reader is mid-edit: the field is emptied when the first save lands.
        editor.handleCellInput(ENGLISH, 'greeting', '');

        create.resolve(answered('created-greeting', 'en', OWN_APP, 'greeting', 'Ci'));
        return saving!.then(() => {
            expect(editEntry).not.toHaveBeenCalled();
            expect(editor.drafts.value[id]).toBe('');
        });
    });

    it('does not put an error on a saved cell when the reload fails', () => {
        const failure = new Error('reload');
        const { editor, afterWrite } = editorWith();
        afterWrite.mockRejectedValueOnce(failure);
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(editor.cellErrors.value).toEqual({});
            expect(reportedErrors).toContain(failure);
        });
    });
});

describe('a clear among saves', () => {
    it('keeps the text typed while the question was open', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        const id = editor.cellId('en', 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', '');

        const clearing = editor.handleCellClear(ENGLISH, 'greeting', new Event('keydown'));
        editor.handleCellInput(ENGLISH, 'greeting', 'Hola');

        return clearing!.then(() => {
            expect(removeEntry).toHaveBeenCalledOnce();
            expect(editor.drafts.value[id]).toBe('Hola');
        });
    });

    it('forgets the empty draft once the entry is gone', () => {
        const { editor, dropEntry } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', '');

        return editor.handleCellClear(ENGLISH, 'greeting', new Event('keydown'))!.then(() => {
            expect(dropEntry).toHaveBeenCalledWith('en', 'entry-greeting');
            expect(editor.drafts.value[editor.cellId('en', 'greeting')]).toBeUndefined();
        });
    });

    it('waits for a save that runs, asks once, and removes the entry', () => {
        const edit = held<LocaleEntry | undefined>();
        editEntry.mockReturnValueOnce(edit.promise);
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', '');

        const clearing = editor.handleCellClear(ENGLISH, 'greeting', new Event('keydown'));
        return clearing!
            .then(() => {
                expect(removeEntry).not.toHaveBeenCalled();
                edit.resolve(answered('entry-greeting', 'en', OWN_APP, 'greeting', 'Ciao'));
                return saving;
            })
            .then(() => {
                expect(confirm).toHaveBeenCalledOnce();
                expect(removeEntry).toHaveBeenCalledExactlyOnceWith(
                    'en',
                    OWN_APP,
                    'entry-greeting'
                );
            });
    });

    it('removes the entry a travelling create answered', () => {
        const create = held<LocaleEntry | undefined>();
        addEntry.mockReturnValueOnce(create.promise);
        const { editor } = editorWith();
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', '');

        const clearing = editor.handleCellClear(ENGLISH, 'greeting', new Event('keydown'));
        expect(clearing).toBeDefined();
        return clearing!
            .then(() => {
                create.resolve(answered('created-greeting', 'en', OWN_APP, 'greeting', 'Ciao'));
                return saving;
            })
            .then(() => {
                expect(confirm).toHaveBeenCalledOnce();
                expect(removeEntry).toHaveBeenCalledExactlyOnceWith(
                    'en',
                    OWN_APP,
                    'created-greeting'
                );
            });
    });
});

/** Signs a viewer in, by id only. */
const signIn = (id: string) => useSessionStore().setViewer(asStub<SessionViewer>({ id }));

/** Rejects with a plain error, as a failed write does. */
const refused = () => Promise.reject(new Error('refused'));

describe('hasUnsaved', () => {
    it('is false untouched, and false for an emptied cell', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        expect(editor.hasUnsaved.value).toBe(false);

        editor.handleCellInput(ENGLISH, 'greeting', '');

        expect(editor.hasUnsaved.value).toBe(false);
    });

    it('is true for typed text, and false again when the text is the stored one', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });

        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        expect(editor.hasUnsaved.value).toBe(true);

        editor.handleCellInput(ENGLISH, 'greeting', 'Hello');
        expect(editor.hasUnsaved.value).toBe(false);
    });

    it('is true while its write travels, and false once it landed', () => {
        const edit = held<LocaleEntry | undefined>();
        editEntry.mockReturnValueOnce(edit.promise);
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');

        expect(editor.hasUnsaved.value).toBe(true);

        edit.resolve(answered('entry-greeting', 'en', OWN_APP, 'greeting', 'Ciao'));
        return saving!.then(() => {
            expect(editor.hasUnsaved.value).toBe(false);
        });
    });

    it('is true for text typed back to the stored one while a save of the newer text travels', () => {
        editEntry.mockReturnValueOnce(held<LocaleEntry | undefined>().promise);
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeDefined();

        // The stored text is still the old one: typed back, it looks unchanged, but it is the newer text.
        editor.handleCellInput(ENGLISH, 'greeting', 'Hello');

        expect(editor.hasUnsaved.value).toBe(true);
    });

    it('is true after a failed save, which keeps the text', () => {
        editEntry.mockReturnValueOnce(refused());
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(editor.hasUnsaved.value).toBe(true);
        });
    });

    it('does not read a draft typed under another app against this app’s entries', () => {
        const { editor, app } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        app.value = 'other-app';

        expect(editor.hasUnsaved.value).toBe(false);
    });
});

/** A board with the cell's input inside, attached so the focus is real. */
const boardWithFocusedInput = (editor: ReturnType<typeof editorWith>['editor']) => {
    const board = document.createElement('div');
    const input = document.createElement('input');
    board.append(input);
    document.body.append(board);
    editor.boardElement.value = board;
    input.focus();
    return { board, input };
};

describe('commitFocused', () => {
    it('blurs the focused cell, which writes once, and answers false', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        const { board, input } = boardWithFocusedInput(editor);
        const started: unknown[] = [];
        input.addEventListener('blur', () => {
            started.push(editor.handleCellBlur(ENGLISH, 'greeting'));
        });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        const stillUnsaved = editor.commitFocused();

        expect(stillUnsaved).toBe(false);
        expect(started).toHaveLength(1);
        expect(editEntry).toHaveBeenCalledOnce();
        board.remove();
    });

    it('leaves a focus outside the board alone', () => {
        const { editor } = editorWith({ greeting: greetingEntry() });
        const { board } = boardWithFocusedInput(editor);
        const outside = document.createElement('input');
        document.body.append(outside);
        outside.focus();
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        editor.commitFocused();

        expect(document.activeElement).toBe(outside);
        board.remove();
        outside.remove();
    });

    it('answers true for a failed cell, and while its retry travels', () => {
        editEntry.mockReturnValueOnce(refused());
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        return editor.handleCellBlur(ENGLISH, 'greeting')!.then(() => {
            expect(editor.commitFocused()).toBe(true);
            const retry = held<LocaleEntry | undefined>();
            editEntry.mockReturnValueOnce(retry.promise);
            expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeDefined();
            // The failure is still on the cell while the retry travels: still a question.
            expect(editor.commitFocused()).toBe(true);
            retry.resolve(answered('entry-greeting', 'en', OWN_APP, 'greeting', 'Ciao'));
        });
    });

    it('answers false for text whose first save is on its way', () => {
        editEntry.mockReturnValueOnce(held<LocaleEntry | undefined>().promise);
        const { editor } = editorWith({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeDefined();

        expect(editor.commitFocused()).toBe(false);
    });
});

/** Runs the editor in a scope the test can stop, as the screen's own is. */
const inScope = (stored: Record<string, LocaleEntry | undefined>) => {
    const scope = effectScope();
    const made = scope.run(() => editorWith(stored));
    if (!made) throw new Error('the scope did not run');
    return { ...made, scope };
};

describe('a save that fails after the screen was left', () => {
    it('says it in one toast naming the cell, and still reports it', async () => {
        signIn('ada');
        const edit = held<LocaleEntry | undefined>();
        editEntry.mockReturnValueOnce(edit.promise);
        const { editor, scope } = inScope({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');
        scope.stop();

        edit.reject(new Error('refused'));
        await saving;

        expect(messages).toEqual(['locales-dictionary-page.error-save-named']);
        expect(reportedErrors).toHaveLength(1);
        expect(editor.cellErrors.value).toEqual({});
    });

    it('says nothing of a reload that fails after the save landed, only reports it', async () => {
        signIn('ada');
        const edit = held<LocaleEntry | undefined>();
        editEntry.mockReturnValueOnce(edit.promise);
        const { editor, afterWrite, scope } = inScope({ greeting: greetingEntry() });
        afterWrite.mockReturnValueOnce(refused());
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');
        scope.stop();

        edit.resolve(answered('entry-greeting', 'en', OWN_APP, 'greeting', 'Ciao'));
        await saving;

        expect(messages).toEqual([]);
        expect(reportedErrors).toHaveLength(1);
    });

    it('says nothing to another person who signed in meanwhile', async () => {
        signIn('ada');
        const edit = held<LocaleEntry | undefined>();
        editEntry.mockReturnValueOnce(edit.promise);
        const { editor, scope } = inScope({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');
        scope.stop();
        signIn('grace');

        edit.reject(new Error('refused'));
        await saving;

        expect(messages).toEqual([]);
        expect(reportedErrors).toHaveLength(1);
    });

    it('keeps the cell’s own message while the screen is there', async () => {
        signIn('ada');
        editEntry.mockReturnValueOnce(refused());
        const { editor } = inScope({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');

        await editor.handleCellBlur(ENGLISH, 'greeting');

        expect(messages).toEqual([]);
        expect(Object.values(editor.cellErrors.value)).toEqual([
            'locales-dictionary-page.error-save'
        ]);
    });

    it('still writes the text waiting behind a travelling save after a plain leave', async () => {
        signIn('ada');
        const first = held<LocaleEntry | undefined>();
        editEntry.mockReturnValueOnce(first.promise);
        const { editor, scope, stored } = inScope({ greeting: greetingEntry() });
        editor.handleCellInput(ENGLISH, 'greeting', 'Ciao');
        const saving = editor.handleCellBlur(ENGLISH, 'greeting');
        editor.handleCellInput(ENGLISH, 'greeting', 'Salve');
        // Asked while the first travels: it waits, so no promise of its own.
        expect(editor.handleCellBlur(ENGLISH, 'greeting')).toBeUndefined();
        scope.stop();

        first.resolve(answered('entry-greeting', 'en', OWN_APP, 'greeting', 'Ciao'));
        await saving;
        // The waiting save is bound to the viewer who typed it and runs after the first lands.
        await vi.waitFor(() => {
            expect(editEntry).toHaveBeenCalledTimes(2);
        });

        expect(stored.greeting?.value).toBe('Salve');
    });
});
