/**
 * @module
 * The app's "the next person starts empty" watcher, installed as `main.ts` does at boot, for a
 * module spec that expects a person's cached records to leave with them: a module may not import
 * `@/app` itself.
 */
import { ref } from 'vue';
import { forgetQueriesOnViewerChange } from '@/app/forget-viewer-queries.ts';
import { asStub } from '../stub.ts';

/**
 * Starts the watcher on the active pinia, so call it after `setActivePinia`. Only the route's `meta`
 * is read, and an empty one is open to everybody.
 */
export const forgetViewerQueries = (): void => {
    forgetQueriesOnViewerChange(asStub({ currentRoute: ref({ meta: {} }) }));
};
