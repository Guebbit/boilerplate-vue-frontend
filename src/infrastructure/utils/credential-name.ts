/**
 * @module
 * The public name of a pasted credential. A whole secret must not land in a filter's address, the
 * browser's history or a request log.
 */
import { nextTick } from 'vue';

/**
 * A pasted whole key or personal token (`sk_` or `pat_`, then 8, `_` and the secret), even after
 * "Bearer ", cut to its public name: the prefix and the 8. The name is all the trail stores.
 *
 * A paste often carries a space or a newline, so the value is trimmed first.
 *
 * @param value - What the visitor typed or a link carried.
 * @returns The trimmed value, or the public name when it held a whole credential.
 */
export const toKeyName = (value?: string): string | undefined => {
    const trimmed = value?.trim();
    // Group 1 is the public name: the 8 characters after the prefix, then the `_` that starts the secret.
    return trimmed?.match(/((?:sk|pat)_[\w-]{8})_/)?.[1] ?? trimmed;
};

/**
 * Writes what a filter box holds as a name only, and makes the box show it. A cut that leaves the
 * filter as it was re-renders nothing, so the box would keep the pasted secret: the filter is then
 * emptied for one tick.
 *
 * @param filters - The live filters, whose `credential` the box is bound to.
 * @param value - What was typed or pasted.
 */
export const writeKeyName = (filters: { credential?: string }, value: string) => {
    const name = toKeyName(value);
    if (name !== filters.credential || name === value.trim()) {
        filters.credential = name;
        return;
    }

    filters.credential = '';
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nothing to await or fail
    void nextTick(() => {
        filters.credential = name;
    });
};
