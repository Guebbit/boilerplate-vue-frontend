/**
 * @module
 * In any module: a typed provide/inject pair hands a value down a screen's tree through a `Symbol`
 * `InjectionKey`, so a rename is a compile error on both sides.
 * Here: the note a screen shows, plus the one mutation a descendant may ask for.
 * Delete it if: no descendant needs what its screen holds.
 * @see docs/understand/modules.md#the-module-template
 */
import { provide, inject } from 'vue';
import type { InjectionKey, Ref } from 'vue';
import type { Note } from '@types';
import type { NoteEvent } from './store.ts';

/**
 * What travels down the tree. The note is read-only to a descendant; changing it goes through
 * the paired mutation, so the one component that owns the request is also the one that toasts and
 * reports a failure.
 */
export interface ProvidedNote {
    /** The note the screen shows, `undefined` while it loads. */
    note: Ref<Note | undefined>;
    /** Asks the provider to apply a lifecycle event; a press made while one runs answers nothing. */
    changeStatus: (event: NoteEvent) => Promise<unknown> | undefined;
    /** The event being applied, `undefined` when none. */
    busy: Readonly<Ref<NoteEvent | undefined>>;
    /** Set where the screen holds words not saved yet: Publish then saves them first. */
    unsaved?: Readonly<Ref<boolean>>;
    /** Set where saving first is not possible now: the screen's Save is locked. */
    locked?: Readonly<Ref<boolean>>;
}

/**
 * A typed key rather than a string. A magic string has to be spelled the same way in two files
 * and nothing checks that it was; an `InjectionKey` carries the value's type, so `inject` needs no
 * annotation and a rename is a compile error on both sides.
 */
export const providedNoteKey: InjectionKey<ProvidedNote> = Symbol('note:provided');

/**
 * Provides the pair to every descendant of the calling component.
 *
 * @param provided - The note and the mutation to hand down.
 */
export const provideNote = (provided: ProvidedNote): void => {
    provide(providedNoteKey, provided);
};

/**
 * Injects the pair.
 *
 * @returns The provided pair.
 * @throws {Error} When no `provideNote()` ancestor exists, which is a wiring mistake.
 */
export const useProvidedNote = (): ProvidedNote => {
    const provided = inject(providedNoteKey);

    if (!provided) throw new Error('useProvidedNote() needs a provideNote() ancestor');
    return provided;
};
