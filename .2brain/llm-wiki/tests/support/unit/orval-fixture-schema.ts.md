---
source: tests/support/unit/orval-fixture-schema.ts
source_sha256: 46160fad5e5faad3af343b853e5e6a185e5c4b1f8c6c2726b80db907064c7122
context_sha256: 9b0bb2f8d42df842164efc632e8f83f47b409ce974c8648c3997e38bb7200b13
generated_at: 2026-12-14T08:53:25.160481+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/orval-fixture-schema.ts

## Purpose
Test helpers that prove hand-typed mock data matches the generated API contract. A spec that mocks `orvalMutator` (or a generated `@api` function) bypasses the app's own response validation, so a fixture can drift from the contract unnoticed. These helpers parse the fixture or request body through the contract's Zod schema and fail if it doesn't match.

## Key elements
- **`parseOrvalFixture(method, url, data)`** — for mocks of `orvalMutator`. It finds the route in the generated `ROUTES` table by upper-cased method (default `GET`) and the pathname from `toPathname(url)`. It then looks up `route.schemaName` in `@api/schemas` and runs `safeParse`. It throws an `Error` if no route matches and rethrows the `ZodError` on a mismatch.
- **`contractResponse(schema, data?)`** — the same check for specs that mock a generated `@api` function. The caller passes the operation's `<Operation>Response` schema, because there is no URL to look up.
- **`contractBody<TBody>(schema, data?)`** — `contractResponse` with the result cast to `TBody`, so it can be handed straight to a mocked client function.
- **`contractRequest(schema, data)`** — validates a request body that a call under test actually sent (for example `config.data` read off a mock's call list). The caller passes an `<Operation>Body` schema.

## Relationships
- Used by the notes specs (`src/modules/notes/tests/note-edit-view.spec.ts`, `notes-list-view.spec.ts`, `store.spec.ts`), by `tests/support/unit/fixtures-notes.ts`, and by `tests/unit/app/error-page.spec.ts` and `tests/unit/app/forget-viewer-queries.spec.ts`. These are the graph neighbors that depend on it.
- `tests/unit/support/orval-fixture-schema.spec.ts` is the spec for these helpers.
- It also depends on `ROUTES` from `@api/routes`, the schema namespace from `@api/schemas`, and `expect` from `vitest`.

## Notes
- All four helpers return the original `data`, never Zod's parsed output. This is deliberate, so `.default()` fields aren't filled in and the fixture resolves with exactly what the test wrote, as a real backend response would.
- `parseOrvalFixture` does not use the app's `resolveResponseSchema`. That table is only populated when the app validates responses, which unit runs leave off, so it would find nothing and pass every fixture.
- A mismatch in `parseOrvalFixture` is also recorded with `expect.soft`, so the test still fails even if the code under test catches the thrown error. The other helpers only throw.
- A route with no match is treated as a wrong URL in the test, not a maintenance gap, so it throws.
- The module header describes the file as a fork of a helper in the paired backend's test support code, not kept in step with it.
