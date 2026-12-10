/**
 * @module
 * Runs a hand-typed `orvalMutator` mock fixture through the schema the generated contract gives
 * its route, so a spec's canned response is proven to match the real contract instead of only
 * satisfying whatever shape the test author typed by hand.
 *
 * A spec that mocks `orvalMutator` directly bypasses `orvalMutator`'s own validation entirely — a
 * fixture that drifts from the generated contract can pass a test forever with nothing to catch
 * it. Parsing the fixture through this before it resolves closes that gap without touching the
 * mock's dispatch logic.
 *
 * The lookup does not go through the app's `resolveResponseSchema`: that table is filled only when
 * the app validates responses, which a unit run leaves off on purpose, so it would find nothing
 * and pass every fixture.
 *
 * Fork of BE `<paired-backend>/tests/support/body-of.ts` (a response read through the schema the contract gives
 * it), not kept in step.
 */
import { expect } from 'vitest';
import type { ZodType } from 'zod';
import { ROUTES } from '@api/routes';
import * as schemas from '@api/schemas';
import { toPathname } from '@/infrastructure/http/url.ts';

/**
 * Validates a mocked `orvalMutator` response against its real contract schema before a test's
 * mock resolves it.
 *
 * The route is found in the generated `ROUTES` table, the same rows the app's own response check
 * is built from, with no flag in between. A route with no row throws: in a test it means a wrong
 * URL, not a maintenance gap.
 *
 * Uses `safeParse` and always returns the ORIGINAL `data`, never Zod's parsed result — mirroring
 * `validateResponseAgainstContract` (`src/infrastructure/http/validate.ts`), which validates a
 * real response and discards the parse, rather than `schema.parse`, which fills in every
 * `.default()` field the schema declares. A fixture that omits an optional field with a default
 * (`Product.requiresShipping`, say) must resolve with exactly what the test wrote, the same as a
 * real backend response that omits it — not with a value defaulted in by this helper and by
 * nothing the app itself does.
 *
 * A mismatch is also recorded with `expect.soft`, which fails the running test even when the code
 * under test catches the error this then throws.
 *
 * @param method - the mocked request's HTTP method, as read off the intercepted config
 * @param url - the mocked request's URL, as read off the intercepted config
 * @param data - the fixture a spec wants the mock to resolve with
 * @returns `data`, unchanged, once it has been proven against its contract schema
 * @throws {Error} When no route in the contract matches `method` and `url`
 * @throws {import('zod').ZodError} When `data` does not match the route's response schema
 */
export const parseOrvalFixture = (
    method: string | undefined,
    url: string | undefined,
    data: unknown
): unknown => {
    const upperMethod = (method ?? 'GET').toUpperCase();
    const pathname = toPathname(url);
    const route = ROUTES.find((row) => row.method === upperMethod && row.pattern.test(pathname));
    if (!route) throw new Error(`parseOrvalFixture: no route in ROUTES for ${method} ${url}`);

    // `route.schemaName` is a generated key of `@api/schemas`: the namespace read as an index
    // (every export is at least `unknown`), then the one lookup narrowed to the schema every
    // `<Operation>Response` export is. The same two narrowings `response-schema-map.ts` makes.
    const schema = (schemas as Record<string, unknown>)[route.schemaName] as ZodType;
    const result = schema.safeParse(data);
    const detail = result.success
        ? ''
        : `${method?.toUpperCase()} ${url} fixture does not match the contract:\n${result.error.message}`;
    // https://vitest.dev/api/expect.html#soft — records the failure and goes on, so the test fails
    // even when the code under test swallows the throw below.
    // eslint-disable-next-line vitest/valid-expect -- vitest's `expect(value, message)` takes the failure text as a second argument
    expect.soft(result.success, detail).toBe(true);
    if (!result.success) throw result.error;
    return data;
};

/**
 * The same proof for a spec that mocks a generated `@api` function rather than `orvalMutator`:
 * there is no URL to look a schema up by, so the caller names the operation's own
 * `<Operation>Response` schema from `@api/schemas` instead.
 *
 * Returns the body unparsed, for the same reason {@link parseOrvalFixture} does — a `.default()`
 * the schema would fill in is not something the real backend sent.
 *
 * @param schema - the operation's response schema, e.g. `schemas.GetCartResponse`
 * @param data - the body a store reads; omit for a response with no body
 * @returns the body, once it has been proven against `schema`
 * @throws {import('zod').ZodError} When the body does not match `schema`
 */
export const contractResponse = (schema: ZodType, data?: unknown): unknown => {
    const result = schema.safeParse(data);
    if (!result.success) throw result.error;
    return data;
};

/**
 * {@link contractResponse}, typed as the generated client's answer it stands in for, so a spec
 * can hand it straight to a mocked client function.
 *
 * @typeParam TBody - the generated client's answer type, e.g. `Answer<typeof getAccount>`
 * @param schema - the operation's response schema
 * @param data - the body a store reads
 * @returns the body, once proven against `schema`
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- the parameter is the caller's claim about which generated answer the proven fixture stands in for
export const contractBody = <TBody>(schema: ZodType, data?: unknown): TBody =>
    // Proven against the operation's schema by `contractResponse`, so it is the body the caller names.
    contractResponse(schema, data) as TBody;

/**
 * The request-body half of the same proof — a spec asserting on what `orvalMutator` was
 * CALLED WITH (`lastPatchBody()`-style helpers reading `config.data` off a mock's call list)
 * proves the app built the shape the test author expected, never that the shape is one the real
 * endpoint accepts. A spec that quietly drifts from the contract's own request schema — a
 * `zod.strictObject` refusing a stray key, a `minLength: 1` refusing `''` — passes here forever
 * with nothing to catch it, the same gap {@link parseOrvalFixture} closes for responses.
 *
 * No route table: unlike a response, a request body's operation is exactly the one the spec is
 * already testing, so the caller just names that operation's own `<Operation>Body` schema from
 * `@api/schemas` — mirroring {@link contractResponse}'s same choice, for the same reason.
 *
 *  * @param schema - the operation's request-body schema, e.g. `schemas.UpdateUserByIdBody`
 * @param data - the body a call under test actually sent
 * @returns `data`, unchanged, once it has been proven against `schema`
 * @throws {import('zod').ZodError} When `data` does not match `schema`
 */
export const contractRequest = (schema: ZodType, data: unknown): unknown => {
    const result = schema.safeParse(data);
    if (!result.success) throw result.error;
    return data;
};
