/**
 * @module
 * Builds the rows that map a method and a URL pattern to its Zod schemas, from the generated
 * `@api/routes`. That table grows with every operation, so this file is lazy: only
 * `response-schema-lookup.ts` (through `import()`) and the modules' own lazy
 * `<module>/response-schemas.ts` load it. A static import from the app's start would bring the
 * table back into every first load; the entry-chunk-budget spec fails on it.
 */

import * as zod from 'zod';
import { ROUTES } from '@api/routes';

/**
 * Maps every `orvalMutator` call site (method + URL) to the Zod schema validating its response, so
 * a live contract violation is caught without the mutator knowing which operation it serves.
 *
 * A row names a URL, so it is domain knowledge: each module declares its own in
 * `src/modules/<name>/response-schemas.ts` and contributes them through its manifest, by filtering
 * {@link routesForModules} down to the backend `x-module` name(s) it owns — `orders` also
 * claims backend `invoicing`, `account` also claims backend `addresses`, since neither owns an FE
 * module of its own; see each module's own file for its exact list. This file owns the mechanism
 * and the few rows no domain claims — so drift is structural, not clerical.
 *
 * `infrastructure` cannot import `@/modules`, so rows arrive by registration: `src/main.ts` calls
 * `loadResponseSchemas(collectModuleResponseSchemas(enabledModules))` after mount, gated behind
 * `shouldValidateResponses()`. Anything exercising `orvalMutator` outside the app must do the
 * same, or it measures an app nobody ships.
 *
 * The method+pattern+schema-name triple is generated (`scripts/contracts/generate-route-table.ts`
 * → `contracts/rest.generated/routes.ts` → `npm run gen:api`) straight from `openapi.yaml`: an
 * `AxiosRequestConfig` does not carry which operation issued it, so the SCHEMA still has to be
 * resolved here at runtime, but the METHOD, PATTERN and WHICH SCHEMA are never hand-typed,
 * so they cannot drift out of step with the contract.
 *
 * A missing row is not fatal — `resolveResponseSchema` returns `undefined` and the caller warns in
 * dev, because an unmapped route is a maintenance gap, not proof the response is wrong.
 *
 * Every pattern is anchored at both ends (`^…$`) — what stops a `[^/]+` segment absorbing an
 * adjacent literal one, so `^/orders/[^/]+$` cannot also match `/orders/abc/invoice` — which is
 * also why registration order never matters. Checked by
 * the response-schema-map unit spec.
 */
export interface ResponseSchemaRoute {
    /**
     * HTTP method the row matches, uppercase.
     */
    method: string;
    /**
     * Matched against the request's pathname. A regex rather than a string because a row
     * stands for an endpoint shape, `/users/{id}` included, not one URL.
     */
    pattern: RegExp;
    /**
     * The body schema this endpoint must answer with. Parsed, never merely asserted.
     */
    schema: zod.ZodType;
    /**
     * The JSON request body this endpoint accepts, when it takes one. Parsed by the request
     * validator; `undefined` for a bodyless operation.
     */
    bodySchema?: zod.ZodType | undefined;
}

/**
 * Backend `x-module` names with no owning frontend module at all — `antibot`'s public
 * config/challenge (rendered by whichever form is being guarded, not a module of its own),
 * `audit-logs`' shop-scoped trail (`GET /audit`: `observability`'s `use-audit-trail` reads it) and the
 * person's own consultations (`GET /account/consultations`: `observability`'s `use-consultations`;
 * no module's own `<module>/response-schemas.ts` claims either, so they stay on this shelf) and `sitemap`'s XML
 * files (read by search engines, never by this app's own client). A row here moves
 * out the day some module's own file starts claiming it.
 */
const UNCLAIMED_BACKEND_MODULES: ReadonlySet<string> = new Set([
    'antibot',
    'audit-logs',
    'sitemap'
]);

/**
 * Response schemas kept on the core shelf despite belonging to a module that DOES exist —
 * `infrastructure/session.ts` and the i18n boot path both need these validated before any module
 * is known to be enabled, so `account`'s and `locales`' own `<module>/response-schemas.ts` explicitly
 * exclude these same names rather than duplicating them.
 */
const SESSION_AND_BOOT_SCHEMA_NAMES: ReadonlySet<string> = new Set([
    'GetAccountResponse',
    'GetMyAbilitiesResponse',
    'RefreshTokenResponse',
    'LogoutAllResponse',
    'ListLocalesResponse',
    'ListLocaleAppsResponse',
    'GetLocaleMessagesResponse',
    'GetLocaleDictionaryResponse'
]);

/**
 * Resolves a generated row's `schemaName` against the real, already-loaded schemas namespace.
 *
 * `schemaName` is a generated STRING key into `schemas` — a runtime lookup the compiler cannot
 * narrow on its own, since not every export on that namespace is a schema (a handful of generated
 * regex constants live alongside them). Two single casts, each narrowing what it alone can see:
 * the namespace to a generic index (every property IS at least an unknown value), then that one
 * indexed lookup to the `zod.ZodType` every `<Name>Response` export actually is.
 *
 * @param schemas - the generated `@api/schemas` namespace, already resolved
 * @param route - one row from {@link ROUTES}
 */
const resolveGeneratedSchema = (
    schemas: typeof import('@api/schemas'),
    route: (typeof ROUTES)[number]
): ResponseSchemaRoute => ({
    method: route.method,
    pattern: route.pattern,
    schema: (schemas as Record<string, unknown>)[route.schemaName] as zod.ZodType,
    // Same single narrowing as `schema` above, for the request half of the operation.
    bodySchema:
        route.bodySchemaName === undefined
            ? undefined
            : ((schemas as Record<string, unknown>)[route.bodySchemaName] as zod.ZodType)
});

/**
 * A module's own rows: every generated row whose backend `x-module` is in `ownedBackendModules`,
 * resolved against the real schemas namespace. The one call every module's own
 * `<module>/response-schemas.ts` makes — see this file's own header for which modules own more than
 * their own name, and {@link SESSION_AND_BOOT_SCHEMA_NAMES} for the handful excluded even so.
 *
 * @param schemas - the generated `@api/schemas` namespace, already resolved
 * @param ownedBackendModules - every backend `x-module` name this frontend module claims
 */
export const routesForModules = (
    schemas: typeof import('@api/schemas'),
    ownedBackendModules: readonly string[]
): ResponseSchemaRoute[] =>
    ROUTES.filter(
        (route) =>
            route.module !== undefined &&
            ownedBackendModules.includes(route.module) &&
            !SESSION_AND_BOOT_SCHEMA_NAMES.has(route.schemaName)
    ).map((route) => resolveGeneratedSchema(schemas, route));

/**
 * The rows no module claims, built from the lazily-imported `@api/schemas` namespace once
 * `loadResponseSchemas` resolves it — a function rather than a top-level constant so this
 * file carries no static import of the schemas it names.
 *
 * Three groups: `GET /` (the health probe, owned by no backend module at all); every operation
 * under {@link UNCLAIMED_BACKEND_MODULES}; and {@link SESSION_AND_BOOT_SCHEMA_NAMES}, reserved
 * here on purpose even though their own backend module exists.
 *
 * @param schemas - the generated `@api/schemas` namespace, already resolved
 */
export const buildCoreRouteSchemas = (
    schemas: typeof import('@api/schemas')
): ResponseSchemaRoute[] =>
    ROUTES.filter(
        (route) =>
            route.module === undefined ||
            UNCLAIMED_BACKEND_MODULES.has(route.module) ||
            SESSION_AND_BOOT_SCHEMA_NAMES.has(route.schemaName)
    ).map((route) => resolveGeneratedSchema(schemas, route));
