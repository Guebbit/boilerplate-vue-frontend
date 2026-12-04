/**
 * @module
 * Pinia store implementing `globalThis.confirm()` as an async, themeable, queued promise: callers
 * push a request and await the resolution; `DialogHost` renders the queue's head and answers it.
 */

import { ref } from 'vue';
import type { RouteLocationRaw } from 'vue-router';
import { defineStore } from 'pinia';

/**
 * What a confirmation asks, and how it is dressed.
 *
 * Copy only — every string arrives already translated, because this store is design-system code
 * and owns no dictionary. The caller has `t()`; the store has a promise.
 */
export interface DialogRequest {
    /**
     * Optional heading. Omitted, the message stands alone.
     */
    title?: string;
    /**
     * The question. Required: a confirmation with nothing to confirm is a bug.
     *
     * For a `color: 'error'` confirm about ONE row from a list — a delete, a revoke, a
     * removal — this MUST name that row: `t('…-page.confirm-delete', { name: item.title })`,
     * never a bare "delete this item?". Two rows in a list share a component; they do not share
     * an identity, and "this one" answers a question the visitor did not ask. A bulk or
     * self-only action (clear every expired token, delete YOUR OWN account) has nothing else to
     * name and is the one exception.
     */
    message: string;
    /**
     * Label of the button that resolves `true`. The host falls back to its generic label.
     */
    confirmLabel?: string;
    /**
     * Label of the button that resolves `false`. The host falls back to its generic label.
     */
    cancelLabel?: string;
    /**
     * Colour of the confirming button — `error` for a destructive action, the default otherwise.
     */
    color?: 'primary' | 'error' | 'warning';
    /**
     * One link below the question, opened in a new tab so the question stays open, and a note
     * under it. Both arrive already translated and the location already localized: this store
     * and the host build no routes.
     */
    link?: { to: RouteLocationRaw; label: string; note: string };
}

/**
 * One pending question: what was asked, plus how to answer it.
 */
interface DialogEntry extends DialogRequest {
    /**
     * Monotonically increasing id, oldest-first ordering key.
     */
    id: number;
    /**
     * Settles the caller's promise with the viewer's answer.
     */
    resolve: (answer: boolean) => void;
}

/**
 * The app's one modal confirmation, as a promise.
 *
 * `globalThis.confirm()` is synchronous, un-themed, unreachable by the design tokens and the
 * translation tier, and it blocks the event loop — a half-typed cell loses its focus behind it.
 * This is the same contract made asynchronous: `confirm(request)` resolves `true` when the viewer
 * accepts and `false` when they decline, close the dialog, or press Escape — so a caller writes
 * `.then((accepted) => { if (!accepted) return; ... })` and nothing else changes.
 *
 * Questions QUEUE rather than replace: two components asking at once — a row delete racing a
 * navigation guard — each get their answer in order, and neither resolves on the other's click.
 *
 * The rendering lives in `ui/organisms/DialogHost.vue`, mounted once by the layout. This
 * store neither imports Vuetify nor knows what a dialog looks like; it holds the queue and the
 * promises, which is what makes it testable in jsdom without a component tree.
 */
export const useDialogStore = defineStore('dialog', () => {
    /**
     * Pending questions, oldest first. The host renders the first one.
     */
    const queue = ref<DialogEntry[]>([]);

    /**
     * Source of {@link DialogEntry.id}; increments once per {@link confirm} call.
     */
    let nextId = 1;

    /**
     * Asks the viewer. Resolves with their answer once they give one.
     *
     * @param request - What to ask, already translated.
     * @returns A promise resolving `true` on accept, `false` on decline or dismiss. Never rejects.
     */
    const confirm = (request: DialogRequest): Promise<boolean> =>
        new Promise<boolean>((resolve) => {
            queue.value.push({ ...request, id: nextId++, resolve });
        });

    /**
     * Answers the question at the front of the queue. Called by the host, once per click.
     *
     * @param answer - `true` for the confirming button, `false` for anything else.
     */
    const answer = (answer: boolean) => {
        const entry = queue.value.shift();
        entry?.resolve(answer);
    };

    /**
     * Declines every pending question at once, for a person who left while it was open.
     */
    const declineAll = () => {
        for (const entry of queue.value.splice(0)) entry.resolve(false);
    };

    return { queue, confirm, answer, declineAll };
});
