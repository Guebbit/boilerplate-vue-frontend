/**
 * @module
 * Whether the page that asked for something is still there when the answer lands: a late answer
 * must not move the person, and a late failure has no page left to be shown on.
 * @see docs/understand/request-flow-strategies.md#forms-and-late-answers
 */
import { onScopeDispose } from 'vue';

/**
 * Call during a component's setup.
 *
 * @returns Reads whether that component (or effect scope) is gone.
 */
export const usePageGone = (): (() => boolean) => {
    let gone = false;

    // `failSilently` (Vue 3.5): outside a scope there is no page that could go.
    onScopeDispose(() => {
        gone = true;
    }, true);
    return () => gone;
};
