/**
 * @module
 * `useNoteTransition` — the status door used by the detail and the edit screen. A success
 * toasts; a refusal blocks in place; a 409 (the note moved already) re-reads the record past the
 * cache first, and is told as done when the note is in the status asked for.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useNoteTransition } from '../composables/use-note-transition.ts';
import { useNoteStore } from '../store';
import { useSessionStore } from '@/infrastructure/session.ts';
import { i18n, loadLocale } from '@/i18n';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { Note } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { aNote } from '../../../../tests/support/unit/fixtures-notes.ts';

wireModulesIntoCore();

/** A note the store answers with. */
const MOVED = aNote({ status: 'published' });

/** What the composable gave back to the host that is mounted right now. */
const hosted: { current?: ReturnType<typeof useNoteTransition> } = {};

/** The id the host routes to; `undefined` makes the host route nowhere. */
let routed: string | undefined = 'ex-1';

/** The id the host routes to. */
const routedId = () => routed;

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
    routed = 'ex-1';
    setActivePinia(createPinia());
    return loadLocale('en');
});

/** A move that settles when the test says so. */
const held = () => {
    const settle: { resolve?: (note: Note) => void; reject?: (reason: unknown) => void } = {};
    const store = useNoteStore();
    const move = vi.spyOn(store, 'transitionNote').mockImplementation(
        () =>
            new Promise<Note>((resolve, reject) => {
                settle.resolve = resolve;
                settle.reject = reject;
            })
    );
    return { store, move, settle };
};

describe('useNoteTransition', () => {
    it('moves the note and leaves no error', () => {
        const store = useNoteStore();
        const move = vi.spyOn(store, 'transitionNote').mockResolvedValue(MOVED);
        const { changeStatus, error } = mountHost();

        return Promise.resolve(changeStatus('publish')).then(() => {
            expect(move).toHaveBeenCalledWith('ex-1', 'publish');
            expect(error.value).toBeFalsy();
        });
    });

    it('shows a 409 in place and re-reads the record once, past the cache', () => {
        const store = useNoteStore();
        vi.spyOn(store, 'transitionNote').mockRejectedValue(
            aProblem(409, [{ code: 'NOTE_NOT_PUBLISHABLE', message: 'Not allowed' }])
        );
        const reread = vi
            .spyOn(store, 'fetchNote')
            .mockResolvedValue(aNote({ status: 'archived' }));
        const { changeStatus, error } = mountHost();

        return Promise.resolve(changeStatus('publish')).then(() => {
            expect(error.value).toBeTruthy();
            expect(reread).toHaveBeenCalledTimes(1);
            expect(reread).toHaveBeenCalledWith('ex-1', { forced: true });
        });
    });

    it('tells a 409 for a move the note already made as done', () => {
        // A press sent twice: the first moved the note, the second is refused.
        const store = useNoteStore();
        vi.spyOn(store, 'transitionNote').mockRejectedValue(
            aProblem(409, [{ code: 'NOTE_NOT_PUBLISHABLE', message: 'Not allowed' }])
        );
        vi.spyOn(store, 'fetchNote').mockResolvedValue(MOVED);
        const { changeStatus, error } = mountHost();

        return Promise.resolve(changeStatus('publish')).then(() => {
            expect(error.value).toBeFalsy();
            expect(useNotificationsStore().history.map(({ message }) => message)).toEqual([
                'Status changed'
            ]);
        });
    });

    it('still shows the refusal when the re-read after a 409 fails', () => {
        const store = useNoteStore();
        vi.spyOn(store, 'transitionNote').mockRejectedValue(
            aProblem(409, [{ code: 'NOTE_NOT_PUBLISHABLE', message: 'Not allowed' }])
        );
        vi.spyOn(store, 'fetchNote').mockRejectedValue(aProblem(500, []));
        const { changeStatus, error } = mountHost();

        return Promise.resolve(changeStatus('publish')).then(() => {
            expect(error.value).toBe('Not allowed');
        });
    });

    it('shows any other refusal in place without re-reading', () => {
        const store = useNoteStore();
        vi.spyOn(store, 'transitionNote').mockRejectedValue(
            aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }])
        );
        const reread = vi.spyOn(store, 'fetchNote').mockResolvedValue(MOVED);
        const { changeStatus, error } = mountHost();

        return Promise.resolve(changeStatus('publish')).then(() => {
            expect(error.value).toBeTruthy();
            expect(reread).not.toHaveBeenCalled();
        });
    });

    describe('a press while a move runs', () => {
        it('goes out once, and the second press answers nothing', () => {
            const { move, settle } = held();
            const { changeStatus, busy } = mountHost();

            const first = changeStatus('publish');
            const second = changeStatus('archive');

            expect(second).toBeUndefined();
            expect(move).toHaveBeenCalledTimes(1);
            expect(busy.value).toBe('publish');
            settle.resolve?.(MOVED);
            expect(first).toBeDefined();
            return first?.then(() => {
                expect(busy.value).toBeUndefined();
            });
        });

        it('lets a press after the answer go out', () => {
            const { move, settle } = held();
            const { changeStatus } = mountHost();

            const first = changeStatus('publish');
            settle.resolve?.(MOVED);
            expect(first).toBeDefined();
            return first?.then(() => {
                const third = changeStatus('archive');
                expect(move).toHaveBeenCalledTimes(2);
                expect(move).toHaveBeenLastCalledWith('ex-1', 'archive');
                settle.resolve?.(MOVED);
                return third;
            });
        });

        it('is free again after a 409, once the record is re-read', () => {
            const { store, settle } = held();
            const { changeStatus, busy } = mountHost();
            let busyDuringReread: string | undefined;
            vi.spyOn(store, 'fetchNote').mockImplementation(
                () =>
                    new Promise<Note>((resolve) => {
                        // The re-read is still running: busy must hold until it ends.
                        setTimeout(() => {
                            busyDuringReread = busy.value;
                            resolve(MOVED);
                        }, 0);
                    })
            );
            const first = changeStatus('publish');
            settle.reject?.(aProblem(409, [{ code: 'NOTE_NOT_PUBLISHABLE', message: 'No' }]));
            expect(first).toBeDefined();
            return first?.then(() => {
                expect(busyDuringReread).toBe('publish');
                expect(busy.value).toBeUndefined();
            });
        });

        it('is free again after a 500', () => {
            const { settle } = held();
            const { changeStatus, busy } = mountHost();

            const first = changeStatus('publish');
            settle.reject?.(aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]));
            expect(first).toBeDefined();
            return first?.then(() => {
                expect(busy.value).toBeUndefined();
            });
        });

        it('sends nothing and is not stuck when no note is routed', () => {
            const { move, settle } = held();
            routed = undefined;
            const { changeStatus, busy } = mountHost();

            expect(changeStatus('publish')).toBeUndefined();
            expect(busy.value).toBeUndefined();

            routed = 'ex-1';
            const again = changeStatus('publish');
            expect(move).toHaveBeenCalledTimes(1);
            settle.resolve?.(MOVED);
            return again;
        });
    });
});

describe('useNoteTransition, after the page is gone', () => {
    it('toasts which move failed, since no page is left to show it on', async () => {
        useSessionStore().setViewer({ id: 'u-1', email: 'a@x.test' });
        const settle = Promise.withResolvers<Note>();
        vi.spyOn(useNoteStore(), 'transitionNote').mockReturnValue(settle.promise);
        const wrapper = mount(Host, { global: { plugins: [i18n] } });
        const moved = hosted.current!.changeStatus('archive');

        wrapper.unmount();
        settle.reject(aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]));
        await moved;

        expect(useNotificationsStore().history.map(({ message }) => message)).toEqual([
            'The note could not be archived.'
        ]);
    });
});
