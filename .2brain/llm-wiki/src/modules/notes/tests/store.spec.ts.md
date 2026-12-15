---
source: src/modules/notes/tests/store.spec.ts
source_sha256: 1a7b12fe9bbfec84073905a2a602e2b73bc3e55a3644488925f5379ef8bd592f
context_sha256: f9e9616a9e0e80b1a01a8f9aec8d3a0e88ac3b1d4455ea0a1648276675487beb
generated_at: 2026-12-14T10:56:51.140219+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/store.spec.ts

## Purpose
Unit tests for the note store (`useNoteStore`). They mock the HTTP transport `orvalMutator` and inspect the raw requests the store's actions send. Every canned response is first validated against the real contract schema via `parseOrvalFixture`, so a fixture that drifts from `openapi.yaml` fails the test.

## Key elements
- `NOTE`: a fixture note built with `aNote({...})`, with fixed 24-character ids and a fixed `updatedAt`.
- `defaultAnswer` (via `vi.hoisted`) and the `vi.mock('@/infrastructure/http')` factory: the mocked `orvalMutator` answers with `defaultAnswer.current`. That is `NOTE` validated against its contract, or `undefined` for DELETE.
- `lastRequest()`: the config passed to the most recent `orvalMutator` call. It throws if there has been no call.
- `lastBody(schema)`: the last request's `data`, checked with `contractRequest` against a Zod schema (`CreateNoteBody`, `UpdateNoteByIdBody`).
- `answerWithPage(items)`: makes the transport return a validated page envelope (`items` plus `meta`).
- `keyOfLastRequest()`: reads the `Idempotency-Key` header from the second argument of the last call.
- `beforeEach`: sets a fresh Pinia, clears mocks, and restores the default mock implementation, because `answerWithPage` replaces it permanently.
- Test groups:
  - `search`: GET `/notes`, fills `notesList`, sends the text/status/sort filters, and omits an unknown sort.
  - `fetchNote`: GET `/notes/:id` and caches the result.
  - `createNote`: POST `/notes`, caches the answer, and checks the body against its schema.
  - `createNote, idempotently`: sends an `Idempotency-Key`, keeps the caller's options such as `onUploadProgress`, and runs the shared `keyedWriteCases`.
  - `transitionNote`: POST `/notes/:id/publish` and replaces the cached record with the server's answer.
  - `updateNote`: uses PATCH, not PUT.
  - `deleteNote`: DELETE `/notes/:id`.
  - `setCover`: PUT `/notes/:id/cover` with `FormData`, and replaces the cached note.
  - `fetchPublished`: GET `/notes/:id`, returns the note, and does not put it in the signed-in `notes` cache.

## Relationships
- `src/modules/notes/store.ts`: the subject under test (`useNoteStore`).
- `src/infrastructure/http/index.ts`: its `orvalMutator` export is mocked, and the tests assert on its calls.
- `tests/support/unit/fixtures-notes.ts`: supplies `aNote`.
- `tests/support/unit/orval-fixture-schema.ts`: supplies `parseOrvalFixture` (validates responses) and `contractRequest` (validates request bodies).
- `tests/support/unit/keyed-write-cases.ts`: supplies `keyedWriteCases`, shared idempotency-key test cases run against `createNote`.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the tests run.
- `@api/schemas`: the generated contract schemas used for body validation.

## Notes
- Each `it` returns its promise chain instead of awaiting. Vitest fails a test whose returned promise rejects, so the assertions inside `.then` still bind.
- The mock factory reaches `defaultAnswer` only because it is hoisted with `vi.hoisted`. The default implementation is assigned after the mock is declared.
