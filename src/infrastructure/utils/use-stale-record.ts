/**
 * @module
 * What an edit form does when the record changed under it: a save answered 412, or a re-read
 * that moved a field under unsaved words (`holdWhileSubmitting`'s conflict). Says so in place (a
 * warning, not a failure: the record moved), offers "reload latest", and never resends the stale
 * edit on its own. A 412 with no field in conflict only asks to try again. Pairs with
 * `useBlockingError` (the message) and the transport's `etag.ts` (what sent the `If-Match`).
 * @see docs/understand/request-flow-strategies.md#conditional-writes
 */
import { ref, watch, type Ref } from 'vue';
import { translate } from '@/i18n';
import { isPreconditionFailed } from '@/infrastructure/utils/errors.ts';
import type { UseBlockingErrorReturn } from '@/infrastructure/utils/use-blocking-error.ts';

/**
 * Everything {@link useStaleRecord} returns.
 */
export interface UseStaleRecordReturn {
    /**
     * Whether the record is known to have moved: a refused save, or a conflict. Drives the
     * "reload latest" button; cleared by {@link reloadLatest} and {@link clear}.
     */
    isStale: Ref<boolean>;
    /**
     * Call first in a save's `.catch`: when the error is a 412 it shows the warning and returns
     * `true`, so the caller stops; otherwise it returns `false` and the caller handles the error.
     * A `conflict` that was given and is false means nobody else's words are known to be in the way.
     *
     * @param error - The rejected value, normally the envelope from `onResponseReject`.
     */
    handle: (error: unknown) => boolean;
    /**
     * Discards the local edit for the server's copy: clears the warning, then re-reads the record
     * (which also refreshes the `ETag` the next save will send).
     */
    reloadLatest: () => Promise<unknown>;
    /**
     * Clears the stale flag, typically right before the workflow's next attempt.
     */
    clear: () => void;
}

/**
 * One edit form's 412 handling.
 *
 * @param blocking - The form's own `useBlockingError()`, whose message slot shows the warning.
 * @param reload - Re-reads the record the form edits, discarding the local edit.
 * @param conflict - whether a field is in conflict: `holdWhileSubmitting`'s, or a ref the caller
 *  keeps itself. It raises the warning, drops it once it ends, and while false a 412 only asks to
 *  try again.
 * @returns See {@link UseStaleRecordReturn}.
 */
export const useStaleRecord = (
    blocking: Pick<UseBlockingErrorReturn, 'warn' | 'clear'>,
    reload: () => Promise<unknown>,
    conflict?: Readonly<Ref<boolean>>
): UseStaleRecordReturn => {
    /**
     * Whether the last save hit a 412.
     */
    const isStale = ref(false);

    /**
     * Shows a warning, and offers "reload latest".
     */
    const raise = (key = 'generic.error-stale-record') => {
        isStale.value = true;
        blocking.warn(translate(key));
    };

    if (conflict)
        watch(conflict, (collides) => {
            if (collides) {
                raise();
                return;
            }

            isStale.value = false;
            blocking.clear();
        });

    return {
        isStale,
        handle: (error) => {
            if (!isPreconditionFailed(error)) return false;
            raise(conflict?.value === false ? 'generic.error-save-again' : undefined);
            return true;
        },
        reloadLatest: () => {
            isStale.value = false;
            blocking.clear();
            // A re-read that failed leaves the conflict, and Save locked: say why again.
            return reload().finally(() => {
                if (conflict?.value) raise();
            });
        },
        clear: () => {
            isStale.value = false;
        }
    };
};
