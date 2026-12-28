/**
 * @module
 * In any module: a composable earns its place by having two callers. This one is "ask the server
 * for an event, say how it went, and re-read when the answer is that someone got there first".
 * Here: the status door, used by the detail and the edit screen.
 * Delete it if: your record has no action door with a 409.
 * @see docs/understand/request-flow-strategies.md#conditional-writes
 */
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { absentIs } from '@/infrastructure/utils/errors.ts';
import { singleFlight } from '@/infrastructure/utils/single-flight.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useNoteStore, type NoteEvent } from '../store';
import type { NoteStatus } from '@types';

/**
 * The status each event leaves a note in.
 */
const REACHED: Readonly<Record<NoteEvent, NoteStatus>> = {
    publish: 'published',
    archive: 'archived',
    unarchive: 'draft'
};

/**
 * The status door for one routed note.
 *
 * A 409 means the move is not open any more: the record is re-read past the cache, so the buttons
 * show what the server now offers. A note already in the status asked for is told as done, since a
 * press the browser sent twice reads this way; otherwise the refusal shows in place. The next PATCH
 * from an open edit form goes out unconditional, because the transport drops a stale `If-Match` on
 * a forced read (`infrastructure/http/etag.ts`).
 *
 * A press made while a move runs is dropped: the second request would only meet a 409 for a move
 * that worked.
 *
 * @param id - The routed note's id, read when a move is asked for.
 * @returns `changeStatus`, `busy` (the event being applied, `undefined` when none), the
 * blocked-state `error`, and `clearError`.
 */
export const useNoteTransition = (id: () => string | undefined) => {
    const { t } = useI18n();

    const { addMessage } = useNotificationsStore();

    const store = useNoteStore();

    /**
     * The event last asked for, so a failure told after the page is gone can name it.
     */
    let asked: NoteEvent | undefined;

    const {
        message: error,
        report,
        clear: clearError
    } = useBlockingError(() => t(`note-status-failed.${asked ?? 'publish'}`));

    /**
     * The event being applied, `undefined` when none.
     */
    const busy = ref<NoteEvent>();

    /**
     * Says the move was made.
     */
    const succeeded = () => {
        addMessage(t('note-target-page.success-status'));
    };

    /**
     * Applies a lifecycle event to the note, toasting a success and blocking in place on a failure.
     * Dropped (answers `undefined`) while a move is running, or when there is no routed id.
     *
     * @param event - The event to apply.
     * @param refusalText - What to say if it is refused, in place of the server's message.
     * @returns A promise settling once the move was answered and any re-read finished.
     */
    const changeStatus = singleFlight((event: NoteEvent, refusalText?: string) => {
        const target = id();
        if (!target) return undefined;
        clearError();
        busy.value = event;
        asked = event;
        return store
            .transitionNote(target, event)
            .then(succeeded)
            .catch((error_: unknown) => {
                if (!absentIs(error_, 409)) {
                    report(error_, refusalText);
                    return undefined;
                }

                return (
                    store
                        .fetchNote(target, { forced: true })
                        // The refusal below is what the person is told.
                        .catch(() => undefined)
                        .then((note) => {
                            if (note?.status === REACHED[event]) succeeded();
                            else report(error_, refusalText);
                        })
                );
            })
            .finally(() => {
                busy.value = undefined;
            });
    });

    return { changeStatus, busy, error, clearError };
};
