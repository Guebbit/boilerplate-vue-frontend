/**
 * @module
 * A write sent twice, or one whose answer was lost, is refused the second time although it was
 * done. These read the record again before the refusal is believed.
 * @see docs/understand/request-flow-strategies.md#forms-and-late-answers
 */
import { absentIs, rethrowUnlessAbsent } from '@/infrastructure/utils/errors.ts';

/**
 * Takes a delete answered 404 as done when the record cannot be read either.
 *
 * @param error - The delete's refusal; anything but a 404 is thrown at once.
 * @param read - Reads the record again.
 * @returns A promise resolving once the record is known gone, or rejecting with `error` itself.
 * @throws {unknown} `error` itself, when it is not a 404.
 */
export const orAlreadyGone = (error: unknown, read: () => Promise<unknown>): Promise<void> => {
    rethrowUnlessAbsent(error, 404);
    return read().then(
        () => {
            throw error;
        },
        (readError: unknown) => {
            if (!absentIs(readError, 404)) throw error;
        }
    );
};
