/**
 * @module
 * `src/modules/notes/provided.ts`, the typed provide/inject pair.
 *
 * Driven through a real parent/child mount rather than by calling the two functions directly:
 * `provide`/`inject` only resolve inside a component instance, and the claim worth testing is that
 * a descendant receives the SAME ref and the SAME mutation the provider holds.
 */
import { describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import { provideNote, providedNoteKey, useProvidedNote } from '../provided';
import type { ProvidedNote } from '../provided';
import type { Note } from '@types';
import { aNote } from '../../../../tests/support/unit/fixtures-notes.ts';
import { expectWarning } from '../../../../tests/support/unit/expect-warning.ts';

/**
 * What the last mount's descendant captured, written by the child as it sets up. Module-level
 * because the components have to be too: defining them inside a helper puts their render
 * functions in a nested scope, which the lint forbids.
 */
let childContext: ProvidedNote | undefined;

/**
 * The descendant, one level below the provider, so the lookup crosses a component boundary.
 */
const Child = defineComponent({
    setup() {
        childContext = useProvidedNote();
    },
    render() {
        return h('span', childContext!.note.value?.title ?? 'none');
    }
});

/**
 * Mounts a provider holding `provided`, with the child inside its tree.
 *
 * @param provided - What the provider hands down.
 */
const mountPair = (provided: ProvidedNote) => {
    const Parent = defineComponent({
        setup() {
            provideNote(provided);
        },
        render() {
            return h('div', [h(Child)]);
        }
    });
    return mount(Parent);
};

/** A note for the ref to hold. */
const AN_NOTE = aNote({ id: 'a', title: 'Hello' });

describe('provideNote', () => {
    it('hands the descendant the same ref and the same mutation', () => {
        const provided: ProvidedNote = {
            note: ref(AN_NOTE),
            changeStatus: vi.fn().mockResolvedValue(undefined),
            busy: ref()
        };
        mountPair(provided);

        expect(childContext?.note).toBe(provided.note);
        expect(childContext?.changeStatus).toBe(provided.changeStatus);
    });

    it('writes through to the descendant when the provider’s ref changes', async () => {
        const note = ref<Note | undefined>(AN_NOTE);
        const wrapper = mountPair({ note, changeStatus: vi.fn(), busy: ref() });
        expect(wrapper.text()).toBe('Hello');

        note.value = { ...AN_NOTE, title: 'Changed' };
        await nextTick();

        expect(childContext?.note.value?.title).toBe('Changed');
    });

    it('lets a descendant ask for a status change without touching the ref', async () => {
        const changeStatus = vi.fn().mockResolvedValue(undefined);
        mountPair({ note: ref(AN_NOTE), changeStatus, busy: ref() });

        await childContext?.changeStatus('publish');

        expect(changeStatus).toHaveBeenCalledWith('publish');
    });
});

describe('useProvidedNote', () => {
    it('throws when no provideNote() ancestor exists, rather than handing back undefined', () => {
        // Vue warns that the injection is missing, before the throw.
        expectWarning('injection "Symbol(note:provided)" not found');

        expect(() => mount(Child)).toThrow('useProvidedNote() needs a provideNote() ancestor');
    });
});

describe('providedNoteKey', () => {
    /**
     * A `Symbol` rather than a string: a magic string has to be spelled the same way in two files
     * and nothing checks that it was.
     */
    it('is a symbol, so no string can collide with it', () => {
        expect(typeof providedNoteKey).toBe('symbol');
        expect(String(providedNoteKey)).toContain('note:provided');
    });
});
