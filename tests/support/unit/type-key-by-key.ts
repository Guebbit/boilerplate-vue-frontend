/**
 * @module
 * Typing as a person does: one character at a time, each appended to what the box shows by then. A
 * single `setValue` of the whole text is a paste, and takes another path through an input handler.
 */
import { flushPromises, type DOMWrapper } from '@vue/test-utils';

/**
 * Types `text` into a box, one keystroke after another.
 *
 * @param box - The input.
 * @param text - What is typed.
 * @param read - Reads the value under watch once a keystroke has landed.
 * @returns What `read` answered after each keystroke.
 */
export const typeKeyByKey = async <T>(
    box: Pick<DOMWrapper<HTMLInputElement>, 'element' | 'setValue'>,
    text: string,
    read: () => T
): Promise<T[]> => {
    const seen: T[] = [];
    for (const character of text) {
        await box.setValue(box.element.value + character);
        await flushPromises();
        seen.push(read());
    }
    return seen;
};
