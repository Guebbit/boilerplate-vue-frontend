/**
 * @module
 * Pinia store for the step-up prompt's open/closed state: the queued-promise shape `ui/dialog.ts`
 * uses, but resolving `void` rather than `boolean` — a step-up answers "a fresh session now
 * exists", not a yes/no. Lives in `infrastructure/` rather than `ui/` because `step-up.ts` reads
 * it directly and the infrastructure tier may not import `ui` — see `eslint.config.ts`'s tier
 * rules. A sign-in module that has a step-up contributes the dialog, through the `app-dialogs`
 * slot; the dialog makes the re-authentication call and adopts the fresh session.
 */

import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';

/**
 * One pending step-up request: settles once the dialog resolves it.
 */
interface PendingStepUp {
    /**
     * What the server said the re-authentication must also prove (`details.methods` of the 401),
     * e.g. `['otp']` for an account with a second factor armed. Empty when only recency is asked.
     */
    requiredMethods: readonly string[];
    /**
     * Settles the caller's promise once a fresh session exists.
     */
    resolve: () => void;
    /**
     * Settles the caller's promise with the reason the prompt did NOT end in a fresh session: the
     * visitor closed it, moved to another page, or stopped being the viewer.
     */
    reject: (reason: unknown) => void;
}

/**
 * The one step-up prompt the app ever shows at a time.
 *
 * `infrastructure/http/step-up.ts` is single-flight already — it never calls
 * {@link requestStepUp} a second time while one is outstanding — so this store only ever holds
 * ONE pending entry, unlike `ui/dialog.ts`'s queue of independent confirmations.
 */
export const useReauthPromptStore = defineStore('reauth-prompt', () => {
    /**
     * The live prompt, or `undefined` when nothing is asking.
     */
    const pending = ref<PendingStepUp>();

    /**
     * Whether the prompt should be showing.
     */
    const isOpen = computed(() => Boolean(pending.value));

    /**
     * What the open prompt must collect beyond the first proof — empty while closed.
     */
    const requiredMethods = computed(() => pending.value?.requiredMethods ?? []);

    /**
     * Opens the prompt. Called by the step-up interceptor, never directly by a component.
     *
     * @param requiredMethods - The 401's `details.methods`: what the answer must also prove.
     * @returns A promise resolving once {@link resolveStepUp} is called, rejected by
     *  {@link rejectStepUp}.
     */
    const requestStepUp = (requiredMethods: readonly string[] = []): Promise<void> =>
        new Promise((resolve, reject) => {
            pending.value = { requiredMethods, resolve, reject };
        });

    /**
     * Answers the live prompt with success — a fresh session now exists.
     */
    const resolveStepUp = () => {
        pending.value?.resolve();
        pending.value = undefined;
    };

    /**
     * Answers the live prompt with failure: no password was re-proved. Called by the dialog when
     * the visitor closes it, and by the router on a change of page.
     *
     * @param reason - Forwarded to the interceptor's rejection; never shown to the visitor
     *  directly.
     */
    const rejectStepUp = (reason: unknown) => {
        pending.value?.reject(reason);
        pending.value = undefined;
    };

    /**
     * A prompt opened for one person must not be answered by the next: when the viewer changes or
     * leaves, the parked requests each get their own 401 back and the dialog closes. Does nothing
     * with nothing pending.
     */
    useResetOnViewerChange(() => rejectStepUp(new Error('REAUTH_VIEWER_CHANGED')));

    return { isOpen, requiredMethods, requestStepUp, resolveStepUp, rejectStepUp };
});
