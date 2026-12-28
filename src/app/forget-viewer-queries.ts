/**
 * @module
 * The next person starts empty: when the signed-in person leaves or is replaced, every answer the
 * toolkit cached for them goes, and every held `ETag`.
 *
 * Why here:    toolkit query keys carry no viewer and `staleTime` is an hour, so without this a
 *              list one person read is served to the next with no request.
 * Owns:        the query cache, for every module. A CRUD module needs no code of its own.
 * Not owned:   a store's own refs (`useResetOnViewerChange`) and a page's own values (the layout
 *              rebuilds the page, and the end of a session loads a new one).
 *
 * @see docs/understand/security.md#when-the-person-changes
 */
import { watch } from 'vue';
import type { Query } from '@tanstack/vue-query';
import type { Router } from 'vue-router';
import { clearEtags } from '@/infrastructure/http/etag.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { canAccess } from '@/kernel/route-access.ts';

/**
 * Whether the query is a `fetchAny` call that has not settled: a write, a throwaway read, or the
 * very request whose 401 ended this session. Cancelling it would make its caller's promise RESOLVE
 * with nothing, so it is left to finish.
 *
 * Keyed on the toolkit's key layout (`[resource, 'any', …]`): a keyed write
 * may have a `gcTime` above 0, so `gcTime` alone would miss it.
 *
 * @param query - A query of the shared cache.
 */
const isRunningCall = (query: Query): boolean =>
    query.queryKey[1] === 'any' && query.state.fetchStatus !== 'idle';

/**
 * Removes a running call's entry once it settles, so the caller still gets its real answer or
 * rejection and the cache keeps nothing of the person who left.
 *
 * @param query - The running call.
 */
const dropWhenSettled = (query: Query): void => {
    const drop = () => queryClient.getQueryCache().remove(query);
    // `query.promise` is the TanStack query's in-flight fetch; it is public and settles with it.
    query.promise?.then(drop, drop);
};

/**
 * Starts watching the viewer: when a person who WAS signed in leaves or is replaced, the query cache
 * is emptied before any store, badge or page reacts, then the pages still on screen read again.
 *
 * Nothing happens for the first sign-in (no previous id) or a refresh of the same person.
 *
 * @param router - Only its `currentRoute` is read, to ask whether the new visitor may be on the page.
 */
export const forgetQueriesOnViewerChange = (router: Pick<Router, 'currentRoute'>): void => {
    const session = useSessionStore();

    /**
     * Vue `watch`, `flush: 'sync'`: runs inside the change itself. A getter source, so it fires on the
     * id alone. https://vuejs.org/api/reactivity-core.html#watch
     */
    watch(
        () => session.viewer?.id,
        (_current, previous) => {
            if (previous === undefined) return;
            // The record versions the last person read are theirs; the next one must not send them.
            clearEtags();
            /**
             * TanStack query cache: `getAll()` lists every query, `remove(query)` drops one and tells
             * no observer, `query.reset()` empties it in place and keeps its observers alive.
             * https://tanstack.com/query/latest/docs/reference/QueryCache
             */
            const cache = queryClient.getQueryCache();
            for (const query of cache.getAll())
                // A watched query is emptied in place: removed, its observer would never hear of it.
                if (query.getObserversCount() > 0) query.reset();
                else if (isRunningCall(query)) dropWhenSettled(query);
                else cache.remove(query);
        },
        { flush: 'sync' }
    );

    /**
     * Post flush: rules and badges have settled. A page the new visitor may not be on asks nothing,
     * since its read would only be a 401.
     */
    watch(
        () => session.viewer?.id,
        (_current, previous) => {
            if (previous === undefined) return;
            const visitor = { isAuth: session.isAuth, can: session.can };
            if (!canAccess(router.currentRoute.value.meta, visitor)) return;
            /**
             * TanStack `refetchQueries`: reads again every query matching the filter. Never rejects
             * without `throwOnError`.
             * https://tanstack.com/query/latest/docs/reference/QueryClient#queryclientrefetchqueries
             */
            // eslint-disable-next-line @typescript-eslint/no-floating-promises -- refetchQueries never rejects without `throwOnError`
            void queryClient.refetchQueries({
                type: 'active',
                predicate: (query) =>
                    query.state.data === undefined && query.state.fetchStatus === 'idle'
            });
        },
        { flush: 'post' }
    );
};
