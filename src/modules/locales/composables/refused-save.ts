/**
 * @module
 * What a dictionary save that did not come back clean may have left behind, judged from a second
 * read of the word. Shared by the dictionary board and the entries page.
 * @see docs/modules/locales.md#the-story
 */
import {
    absentIs,
    hasErrorCode,
    isAnswered,
    isPreconditionFailed
} from '@/infrastructure/utils/errors.ts';
import { ERROR_CODES } from '@api/error-codes';
import type { LocaleEntry } from '@types';

/**
 * Whether nobody said what a write did: no answer at all, or a proxy's own 502 or 504.
 *
 * @param error - The write's rejection.
 */
export const isUnanswered = (error: unknown): boolean =>
    !isAnswered(error) || absentIs(error, 502, 504);

/**
 * Whether the stored word may no longer be the one the save was typed over, so it is read again:
 * the server said so (a 412, or a create whose key is taken), or nobody answered.
 *
 * @param error - The write's rejection.
 */
export const mayHaveMoved = (error: unknown): boolean =>
    isPreconditionFailed(error) ||
    hasErrorCode(error, ERROR_CODES.LOCALE_ENTRY_KEY_EXISTS) ||
    isUnanswered(error);

/**
 * What the second read of the word says about a save:
 *
 * - `stored`: it holds the text just sent.
 * - `untouched`: there is no word, or it is as it was read.
 * - `own`: it holds an earlier save of this person's that nobody answered.
 * - `changed`: somebody else wrote it.
 *
 * @param stored - The word as read now.
 * @param sent - The text of the save.
 * @param basis - The word as it was when typing began; none for an empty cell.
 * @param unanswered - The last text sent without an answer and not confirmed stored.
 */
export const judgeStored = (
    stored: LocaleEntry | undefined,
    sent: string,
    basis: LocaleEntry | undefined,
    unanswered: string | undefined
): 'stored' | 'untouched' | 'own' | 'changed' => {
    if (stored?.value === sent) return 'stored';
    if (!stored || stored.etag === basis?.etag) return 'untouched';
    return stored.value === unanswered ? 'own' : 'changed';
};
