/**
 * @module
 * One write per cell at a time. A save asked while one for the same cell travels is not sent in
 * parallel: it waits, and runs after the first with whatever the cell holds then. Shared by the
 * dictionary board and the entries page, which both save a text field on blur or Enter.
 */
import { onScopeDispose, reactive } from 'vue';
import { useSessionStore } from '@/infrastructure/session.ts';

/**
 * What one save is made of.
 */
export interface CellSave {
    /**
     * The request, sent when the cell is free. The caller's "is there anything to save?" checks run
     * before {@link CellSaves.save}, not in here.
     */
    write: () => Promise<unknown>;
    /**
     * The same save asked again, run after the one before it settled: it reads the cell afresh and
     * does nothing when nothing is left to save.
     */
    again: () => unknown;
    /**
     * What a failed `write` shows: the cell's message and the report.
     */
    onFailure: (error: unknown) => void;
}

/**
 * Per-cell save queue of one editor.
 *
 * @returns `running` and `save` are the queue; `forgetFailure` and `isSettling` tell a failed cell
 *  from one whose write is still on its way; `isGone` tells a failure that the screen is no longer
 *  there to show.
 */
export function useCellSaves() {
    /**
     * Who is signed in: a waiting save must never go out as the next person.
     */
    const session = useSessionStore();

    /**
     * Ids whose write is on its way.
     */
    const running = reactive(new Set<string>());

    /**
     * Ids whose last write failed, until their text changes.
     */
    const failed = reactive(new Set<string>());

    /**
     * The screen that owns this queue is gone, so a failure has no cell left to carry its message.
     * Only the failure handler reads it: a save already waiting still runs.
     */
    let gone = false;

    // `true`: a queue made outside a screen (a test, a script) has no scope to leave, and says nothing.
    onScopeDispose(() => {
        gone = true;
    }, true);

    /**
     * The one save each id has waiting, already bound to the viewer who asked for it.
     */
    const waiting = new Map<string, () => unknown>();

    /**
     * One write per cell at a time; a save asked meanwhile runs after it, with what the cell holds
     * then. A failed write drops the waiting one: the message is on the cell and the text is kept,
     * so no second request carries the same text.
     *
     * @param id - The cell.
     * @param save - The write, its repeat and its failure.
     * @returns The write's promise (`true` when it landed), or `undefined` when the save waits.
     */
    const save = (id: string, { write, again, onFailure }: CellSave) => {
        // Whoever typed it: after a plain leave it still runs, as the same viewer.
        const asked = session.viewer?.id;
        if (running.has(id)) {
            waiting.set(id, () => {
                if (session.viewer?.id === asked) again();
            });
            return undefined;
        }
        running.add(id);
        return write()
            .then(
                () => {
                    failed.delete(id);
                    return true;
                },
                (error: unknown) => {
                    failed.add(id);
                    waiting.delete(id);
                    onFailure(error);
                    return false;
                }
            )
            .finally(() => {
                running.delete(id);
                const next = waiting.get(id);
                waiting.delete(id);
                next?.();
            });
    };

    /**
     * Forgets a cell's failure: its text changed, so the next write is a fresh attempt.
     */
    const forgetFailure = (id: string) => {
        failed.delete(id);
    };

    /**
     * A write is on its way and nothing says it will fail.
     */
    const isSettling = (id: string) => running.has(id) && !failed.has(id);

    /**
     * Whether the owning screen was left.
     */
    const isGone = () => gone;

    return { running, save, forgetFailure, isSettling, isGone };
}
