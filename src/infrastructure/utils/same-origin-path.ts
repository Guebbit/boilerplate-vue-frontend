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
 * Three failures this guards against: `route.query.continue` is `string[]` when the query string
 * repeats the param (`?continue=a&continue=b`), which an unguarded `as string` cast would hand
 * straight to `router.push` as a malformed location; `//evil.example` and `/\evil.example`
 * are protocol-relative URLs a browser follows off-site; and `/..//evil.example` resolves to
 * `//evil.example` once its dot segments go. All three are what an attacker crafts a phishing
 * link's `?continue=` around.
 *
 * The query and hash are kept as given: they never change where the browser lands. Only the path
 * decides, and it must survive URL resolution unchanged.
 *
 * @param value - `route.query.continue`, in whichever shape vue-router parsed it as.
 * @returns `true` only for a single string whose path resolves to itself on this origin.
 */
export const isSameOriginPath = (value: unknown): value is string => {
    if (typeof value !== 'string' || !value.startsWith('/')) return false;
    if (!URL.canParse(value, SAME_ORIGIN_PLACEHOLDER)) return false;
    /**
     * WHATWG URL parsing is what a browser does: it reads `/\evil.example` (backslash as slash),
     * drops tabs and newlines and removes dot segments, so the resolved origin and pathname are
     * the truth a prefix check cannot see.
     * https://url.spec.whatwg.org/#concept-basic-url-parser
     */
    const resolved = new URL(value, SAME_ORIGIN_PLACEHOLDER);
    // Everything before the first `?` or `#`: the part of the input that is the path.
    const [inputPath] = value.split(/[?#]/, 1);
    return resolved.origin === SAME_ORIGIN_PLACEHOLDER && resolved.pathname === inputPath;
};
