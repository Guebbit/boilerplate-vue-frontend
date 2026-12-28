/**
 * @module
 * A write sent twice, or one whose answer was lost, is refused the second time although it was
 * done. These read the record again before the refusal is believed.
 * @see docs/understand/request-flow-strategies.md#conditional-writes
 */
import { absentIs } from '@/infrastructure/utils/errors.ts';

/**
 * Takes a write as done when the record, read again, holds what it asked for.
 *
 * @param error - The write's refusal.
 * @param read - Reads the record; it stores what it finds, so the tag it takes is never newer than
 *  the record held.
 * @param holds - Whether the record holds what the write asked for.
 * @returns A promise resolving with the record, or rejecting with `error` itself.
 */
export const orAlreadyDone = <T>(
    error: unknown,
    read: () => Promise<T>,
    holds: (record: T) => boolean
): Promise<T> =>
    read().then(
        (record) => {
            if (!holds(record)) throw error;
            return record;
        },
        () => {
            throw error;
        }
    );

/**
 * Takes a delete answered 404 as done when the record cannot be read either.
 *
 * @param error - The delete's refusal; anything but a 404 is thrown at once.
 * @param read - Reads the record, as in {@link orAlreadyDone}.
 * @returns A promise resolving once the record is known gone, or rejecting with `error` itself.
 * @throws {unknown} `error` itself, when it is not a 404.
 */
export const orAlreadyGone = (error: unknown, read: () => Promise<unknown>): Promise<void> => {
    if (!absentIs(error, 404)) throw error;
    return read().then(
        () => {
            throw error;
        },
        (readError: unknown) => {
            if (!absentIs(readError, 404)) throw error;
        }
    );
};
