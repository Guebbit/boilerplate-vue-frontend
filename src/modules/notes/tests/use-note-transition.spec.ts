/**
 * @module
 * `useNoteTransition` — the status door used by the detail and the edit screen. A success
 * toasts; a refusal blocks in place; a 409 (someone moved it first) additionally re-reads the
 * record past the cache, so the buttons show what the server now offers.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { useNoteTransition } from '../composables/use-note-transition.ts';
import { useNoteStore } from '../store';
import { i18n, loadLocale } from '@/i18n';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { Note } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { asStub } from '../../../../tests/support/stub.ts';

wireModulesIntoCore();

/** A note the store answers with. */
const MOVED = asStub<Note>({ id: 'ex-1', status: 'published' });

/** What the composable gave back to the host that is mounted right now. */
const hosted: { current?: ReturnType<typeof useNoteTransition> } = {};

/** The id the host routes to. */
const routedId = () => 'ex-1';

/** The host's empty render. */
const renderNothing = () => h('div');

/** A component whose only job is to run the composable inside a setup. */
const Host = defineComponent({
    setup() {
        hosted.current = useNoteTransition(routedId);
        return renderNothing;
    }
});

/** Mounts the host and returns what the composable gave back. */
const mountHost = () => {
    mount(Host, { global: { plugins: [i18n] } });
    return hosted.current!;
};

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('useNoteTransition', () => {
    it('moves the note and leaves no error', () => {
        const store = useNoteStore();
        const move = vi.spyOn(store, 'transitionNote').mockResolvedValue(MOVED);
        const { changeStatus, error } = mountHost();

        return changeStatus('publish').then(() => {
            expect(move).toHaveBeenCalledWith('ex-1', 'publish');
            expect(error.value).toBeFalsy();
        });
    });

    it('shows a 409 in place and re-reads the record once, past the cache', () => {
        const store = useNoteStore();
        vi.spyOn(store, 'transitionNote').mockRejectedValue(
            aProblem(409, [{ code: 'NOTE_NOT_PUBLISHABLE', message: 'Not allowed' }])
        );
        const reread = vi.spyOn(store, 'fetchNote').mockResolvedValue(MOVED);
        const { changeStatus, error } = mountHost();

        return changeStatus('publish').then(() => {
            expect(error.value).toBeTruthy();
            expect(reread).toHaveBeenCalledTimes(1);
            expect(reread).toHaveBeenCalledWith('ex-1', { forced: true });
        });
    });

    it('shows any other refusal in place without re-reading', () => {
        const store = useNoteStore();
        vi.spyOn(store, 'transitionNote').mockRejectedValue(
            aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }])
        );
        const reread = vi.spyOn(store, 'fetchNote').mockResolvedValue(MOVED);
        const { changeStatus, error } = mountHost();

        return changeStatus('publish').then(() => {
            expect(error.value).toBeTruthy();
            expect(reread).not.toHaveBeenCalled();
        });
    });
});
