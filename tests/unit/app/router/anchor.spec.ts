/**
 * `waitForAnchor` — resolves true as soon as the element a fragment names is in the page, even
 * when a lazy component adds it later, and false once the wait runs out.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { waitForAnchor } from '@/app/router/anchor.ts';

afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

/**
 * Adds an element with this id to the page.
 *
 * @param id - The id the element carries.
 */
const addElement = (id: string) => {
    const element = document.createElement('li');
    element.id = id;
    document.body.append(element);
};

describe('waitForAnchor', () => {
    it('is true at once for an element already in the page', () => {
        addElement('here');

        return expect(waitForAnchor('#here')).resolves.toBe(true);
    });

    it('waits for an element a lazy component adds later, nested or not', () => {
        const result = waitForAnchor('#late');
        const wrapper = document.createElement('ul');
        document.body.append(wrapper);
        wrapper.innerHTML = '<li id="late"></li>';

        return expect(result).resolves.toBe(true);
    });

    it('is false when nothing carries the id before the wait runs out', () => {
        vi.useFakeTimers();
        const result = waitForAnchor('#never', 3000);
        addElement('other');
        vi.advanceTimersByTime(3000);

        return expect(result).resolves.toBe(false);
    });

    it('takes an id that is no valid selector', () => {
        addElement('1abc');

        return expect(waitForAnchor('#1abc')).resolves.toBe(true);
    });
});
