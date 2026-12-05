/**
 * @module
 * `use-cell-saves.ts` — one write per cell at a time. A held `write` stands for the request in
 * flight, so what is asserted is what a second ask does while it travels and after it settles.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { effectScope } from 'vue';
import { useCellSaves } from '../composables/use-cell-saves.ts';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';

/**
 * A write that settles when the test says so.
 */
const held = () => {
    const deferred = Promise.withResolvers<undefined>();
    return {
        promise: deferred.promise,
        resolve: () => deferred.resolve(undefined),
        reject: deferred.reject
    };
};

/**
 * Signs a viewer in, by id only.
 */
const signIn = (id: string) => useSessionStore().setViewer(asStub<SessionViewer>({ id }));

beforeEach(() => {
    setActivePinia(createPinia());
    signIn('ada');
});

describe('useCellSaves', () => {
    it('sends one write for two saves of one id, then asks again once after it', () => {
        const saves = useCellSaves();
        const first = held();
        const write = vi.fn(() => first.promise);
        const again = vi.fn();

        const running = saves.save('a', { write, again, onFailure: vi.fn() });
        const waiting = saves.save('a', { write, again, onFailure: vi.fn() });
        const waitingAgain = saves.save('a', { write, again, onFailure: vi.fn() });

        expect(waiting).toBeUndefined();
        expect(waitingAgain).toBeUndefined();
        expect(write).toHaveBeenCalledOnce();
        expect(again).not.toHaveBeenCalled();
        first.resolve();
        return running!.then((landed) => {
            expect(landed).toBe(true);
            expect(write).toHaveBeenCalledOnce();
            expect(again).toHaveBeenCalledOnce();
            expect(saves.running.has('a')).toBe(false);
        });
    });

    it('runs two ids together', () => {
        const saves = useCellSaves();
        const write = vi.fn(() => held().promise);

        const first = saves.save('a', { write, again: vi.fn(), onFailure: vi.fn() });
        const second = saves.save('b', { write, again: vi.fn(), onFailure: vi.fn() });

        expect(first).toBeDefined();
        expect(second).toBeDefined();
        expect(write).toHaveBeenCalledTimes(2);
    });

    it('reports a failure, drops the waiting save and frees the id', () => {
        const saves = useCellSaves();
        const first = held();
        const onFailure = vi.fn();
        const again = vi.fn();
        const failure = new Error('nope');

        const running = saves.save('a', { write: () => first.promise, again, onFailure });
        expect(saves.save('a', { write: vi.fn(), again, onFailure })).toBeUndefined();
        first.reject(failure);
        return running!.then((landed) => {
            expect(landed).toBe(false);
            expect(onFailure).toHaveBeenCalledExactlyOnceWith(failure);
            expect(again).not.toHaveBeenCalled();
            expect(saves.running.has('a')).toBe(false);
            expect(
                saves.save('a', { write: () => Promise.resolve(), again, onFailure })
            ).toBeDefined();
        });
    });

    it('reads a cell that failed and is being retried as not settling, until its text changes', () => {
        const saves = useCellSaves();
        const failing = held();
        const retry = held();

        const failed = saves.save('a', {
            write: () => failing.promise,
            again: vi.fn(),
            onFailure: vi.fn()
        });
        expect(saves.isSettling('a')).toBe(true);
        failing.reject(new Error('nope'));
        return failed!.then(() => {
            expect(saves.isSettling('a')).toBe(false);

            const retried = saves.save('a', {
                write: () => retry.promise,
                again: vi.fn(),
                onFailure: vi.fn()
            });
            expect(saves.isSettling('a')).toBe(false);

            saves.forgetFailure('a');
            expect(saves.isSettling('a')).toBe(true);
            retry.resolve();
            return retried;
        });
    });

    it('runs a waiting save after the scope that asked was disposed', () => {
        const scope = effectScope();
        const saves = scope.run(() => useCellSaves())!;
        const first = held();
        const again = vi.fn();

        const running = saves.save('a', { write: () => first.promise, again, onFailure: vi.fn() });
        expect(saves.save('a', { write: vi.fn(), again, onFailure: vi.fn() })).toBeUndefined();
        scope.stop();
        first.resolve();
        return running!.then(() => {
            expect(again).toHaveBeenCalledOnce();
        });
    });

    it('does not run a waiting save as the next person', () => {
        const saves = useCellSaves();
        const first = held();
        const again = vi.fn();

        const running = saves.save('a', { write: () => first.promise, again, onFailure: vi.fn() });
        expect(saves.save('a', { write: vi.fn(), again, onFailure: vi.fn() })).toBeUndefined();
        signIn('grace');
        first.resolve();
        return running!.then(() => {
            expect(again).not.toHaveBeenCalled();
        });
    });
});
