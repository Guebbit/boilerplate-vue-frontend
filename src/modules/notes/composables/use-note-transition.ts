/**
 * @module
 * In any module: a composable earns its place by having two callers. This one is "ask the server
 * for an event, say how it went, and re-read when the answer is that someone got there first".
 * Here: the status door, used by the detail and the edit screen.
 * Delete it if: your record has no action door with a 409.
 * @see docs/understand/request-flow-strategies.md#conditional-writes
 */
import { useI18n } from 'vue-i18n';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { absentIs } from '@/infrastructure/utils/errors.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useNoteStore, type NoteEvent } from '../store';

/**
 * The status door for one routed note.
 *
 * A 409 means the move is not open any more (a peer moved it first): the message shows in place
 * and the record is re-read past the cache, so the buttons show what the server now offers. The
 * next PATCH from an open edit form goes out unconditional, because the transport drops a stale
 * `If-Match` on a forced read (`infrastructure/http/etag.ts`).
 *
 * @param id - The routed note's id, read when a move is asked for.
 * @returns `changeStatus`, the blocked-state `error`, and `clearError`.
 */
export const useNoteTransition = (id: () => string | undefined) => {
    const { t } = useI18n();

    const { addMessage } = useNotificationsStore();

    const store = useNoteStore();

    const { message: error, report, clear: clearError } = useBlockingError();

    /**
     * Applies a lifecycle event to the note, toasting a success and blocking in place on a failure.
     *
     * @param event - The event to apply.
     * @returns A promise settling once the move was answered and any re-read finished.
     */
    const changeStatus = (event: NoteEvent) => {
        const target = id();
        if (!target) return Promise.resolve();
        clearError();
        return store
            .transitionNote(target, event)
            .then(() => {
                addMessage(t('note-target-page.success-status'));
            })
            .catch((error_: unknown) => {
                report(error_);
                if (absentIs(error_, 409)) return store.fetchNote(target, { forced: true });
            });
    };

    return { changeStatus, error, clearError };
};
