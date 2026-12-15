---
source: tests/support/unit/orval-fixture-schema.ts
source_sha256: 46160fad5e5faad3af343b853e5e6a185e5c4b1f8c6c2726b80db907064c7122
context_sha256: e2343cf0ecaa49705e763675f3dfd970ab108a706ec0be1cbf0ee5b1f1bb9e5b
generated_at: 2026-12-14T12:05:55.441507+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/orval-fixture-schema.ts

## Purpose
Test helpers that prove a hand-typed mock fixture (or a captured request body) matches the schema the generated API contract defines. Specs that mock `orvalMutator` directly bypass its own validation, so a fixture could drift from the contract and still pass. These helpers close that gap. The file is a fork of a paired backend test helper and is not kept in step with it.

## Key elements
- **`parseOrvalFixture(method, url, data)`**
  - Looks up the route in the generated `ROUTES` table by upper-cased method (default `GET`) and pathname.
  - Reads the route's `schemaName` from `@api/schemas` and runs `safeParse` on `data`.
  - Throws an `Error` if no route matches. Throws the `ZodError` if the fixture doesn't match.
  - Also records the mismatch with a soft assertion, so the test fails even if the code under test swallows the throw.
  - Returns the original `data`, not Zod's parsed output, so `.default()` fields aren't filled in.
- **`contractResponse(schema, data?)`**: the same check for specs that mock a generated `@api` function instead of `orvalMutator`. The caller passes the `<Operation>Response` schema directly. It throws the `ZodError` on mismatch and returns `data` unchanged.
- **`contractBody<TBody>(schema, data?)`**: `contractResponse` with the result cast to the caller-supplied `TBody`, so it can be passed straight to a mocked client function.
- **`contractRequest(schema, data)`**: checks a request body that a call under test actually sent, such as `config.data` read from a mock's call list. The caller passes the operation's `<Operation>Body` schema. It throws on mismatch and returns `data` unchanged.

## Relationships
- Imports `ROUTES` from `@api/routes` and the schema namespace from `@api/schemas`. Both are generated contract artifacts.
- Uses the `ZodType` type from `zod` and vitest's `expect`.
- The graph neighbors are the account module specs under `src/modules/account/tests/`, including `auth-login-mfa`, `auth-session`, `auth-signup`, `credential`, `oauth` and `profile-avatar`. They sit next to this file in the dependency graph and are its consumers: specs that mock `orvalMutator` or generated clients and need contract-checked fixtures and request bodies.

## Notes
- It deliberately does not use the app's `resolveResponseSchema`. That table is only filled when the app validates responses, which unit runs leave off, so the lookup would find nothing and pass every fixture.
- A missing route throws because, in a test, it means a wrong URL rather than a maintenance gap.
- `contractResponse`, `contractBody` and `contractRequest` do no route lookup. The caller picks the schema.
- `contractResponse` and `contractRequest` throw but don't record a soft failure. Only `parseOrvalFixture` does.
