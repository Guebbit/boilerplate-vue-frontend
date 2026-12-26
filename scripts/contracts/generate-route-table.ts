#!/usr/bin/env tsx
/*
 * Emits the response-schema ROUTE table from `openapi.yaml`: one row per operation, giving
 * `infrastructure/http/response-schema-map.ts` and every module's own `<module>/response-schemas.ts` the
 * method, an anchored URL pattern, the `@api/schemas` export name for its response body, and
 * the `x-module` owner (the backend's `<paired-backend>/scripts/contracts/openapi-bundle.ts`) — the same source
 * `generate-operation-modules.ts` already reads for `OPERATION_MODULES`.
 *
 * Carries NO import of `@api/schemas` itself, on purpose: a spec or a script reads the table without
 * the ~350 KB zod file. `schemaName` stays a bare string here, and `response-schema-map.ts` resolves
 * it against the real schemas namespace once that namespace is in hand.
 *
 * A row's pattern is fully anchored (`^…$`), which stops a `[^/]+` segment absorbing an adjacent
 * literal one at a DIFFERENT depth. It does NOT stop one at the SAME depth: `/products/{id}` and
 * `/products/facets` both match `GET /products/facets`, and `resolveResponseSchema`'s
 * `find()` returns whichever row comes first. So every row with FEWER `{param}` segments sorts
 * before a same-method sibling with more — the literal, more specific shape wins — exactly the
 * order five hand-written files already enforced one pair at a time before this generator existed
 * (`/products/facets`, `/cart/shipping-method`, `/account/oauth/providers`,
 * `/locales/tenants`).
 *
 * A second file goes beside it, `contracts/rest.generated/route-hints.ts`: the two facts a backend
 * fragment sets with an `x-` key and the app reads while it runs. They are apart because they are
 * few and the sign-in needs them in the first load, while the table grows with every operation and
 * is loaded after mount.
 *
 * - `NO_REFRESH_ROUTES` (`x-no-refresh`): a 401 there is a real credential failure, so the
 *   interceptor never refreshes and replays.
 * - `REDIRECT_QUERY_ENUMS` (`x-redirect-query` on a redirect response): the closed set of values a
 *   query parameter of that redirect takes, e.g. the OAuth callback's `error`.
 *
 * Usage: tsx scripts/contracts/generate-route-table.ts --out <path of the table>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { requiredPath } from '../cli';

/** As much of an OpenAPI operation as this generator reads. */
interface OpenApiOperation {
    operationId?: string;
    requestBody?: { content?: Record<string, unknown> };
    'x-module'?: string;
    'x-no-refresh'?: boolean;
    responses?: Record<string, { 'x-redirect-query'?: Record<string, { enum?: string[] }> }>;
}

/** The slice of the bundled OpenAPI document this generator reads. */
interface OpenApiDocument {
    paths?: Record<string, Record<string, unknown>>;
}

/** The repo root. `import.meta.url` rather than `__dirname`: this script runs as ESM. */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** The bundled root contract this generator reads — the backend's, synced across as-is. */
const INPUT = path.resolve(ROOT, 'openapi.yaml');

/** Absolute path of the table to generate, from `--out`. */
const OUTPUT = requiredPath('out', ROOT);

/** Absolute path of the small file generated beside the table. */
const HINTS_OUTPUT = path.join(path.dirname(OUTPUT), 'route-hints.ts');

/** The HTTP methods an OpenAPI path item may hold. */
const OPERATION_METHODS = ['get', 'put', 'post', 'patch', 'delete', 'head', 'options', 'trace'];

/** Narrows a path-item entry to the fields this generator reads. */
const isOperation = (value: unknown): value is OpenApiOperation =>
    typeof value === 'object' && value !== null;

/** Regex metacharacters a literal path segment might contain, escaped so it matches itself. */
const REGEX_METACHARACTERS = /[$()*+.?[\\\]^{|}]/g;

/**
 * Every `{param}` becomes `[^/]+` — the map matches a SEGMENT, never the param's own name — and the
 * text around it is escaped, so `products-{page}.xml` keeps its literal prefix and suffix. Every
 * row is joined on an explicit `\/`, since an unescaped `/` would otherwise close the regex
 * LITERAL this generator writes out as text.
 *
 * @param segment One `/`-delimited piece of an OpenAPI path template.
 * @returns That segment's own regex source, unescaped-slash-free.
 */
const segmentToPatternSource = (segment: string): string =>
    segment
        .split(/(\{[^}]+\})/)
        .map((part, index) =>
            // `split` with a capture group puts every `{param}` at an odd index.
            index % 2 === 1 ? '[^/]+' : part.replaceAll(REGEX_METACHARACTERS, String.raw`\$&`)
        )
        .join('');

/**
 * An OpenAPI path template, anchored at both ends — see this file's own header for why anchoring
 * both ends is what makes registration order irrelevant.
 *
 * @param openApiPath An OpenAPI `paths` key, e.g. `/orders/{id}/invoice`.
 * @returns The regex SOURCE (no `/…/` delimiters) matching exactly that shape.
 */
const pathToPatternSource = (openApiPath: string): string =>
    `^${openApiPath
        .split('/')
        .map((segment) => segmentToPatternSource(segment))
        .join(String.raw`\/`)}$`;

/**
 * The `@api/schemas` export name for one operation's response body — verified 1:1 against
 * every operation this contract declares (`PascalCase(operationId) + 'Response'`, orval's own
 * rule, no exceptions today).
 *
 * @param operationId An operation's declared id, e.g. `listOrders`.
 * @returns e.g. `ListOrdersResponse`.
 */
const schemaNameFor = (operationId: string): string =>
    `${operationId.charAt(0).toUpperCase()}${operationId.slice(1)}Response`;

/**
 * The `@api/schemas` export name for one operation's JSON request body — orval's own
 * `PascalCase(operationId) + 'Body'`, emitted only for an operation that declares a JSON body.
 * A multipart-only or bodyless operation has none, so `undefined`.
 *
 * @param operation One OpenAPI operation, already narrowed.
 * @returns e.g. `UpdateAccountBody`, or `undefined` when the operation sends no JSON body.
 */
const bodySchemaNameFor = (operation: OpenApiOperation): string | undefined => {
    const contentTypes = Object.keys(operation.requestBody?.content ?? {});
    return contentTypes.some((type) => type.includes('json')) && operation.operationId
        ? `${operation.operationId.charAt(0).toUpperCase()}${operation.operationId.slice(1)}Body`
        : undefined;
};

/** One row this generator emits — {@link GeneratedRoute}'s own shape, before it is rendered. */
interface Row {
    method: string;
    patternSource: string;
    paramCount: number;
    schemaName: string;
    bodySchemaName: string | undefined;
    moduleName: string | undefined;
    noRefresh: boolean;
}

/**
 * The bundled contract, parsed. `parse` is the `yaml` package's YAML 1.2 loader; the `as` narrows
 * its `any` to the slice this file reads. https://eemeli.org/yaml/#yaml-parse
 */
const document = parse(readFileSync(INPUT, 'utf8')) as OpenApiDocument;

/** `operationId` → query parameter → the values a redirect of that operation sends in it. */
const redirectEnums: Record<string, Record<string, string[]>> = {};

/** Records every `x-redirect-query` enum an operation's responses declare. */
const collectRedirectEnums = (operation: OpenApiOperation): void => {
    for (const response of Object.values(operation.responses ?? {}))
        for (const [parameter, schema] of Object.entries(response['x-redirect-query'] ?? {})) {
            if (!operation.operationId || !schema.enum) continue;
            (redirectEnums[operation.operationId] ??= {})[parameter] = schema.enum;
        }
};

/** One row per operation that has an `operationId`. */
const rows: Row[] = [];

// Walk every operation of every path.
for (const [openApiPath, pathItem] of Object.entries(document.paths ?? {}))
    for (const method of OPERATION_METHODS) {
        const operation = pathItem[method];
        if (!isOperation(operation) || !operation.operationId) continue;

        rows.push({
            method: method.toUpperCase(),
            patternSource: pathToPatternSource(openApiPath),
            paramCount: openApiPath.split('/').filter((segment) => /\{[^}]+\}/.test(segment))
                .length,
            schemaName: schemaNameFor(operation.operationId),
            bodySchemaName: bodySchemaNameFor(operation),
            moduleName: operation['x-module'],
            noRefresh: operation['x-no-refresh'] === true
        });
        collectRedirectEnums(operation);
    }

/**
 * `paramCount` ascending first — see this file's own header for why a literal segment must sort
 * before a `{param}` sibling that would otherwise absorb it. Everything else is alphabetical, for
 * a stable, reviewable diff: a regeneration that adds an unrelated operation elsewhere must not
 * reshuffle rows a reviewer already read.
 */
rows.sort(
    (a, b) =>
        a.paramCount - b.paramCount ||
        a.patternSource.localeCompare(b.patternSource) ||
        a.method.localeCompare(b.method)
);

/** Renders one row as a TypeScript object literal. */
const renderRow = (row: Row): string =>
    `    { method: ${JSON.stringify(row.method)}, pattern: /${row.patternSource}/, schemaName: ${JSON.stringify(row.schemaName)}, bodySchemaName: ${row.bodySchemaName ? JSON.stringify(row.bodySchemaName) : 'undefined'}, module: ${row.moduleName ? JSON.stringify(row.moduleName) : 'undefined'} },`;

/** The first lines of both generated files. */
const banner =
    '// Code generated by `npm run gen:api`. DO NOT EDIT.\n' +
    '/*\n' +
    ' * GENERATED — do not edit manually.\n' +
    ' * Source: openapi.yaml  |  Regenerate: npm run gen:api\n' +
    ' */\n\n';

/** The whole route table's text. */
const table =
    banner +
    '/**\n' +
    " * One operation's response-validation row — the shape\n" +
    " * `src/infrastructure/http/response-schema-map.ts`'s `ResponseSchemaRoute` is resolved into,\n" +
    ' * once `schemaName` is looked up against the real `@api/schemas` namespace. `module` is the\n' +
    " * backend's `x-module` stamp — `undefined` for the handful of system endpoints no module owns.\n" +
    ' */\n' +
    'export interface GeneratedRoute {\n' +
    '    method: string;\n' +
    '    pattern: RegExp;\n' +
    '    schemaName: string;\n' +
    '    bodySchemaName: string | undefined;\n' +
    '    module: string | undefined;\n' +
    '}\n\n' +
    '/** Every operation this contract declares, response-schema row shape — see {@link GeneratedRoute}. */\n' +
    `export const ROUTES: GeneratedRoute[] = [\n${rows.map((row) => renderRow(row)).join('\n')}\n];\n`;

/** The whole text of the small file. */
const hints =
    banner +
    '/**\n' +
    ' * Every operation the contract marks `x-no-refresh`: a 401 there never triggers a token refresh.\n' +
    ' */\n' +
    'export const NO_REFRESH_ROUTES: { method: string; pattern: RegExp }[] = [\n' +
    rows
        .filter((row) => row.noRefresh)
        .map(
            (row) =>
                `    { method: ${JSON.stringify(row.method)}, pattern: /${row.patternSource}/ },\n`
        )
        .join('') +
    '];\n\n' +
    '/**\n' +
    ' * The values a redirect puts in a query parameter, by operation id then parameter name — the\n' +
    " * backend's `x-redirect-query`.\n" +
    ' */\n' +
    `export const REDIRECT_QUERY_ENUMS = ${JSON.stringify(redirectEnums, null, 4)} as const;\n`;

writeFileSync(OUTPUT, table, 'utf8');
console.log(`✓ Generated ${OUTPUT}`);
writeFileSync(HINTS_OUTPUT, hints, 'utf8');
console.log(`✓ Generated ${HINTS_OUTPUT}`);
