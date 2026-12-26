/**
 * @module
 * A page never outlives the person it was for: when somebody becomes nobody, in this tab or in
 * another one, the page is loaded afresh and everything it kept in memory is gone.
 *
 * Every end of a session comes through here, whoever ends it: one watch on the viewer, and one
 * navigation guard, which turns the next navigation into the page load. No load when the server did
 * not confirm the sign-out (`unconfirmedEnd`: the module that signs out takes the page off and
 * says so) or this site does not answer (the app goes on in the page it has, as a guest). Then the
 * load is made after the next sign-in.
 *
 * @see docs/understand/security.md#end-of-a-session
 */
import { watch } from 'vue';
import type { RouteLocationNormalized, Router } from 'vue-router';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { BROWSER_STORAGE_NAME } from '@/infrastructure/browser-storage.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { readJson, writeJson } from '@/infrastructure/utils/safe-storage.ts';

/**
 * How long the load waits, in milliseconds, for the site to answer and for the calls still running.
 */
const LONGEST_WAIT_MS = 2000;

/**
 * Whether a stored value is what the page before left to say: another build may have written it.
 *
 * @param value - What `sessionStorage` held.
 */
const isMessages = (value: unknown): value is string[] =>
    Array.isArray(value) && value.every((message) => typeof message === 'string');

/**
 * Whether a fresh page can load: this site answers, and the calls still running have settled. One of
 * them may be a write, or the request whose 401 ended the session and is replayed as a guest.
 */
const canLoad = (): Promise<boolean> => {
    // A signal that aborts by itself: https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
    const deadline = AbortSignal.timeout(LONGEST_WAIT_MS);
    const running = queryClient.getQueryCache().findAll({ fetchStatus: 'fetching' });
    return Promise.all([
        fetch(import.meta.env.BASE_URL, {
            method: 'HEAD',
            cache: 'no-store',
            signal: deadline
        }).then(
            ({ status }) => status < 500,
            () => false
        ),
        Promise.race([
            Promise.allSettled(running.flatMap(({ promise }) => promise ?? [])),
            new Promise((resolve) => {
                deadline.addEventListener('abort', resolve, { once: true });
            })
        ])
    ]).then(([siteAnswers]) => siteAnswers);
};

/**
 * Starts watching for the end of a session, and says what the page before this one left to say.
 * Called once, after `forgetQueriesOnViewerChange`: the calls it waits for are those that one left
 * running.
 *
 * @param router - The app's router.
 */
export const loadFreshPageWhenNobody = (router: Router): void => {
    const session = useSessionStore();
    const notifications = useNotificationsStore();

    const stored = readJson('session', BROWSER_STORAGE_NAME.sessionFarewell);
    writeJson('session', BROWSER_STORAGE_NAME.sessionFarewell);
    void router
        .isReady()
        .then(() => {
            if (isMessages(stored)) for (const message of stored) notifications.addMessage(message);
        })
        // A first navigation that failed opens the error page, which says why by itself.
        .catch(() => undefined);

    /**
     * Set from the end of a session to the page load, or to the answer that there is none.
     */
    let ending: Promise<boolean> | undefined;
    let isNavigating = false;
    /** The site answered while a navigation that had already passed the guard was under way. */
    let isDue = false;
    /** A session ended and no page could load: one does after the next sign-in. */
    let isOwed = false;
    let hadSomebody = false;

    /**
     * Loads a page from the server, in place of the one on screen.
     *
     * @param to - Where to go; the address on screen when absent.
     */
    const load = (to: RouteLocationNormalized = router.currentRoute.value): void => {
        const target = new URL(router.resolve(to.fullPath).href, location.href);
        // As late as possible: a caller may speak right after its navigation. Errors go too: most
        // of our error toasts are not typed as one, so the type would not tell them apart.
        addEventListener(
            'pagehide',
            () => {
                writeJson(
                    'session',
                    BROWSER_STORAGE_NAME.sessionFarewell,
                    notifications.messages
                        .filter(({ persistent }) => !persistent)
                        .map(({ message }) => message)
                );
            },
            { once: true }
        );
        // `replace` to the same address with an anchor would only scroll.
        if (target.pathname + target.search === location.pathname + location.search)
            location.reload();
        else location.replace(target.href);
    };

    /**
     * Sync: the waiting starts before any page or store reacts, so no navigation slips past it.
     */
    watch(
        () => session.viewer?.id,
        (current, previous) => {
            hadSomebody = true;
            if (previous === undefined || current !== undefined) return;
            // What the person was told before belongs to them; what is said from here on is kept.
            for (const { id } of notifications.messages) notifications.hideMessage(id);
            if (session.unconfirmedEnd) {
                isOwed = true;
                return;
            }
            session.isEnding = true;
            const asked = canLoad();
            ending = asked;
            // eslint-disable-next-line @typescript-eslint/no-floating-promises -- canLoad never rejects
            void asked.then((possible) => {
                if (!possible) {
                    isOwed = true;
                    // A later end may still be waiting for its own answer.
                    if (ending !== asked) return;
                    ending = undefined;
                    session.isEnding = false;
                } else if (isNavigating) isDue = true;
                else load();
            });
        },
        { flush: 'sync' }
    );

    router.beforeEach((to) => {
        isNavigating = true;
        if (ending)
            return ending.then((possible) => {
                if (!possible) return true;
                isDue = false;
                load(to);
                return false;
            });
        // Not before the sign-in is done: a second factor's step needs this page's memory.
        if (!isOwed || !session.viewer) return true;
        isOwed = false;
        load(to);
        return false;
    });
    router.afterEach(() => {
        isNavigating = false;
        if (!isDue) return;
        isDue = false;
        load();
    });

    /**
     * Back brought this page back from the browser's memory (a host that sends no `no-store`): it
     * was somebody's, and what happened since is unknown.
     * https://web.dev/articles/bfcache#update-data-after-restore
     */
    addEventListener('pageshow', ({ persisted }) => {
        if (persisted && hadSomebody) location.reload();
    });
};
