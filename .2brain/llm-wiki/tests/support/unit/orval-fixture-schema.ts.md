---
source: tests/support/unit/orval-fixture-schema.ts
source_sha256: 46160fad5e5faad3af343b853e5e6a185e5c4b1f8c6c2726b80db907064c7122
context_sha256: aeefa9c5992e530e36f77cbd4958582e5fb9c506acd0695ffded1c3e39335c55
generated_at: 2026-12-29T06:20:12.202459+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/orval-fixture-schema.ts

## Purpose
Test helpers that prove hand-typed mock data matches the generated API contract. A spec that mocks `orvalMutator` (or a generated `@api` client function) bypasses the app's own response validation, so a fixture can drift from the real contract and still pass. These helpers run the fixture, or a captured request body, through the contract's Zod schema before the mock uses it.

## Key elements
- `parseOrvalFixture(method, url, data)` validates a mocked `orvalMutator` response.
  - It finds the route in the generated `ROUTES` table by upper-cased method (default `GET`) and the pathname from `toPathname(url)`.
  - It looks up `route.schemaName` in `@api/schemas` and runs `safeParse`.
  - It throws an `Error` if no route matches.
  - On a mismatch it records `expect.soft(...)`, so the test fails even if the code under test swallows the error, and then throws the `ZodError`.
  - On success it returns the original `data`, not Zod's parsed output.
- `contractResponse(schema, data?)` does the same check for specs that mock a generated `@api` function. There is no URL to look up, so the caller passes the `<Operation>Response` schema. It throws the `ZodError` on mismatch and returns `data` unchanged.
- `contractBody<TBody>(schema, data?)` wraps `contractResponse` and casts the result to `TBody`, so it can be passed straight to a mocked client function.
- `contractRequest(schema, data)` validates a request body that a call under test actually sent, such as `config.data` read from a mock's call list. The caller passes the `<Operation>Body` schema. It returns `data` unchanged and throws the `ZodError` on mismatch.

## Relationships
- It imports `ROUTES` from `@api/routes` and the schemas namespace from `@api/schemas`. It imports `toPathname` from `@/infrastructure/http/url.ts`.
- It is used by the account module specs listed as graph neighbors, which are the auth login, signup, session, credential, email verification, locale preference, OAuth, password breach hint and profile consent specs, and `idle-clock.spec.ts`. They use it to validate their `orvalMutator` mocks and generated-client mocks.
- Its behavior is modeled on `validateResponseAgainstContract` (`src/infrastructure/http/validate.ts`). It mirrors the `response-schema-map.ts` narrowing of the schemas namespace. It is a fork of the backend's `tests/support/body-of.ts` and is not kept in sync with it.

## Notes
- It deliberately does not use the app's `resolveResponseSchema`. That table is only filled when the app validates responses, and unit runs leave that off, so the lookup would find nothing and pass every fixture. `ROUTES` is read directly instead.
- All helpers return the original data rather than `schema.parse` output. This stops `.default()` fields (for example `Product.requiresShipping`) from being filled in, so a fixture resolves with exactly what the test wrote, like a real backend response that omits the field.
- A missing route throws, because in a test that means a wrong URL and not a maintenance gap.
- The `contractRequest` doc comment has a stray extra ` * ` before `@param schema`. This is cosmetic.
