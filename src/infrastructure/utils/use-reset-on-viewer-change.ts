/**
 * @module
 * Keeps a store that holds ONE PERSON'S data from outliving that person's session.
 *
 * Pinia stores live as long as the page does. A cart or a wishlist loaded for one visitor would
 * otherwise still be in memory when the next one signs in, and show through until a refetch lands.
 * The hook calls the store's own reset when the viewer changes or leaves. The end of a session also
 * loads a new page (`app/router/fresh-page.ts`), so the hook is what covers a sign-in in another tab
 * and a load that could not be made.
 */
import { watch } from 'vue';
import { useSessionStore } from '@/infrastructure/session.ts';

/**
 * Calls `reset` whenever the signed-in person stops being the one the store was filled for.
 *
 * Nothing runs for the first sign-in (no one was there before) and nothing for a refresh of the
 * same person's record: only a change of id that had a previous id.
 *
 * @param reset - Empties the store's per-person state.
 */
export const useResetOnViewerChange = (reset: () => void): void => {
    const session = useSessionStore();

    /**
     * Vue `watch`: a getter source, so it fires on the id alone, not on every field of the viewer.
     * https://vuejs.org/api/reactivity-core.html#watch
     */
    watch(
        () => session.viewer?.id,
        (_current, previous) => {
            if (previous !== undefined) reset();
        }
    );
};
