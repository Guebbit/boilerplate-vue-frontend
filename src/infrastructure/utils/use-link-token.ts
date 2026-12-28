/**
 * @module
 * The one-time token a mailed link carries in its URL FRAGMENT (`#token=…`), and the cleanup that
 * keeps it from lingering there. A fragment is never sent to a server (RFC 3986 §3.5), so unlike a
 * query param it reaches no access log, proxy log or `Referer` header; the rest of the exposure
 * is this tab's own history and telemetry, which {@link useLinkTokenCleanup} closes.
 */
import { onMounted, watch } from 'vue';
import type { Router, RouteLocationNormalizedLoaded } from 'vue-router';

/**
 * The `token` value in a route's fragment, or `''` when the link carries none.
 *
 * Read synchronously, before mount: the form state is seeded from it, and
 * {@link useLinkTokenCleanup} erases the fragment right after.
 *
 * @param route - The active route; its `hash` is `#token=…` for a mailed link.
 */
export const readLinkToken = (route: RouteLocationNormalizedLoaded): string =>
    // `URLSearchParams` does the percent-decoding the backend's `encodeURIComponent` needs undone.
    new URLSearchParams(route.hash.replace(/^#/, '')).get('token') ?? '';

/**
 * Whether a hash is a real in-page anchor (`#section`) rather than a credential (`#token=…`).
 * `=` cannot appear in a valid id selector, so its presence marks a key/value fragment; scrolling
 * to it would be a `querySelector` syntax error.
 *
 * @param hash - A route's `hash`, with its leading `#` (or `''`).
 */
export const isAnchorHash = (hash: string): boolean => hash !== '' && !hash.includes('=');

/**
 * Replaces the current route with itself, minus the fragment, right after mount — no new history
 * entry, so a `back` never lands the visitor on a page carrying a spent credential. A newer link
 * pasted into the open page changes only the hash: its token goes to `take`, then is erased too.
 *
 * The token must already be read into form state ({@link readLinkToken}) before this runs;
 * `router.replace` clears the URL, not the caller's own copy. It runs on mount, before the form's
 * submit, so the exchange request is sent with the URL already clean. `path`, not `name`, so the
 * locale prefix and any dynamic segments survive untouched.
 *
 * @param route - The active route, for the `path` to replace onto and the `hash` to watch.
 * @param router - The active router, so a caller does not need its own `useRouter()` just for this.
 * @param take - Puts a later link's token in the caller's form; not called on mount.
 */
export const useLinkTokenCleanup = (
    route: RouteLocationNormalizedLoaded,
    router: Router,
    take: (token: string) => void
): void => {
    const dropFragment = (): void => {
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
        void router.replace({ path: route.path, hash: '' });
    };

    onMounted(dropFragment);
    watch(
        () => route.hash,
        () => {
            const token = readLinkToken(route);
            // No token: the cleanup's own change, or a plain anchor.
            if (!token) return;
            take(token);
            dropFragment();
        }
    );
};
