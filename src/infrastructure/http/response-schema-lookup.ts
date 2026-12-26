/**
 * @module
 * The part of response validation the first load carries: which schema a request maps to, by exact
 * regex match against its pathname, and the loader that fills the table after mount. The rows and
 * the generated route table live in `response-schema-map.ts`, imported here for its types only.
 */

import type { ZodType } from 'zod';
import type { ResponseSchemaRoute } from './response-schema-map.ts';
import { toPathname } from './url.ts';

/**
 * Core rows plus whatever the enabled modules last registered. Empty until
 * {@link loadResponseSchemas} resolves — `resolveResponseSchema` fails open (`undefined`) for
 * that window, same as for any other unmapped route.
 */
let routeSchemas: ResponseSchemaRoute[] = [];

/**
 * Installs an already-resolved set of rows, replacing whatever was registered before.
 *
 * Replaces rather than appends, so calling it twice — a test re-wiring after `vi.resetModules()`,
 * a hot reload — leaves the table exactly as long as it should be instead of quietly doubling it.
 * Exported mainly for tests; `loadResponseSchemas` is the door every real caller uses, since it is
 * the one that also resolves the core rows.
 *
 * @param rows - every row to install, core and module alike
 */
export const registerResponseSchemas = (rows: ResponseSchemaRoute[]): void => {
    routeSchemas = rows;
};

/**
 * Whether {@link loadResponseSchemas} has resolved — starts `false`, same as {@link routeSchemas}
 * starts empty, since a request can reach `validateResponseAgainstContract` before `main.ts` ever
 * calls {@link loadResponseSchemas} (`mergeRemoteLocales()` fires its own `/locales` GET before
 * mount, well before the post-mount, not-awaited load below). Every route legitimately reads as
 * unmapped for that whole stretch, not because a route is unmapped — `validate.ts` reads this to
 * skip its "no schema mapped" warning until the table is actually in place, without silencing it
 * for a route that is genuinely never registered.
 */
let schemasReady = false;

/**
 * @returns whether {@link loadResponseSchemas} has resolved and installed its rows yet.
 */
export const isResponseSchemaTableLoading = (): boolean => !schemasReady;

/**
 * Resolves every response-schema row this app validates against — the core rows plus each
 * enabled module's own — and installs them.
 *
 * The one place `@api/schemas` (and the zod it pulls in, ~350 KB together) is
 * imported: a single dynamic `import()`, shared by every module's own `<module>/response-schemas.ts`
 * loader through Vite's normal chunk deduplication, so the contract is fetched once no matter how
 * many rows need it. Callers gate this behind `shouldValidateResponses()` — there is no point
 * downloading the chunk for a build that will never parse a response through it.
 *
 * @param moduleResponseSchemaLoaders - every enabled module's lazy row loader
 *   (`collectModuleResponseSchemas`), not yet invoked
 */
export const loadResponseSchemas = (
    moduleResponseSchemaLoaders: (() => Promise<ResponseSchemaRoute[]>)[]
): Promise<void> =>
    Promise.all([
        // The generated route table comes with `response-schema-map.ts`, never with the first load.
        Promise.all([import('@api/schemas'), import('./response-schema-map.ts')]).then(
            ([schemas, { buildCoreRouteSchemas }]) => buildCoreRouteSchemas(schemas)
        ),
        Promise.all(moduleResponseSchemaLoaders.map((loadRows) => loadRows())).then((rows) =>
            rows.flat()
        )
    ]).then(([coreRows, moduleRows]) => {
        registerResponseSchemas([...coreRows, ...moduleRows]);
        schemasReady = true;
    });

/**
 * The row a request matches, by method and pathname.
 *
 * @param method - HTTP method; absent reads as GET, like axios.
 * @param url - the request URL, absolute or relative.
 */
const findRoute = (
    method: string | undefined,
    url: string | undefined
): ResponseSchemaRoute | undefined => {
    const pathname = toPathname(url);
    const upperMethod = (method ?? 'GET').toUpperCase();
    return routeSchemas.find(
        (route) => route.method === upperMethod && route.pattern.test(pathname)
    );
};

/**
 * Looks up the response schema for a request, or `undefined` when the route isn't registered
 * (logged separately by the caller — see `orvalMutator`).
 */
export const resolveResponseSchema = (
    method: string | undefined,
    url: string | undefined
): ZodType | undefined => findRoute(method, url)?.schema;

/**
 * Looks up the JSON request-body schema for a request, or `undefined` when the route is not
 * registered or takes no JSON body. Same table, same match as {@link resolveResponseSchema}.
 */
export const resolveRequestSchema = (
    method: string | undefined,
    url: string | undefined
): ZodType | undefined => findRoute(method, url)?.bodySchema;
