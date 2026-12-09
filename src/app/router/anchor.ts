/**
 * @module
 * Waits for the element a link's `#fragment` names. A lazy component (a slot's item, a chunk
 * loaded on first visit) renders after the route does, so the router's scroll would find nothing.
 */

/**
 * How long a fragment's target is waited for, in milliseconds. Long enough for a lazy chunk on a
 * slow connection, short enough that a fragment naming nothing stops watching the page.
 */
export const ANCHOR_WAIT_MS = 3000;

/**
 * Resolves when an element with this id is in the page, or when the wait runs out.
 *
 * A MutationObserver watches the document for added elements instead of polling:
 * https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver
 * `childList` + `subtree` cover a node added at any depth.
 *
 * @param hash - A route's `hash`, with its leading `#`.
 * @param timeoutMs - How long to wait for it.
 * @returns Whether the element is there; `false` leaves the viewport alone.
 */
export const waitForAnchor = (hash: string, timeoutMs = ANCHOR_WAIT_MS): Promise<boolean> =>
    new Promise((resolve) => {
        // `getElementById`, not `querySelector`: a fragment like `#1abc` is a valid id but a bad selector.
        // eslint-disable-next-line unicorn/prefer-query-selector -- see above
        const exists = () => document.getElementById(hash.slice(1)) !== null;
        if (exists()) {
            resolve(true);
            return;
        }
        const observer = new MutationObserver(() => {
            if (!exists()) return;
            observer.disconnect();
            clearTimeout(timer);
            resolve(true);
        });
        const timer = setTimeout(() => {
            observer.disconnect();
            resolve(false);
        }, timeoutMs);
        observer.observe(document.body, { childList: true, subtree: true });
    });
