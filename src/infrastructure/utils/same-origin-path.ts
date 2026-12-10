/**
 * @module
 * The one check a sign-in screen runs before it follows a `?continue=`: is it a path on this site?
 * Lives here, not in a module, so every sign-in module reads the same rule.
 */

/**
 * A stand-in origin to resolve a relative value against; any path that resolves elsewhere left it.
 */
const SAME_ORIGIN_PLACEHOLDER = 'http://same-origin.invalid';

/**
 * A same-origin, relative path only: the one shape `?continue=` is ever meant to carry.
 *
 * Two failures this guards against: `route.query.continue` is `string[]` when the query string
 * repeats the param (`?continue=a&continue=b`), which an unguarded `as string` cast would hand
 * straight to `router.push` as a malformed location; and `//evil.example` and `/\evil.example`
 * are protocol-relative URLs a browser follows off-site, which is exactly the value an attacker
 * crafts a phishing link's `?continue=` around.
 *
 * @param value - `route.query.continue`, in whichever shape vue-router parsed it as.
 * @returns `true` only for a single string that resolves to the same origin.
 */
export const isSameOriginPath = (value: unknown): value is string => {
    if (typeof value !== 'string' || !value.startsWith('/')) return false;
    /**
     * WHATWG URL parsing is what a browser does: it reads `/\evil.example` (backslash as slash),
     * so the resolved origin is the truth a prefix check cannot see.
     * https://url.spec.whatwg.org/#concept-basic-url-parser
     */
    return (
        URL.canParse(value, SAME_ORIGIN_PLACEHOLDER) &&
        new URL(value, SAME_ORIGIN_PLACEHOLDER).origin === SAME_ORIGIN_PLACEHOLDER
    );
};
