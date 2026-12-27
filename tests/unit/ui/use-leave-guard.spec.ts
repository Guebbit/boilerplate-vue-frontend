/**
 * @module
 * `useLeaveGuard` — a dirty staff form asks before a navigation throws it away, and stays silent
 * when nothing would be lost: clean, just saved, or the session already over.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { useDialogStore } from '@/ui/dialog.ts';

/** The leave guard the composable registered, captured from the mocked router hook. */
const registered = vi.hoisted(() => ({ guard: undefined as undefined | (() => unknown) }));

vi.mock('vue-router', () => ({
    onBeforeRouteLeave: (guard: () => unknown) => {
        registered.guard = guard;
    }
}));

describe('useLeaveGuard', () => {
    /** Whether the form reads dirty; the tests flip it. */
    const dirty = ref(false);

    /** Whether the viewer is still signed in. */
    let signedIn: boolean;

    /** The answer the dialog gives when asked. */
    let answer: boolean;

    /** Spy standing in for `useDialogStore().confirm`. */
    let confirm: ReturnType<typeof vi.fn<() => Promise<boolean>>>;

    /** The composable's return value for the current test. */
    let guard: ReturnType<typeof useLeaveGuard>;

    /** The scope the composable runs in; stopped after each test so no listener outlives it. */
    let scope: ReturnType<typeof effectScope>;

    beforeEach(() => {
        setActivePinia(createPinia());
        dirty.value = false;
        answer = true;
        signedIn = true;
        confirm = vi.fn<() => Promise<boolean>>(() => Promise.resolve(answer));
        useDialogStore().confirm = confirm;
        scope = effectScope();
        guard = scope.run(() => useLeaveGuard(dirty, () => signedIn)) ?? {
            markSaved: () => undefined
        };
    });

    afterEach(() => {
        scope.stop();
    });

    it('lets a clean form leave without asking', () => {
        expect(registered.guard?.()).toBe(true);
        expect(confirm).not.toHaveBeenCalled();
    });

    it('asks when the form is dirty, and cancels the leave when the viewer stays', async () => {
        dirty.value = true;
        answer = false;

        await expect(registered.guard?.()).resolves.toBe(false);
        expect(confirm).toHaveBeenCalledTimes(1);
    });

    it('asks in the caller`s own words when given them, and in the default ones for any left out', async () => {
        scope.stop();
        scope = effectScope();
        scope.run(() =>
            useLeaveGuard(dirty, () => signedIn, undefined, {
                title: 'Leave without saving your codes?',
                confirmLabel: 'Leave anyway'
            })
        );
        dirty.value = true;

        await registered.guard?.();

        expect(confirm).toHaveBeenCalledWith(
            expect.objectContaining({
                title: 'Leave without saving your codes?',
                confirmLabel: 'Leave anyway',
                cancelLabel: expect.any(String) as string
            })
        );
    });

    it('lets a dirty form leave when the viewer accepts', async () => {
        dirty.value = true;

        await expect(registered.guard?.()).resolves.toBe(true);
    });

    it('stays silent after a save, even while the form still reads dirty', () => {
        dirty.value = true;
        guard.markSaved();

        expect(registered.guard?.()).toBe(true);
        expect(confirm).not.toHaveBeenCalled();
    });

    it('still asks after a save that changed nothing', async () => {
        guard.markSaved();
        dirty.value = true;

        await registered.guard?.();
        expect(confirm).toHaveBeenCalledTimes(1);
    });

    it('asks again once a saved form is clean and then typed in again', async () => {
        dirty.value = true;
        await nextTick();
        guard.markSaved();
        dirty.value = false;
        await nextTick();
        dirty.value = true;

        await registered.guard?.();
        expect(confirm).toHaveBeenCalledTimes(1);
    });

    it('stays silent when the session is already over', () => {
        dirty.value = true;
        signedIn = false;

        expect(registered.guard?.()).toBe(true);
        expect(confirm).not.toHaveBeenCalled();
    });

    it('asks the browser to confirm closing the tab only while the form holds work', async () => {
        const event = new Event('beforeunload', { cancelable: true });
        dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);

        dirty.value = true;
        await nextTick();
        const dirtyEvent = new Event('beforeunload', { cancelable: true });
        dispatchEvent(dirtyEvent);
        expect(dirtyEvent.defaultPrevented).toBe(true);

        guard.markSaved();
        await nextTick();
        const savedEvent = new Event('beforeunload', { cancelable: true });
        dispatchEvent(savedEvent);
        expect(savedEvent.defaultPrevented).toBe(false);
    });

    describe('with a `commit` step', () => {
        /** What `commit` answers: whether anything is still unsaved. */
        let unsaved: boolean;

        /** The calls `commit` got, and the field it saw focused when it ran. */
        const commit = vi.fn<() => boolean>();

        /** A field the person was typing in, attached so focus is real. */
        let field: HTMLInputElement;

        /** The scope of the guarded form under test. */
        let committed: ReturnType<typeof effectScope>;

        beforeEach(() => {
            unsaved = true;
            commit.mockReset();
            commit.mockImplementation(() => {
                // The real step blurs the focused cell, which is what saves it.
                field.blur();
                return unsaved;
            });
            field = document.createElement('input');
            document.body.append(field);
            field.focus();
            committed = effectScope();
            committed.run(() => useLeaveGuard(dirty, () => signedIn, commit));
            dirty.value = true;
        });

        afterEach(() => {
            committed.stop();
            field.remove();
        });

        it('leaves without a question when the commit left nothing unsaved', () => {
            unsaved = false;

            expect(registered.guard?.()).toBe(true);
            expect(commit).toHaveBeenCalledTimes(1);
            expect(confirm).not.toHaveBeenCalled();
        });

        it('asks once when the commit left something unsaved', async () => {
            await expect(registered.guard?.()).resolves.toBe(true);

            expect(commit).toHaveBeenCalledTimes(1);
            expect(confirm).toHaveBeenCalledTimes(1);
        });

        it('does not call the commit when the form is clean or the session is over', () => {
            dirty.value = false;
            expect(registered.guard?.()).toBe(true);
            dirty.value = true;
            signedIn = false;
            expect(registered.guard?.()).toBe(true);

            expect(commit).not.toHaveBeenCalled();
        });

        it('never calls the commit for a tab close, which asks about all of it', async () => {
            await nextTick();
            const event = new Event('beforeunload', { cancelable: true });
            dispatchEvent(event);

            expect(event.defaultPrevented).toBe(true);
            expect(commit).not.toHaveBeenCalled();
        });

        it('gives the focus back to the field the commit blurred when the viewer stays', async () => {
            answer = false;

            await expect(registered.guard?.()).resolves.toBe(false);
            await nextTick();

            expect(document.activeElement).toBe(field);
        });

        it('leaves the focus alone when the viewer leaves', async () => {
            await expect(registered.guard?.()).resolves.toBe(true);
            await nextTick();

            expect(document.activeElement).not.toBe(field);
        });
    });
});
