---
source: src/modules/notes/tests/store.spec.ts
source_sha256: 1a7b12fe9bbfec84073905a2a602e2b73bc3e55a3644488925f5379ef8bd592f
context_sha256: f9e9616a9e0e80b1a01a8f9aec8d3a0e88ac3b1d4455ea0a1648276675487beb
generated_at: 2026-12-14T08:24:55.115645+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/store.spec.ts

## Purpose
Unit tests for the note store (`useNoteStore`). They mock `orvalMutator` and inspect the raw requests the store's actions send. Every canned response is first validated against the real contract schema via `parseOrvalFixture`, so a fixture that drifts from `openapi.yaml` fails here.

## Key elements
- **`NOTE`**: a fixture note built with `aNote({...})`, using fixed 24-char ids and a fixed `updatedAt`.
- **`defaultAnswer`** (created with `vi.hoisted`): holds the default transport answer. It is a contract-validated `NOTE`, or `undefined` for DELETE. The hoisting lets the `vi.mock` factory reach it.
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator` with a `vi.fn` that resolves `defaultAnswer.current(config)`.
- **`lastRequest()`**: returns the config of the most recent `orvalMutator` call, and throws if there was none.
- **`lastBody(schema)`**: proves the last request's `data` against a contract schema with `contractRequest`.
- **`answerWithPage(items)`**: makes every call return a validated page (`items` plus `meta`).
- **`keyOfLastRequest()`**: reads the `Idempotency-Key` header from the second argument of the last call.
- **`beforeEach`**: sets a fresh Pinia, clears mocks, and restores the default mock implementation (`answerWithPage` replaces it permanently otherwise).
- **Test groups**:
  - `search`: `GET /notes`, fills `notesList`, sends the text/status/sort filters, and omits an unknown sort.
  - `fetchNote`: `GET /notes/:id`, caches the note.
  - `createNote`: `POST /notes`, body checked against `schemas.CreateNoteBody`, caches the answer.
  - `createNote, idempotently`: sends an `Idempotency-Key`, keeps the caller's options (e.g. `onUploadProgress`), and runs the shared `keyedWriteCases`.
  - `transitionNote`: `POST /notes/:id/publish`, replaces the cached record with the response.
  - `updateNote`: uses `PATCH`, body checked against `schemas.UpdateNoteByIdBody`.
  - `deleteNote`: `DELETE /notes/:id`.
  - `setCover`: `PUT /notes/:id/cover` with a `FormData` body, replaces the cached note.
  - `fetchPublished`: `GET /notes/:id`, returns the note without caching it in `notes`.

## Relationships
- **`../store`** (`src/modules/notes/store.ts`): the system under test (`useNoteStore`).
- **`@/infrastructure/http`** (`src/infrastructure/http/index.ts`): `orvalMutator` is mocked and its calls are asserted on.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at module load, before the tests run.
- **`tests/support/unit/orval-fixture-schema.ts`**: `parseOrvalFixture` validates responses and `contractRequest` validates request bodies.
- **`tests/support/unit/fixtures-notes.ts`**: `aNote` builds the fixture.
- **`tests/support/unit/keyed-write-cases.ts`**: `keyedWriteCases` supplies shared idempotency-key test cases for `createNote`.
- **`@api/schemas`**: provides the request-body schemas (`CreateNoteBody`, `UpdateNoteByIdBody`).

## Notes
- Each `it` returns its promise chain instead of awaiting it. Vitest fails a test whose returned promise rejects, so assertions inside `.then` are binding.
- `transitionNote`, `setCover` and the page tests override the mock per case (`mockImplementationOnce` or `answerWithPage`). `beforeEach` resets this.
