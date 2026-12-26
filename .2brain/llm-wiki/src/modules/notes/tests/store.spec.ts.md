---
source: src/modules/notes/tests/store.spec.ts
source_sha256: bbecc0350b117aeb636674e556b69e051b80dc9f205281c1b5168d61400fb04a
context_sha256: f9e9616a9e0e80b1a01a8f9aec8d3a0e88ac3b1d4455ea0a1648276675487beb
generated_at: 2026-12-24T23:41:31.176398+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/store.spec.ts

## Purpose
Unit tests for the Pinia note store (`useNoteStore`). The tests mock `orvalMutator` and check the raw requests the store's actions send, such as URL, method, params and body. Canned responses are first parsed with the real contract schema through `parseOrvalFixture`, so a fixture that drifts from `openapi.yaml` fails here. Each `it` returns its promise chain instead of awaiting it. Vitest fails a test whose returned promise rejects, so the assertions inside `.then` are binding.

## Key elements
- **`NOTE`**: a fixture note built with `aNote({...})`, using fixed 24-character ids and a fixed `updatedAt`.
- **`defaultAnswer` and `vi.mock('@/infrastructure/http')`**: `defaultAnswer` is created with `vi.hoisted` so the mock factory can reach it. The mocked `orvalMutator` resolves to it. By default it returns `NOTE` validated against the contract, or `undefined` for a DELETE.
- **`lastRequest()`**: the config from the most recent `orvalMutator` call. It throws if there was no call.
- **`lastBody(schema)`**: takes the last request's `data` and checks it against a request schema with `contractRequest`.
- **`answerWithPage(items)`**: makes every call answer with a contract-validated page (`items` plus `meta`).
- **`keyOfLastRequest()`**: reads the `Idempotency-Key` header from the second argument of the last call.
- **`beforeEach`**: sets a fresh Pinia, clears mocks, and restores the default mock implementation, because `answerWithPage` replaces it permanently.
- **Test groups**:
  - `search`: the request goes to `GET /notes` and fills `notesList`. The text, status and sort filters become params. An unknown sort value (`'price'`) is left out of the request.
  - `fetchNote`: reads `GET /notes/{id}` and caches the note.
  - `createNote`: sends `POST /notes`, checks the body against `schemas.CreateNoteBody`, and caches the result.
  - `createNote, idempotently`: the caller's request options (`onUploadProgress`) are kept next to the idempotency header, and the shared `keyedWriteCases`.
  - `transitionNote`: `POST /notes/{id}/publish`, and the cached record is replaced by the answer (status and `actions`).
  - `updateNote`: uses `PATCH`, never `PUT`, and the body matches `schemas.UpdateNoteByIdBody`.
  - `deleteNote`: `DELETE /notes/{id}`.
  - `setCover`: `PUT /notes/{id}/cover` with a `FormData` body, and the cached note is replaced by the server's answer (`imageUrl`).
  - `fetchPublished`: reads `GET /notes/{id}`, returns the note, and does not add it to the signed-in `notes` cache.

## Relationships
- **`../store`**: the system under test (`useNoteStore`). The tests call its actions `watchNotesSearch().search()`, `fetchNote`, `createNote`, `transitionNote`, `updateNote`, `deleteNote`, `setCover` and `fetchPublished`. They also use `addNoteRecord` and read `notes`, `notesList` and `filters`.
- **`src/infrastructure/http/index.ts`**: its `orvalMutator` export is replaced with a mock, and its calls are inspected.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called once at module load, before the tests run.
- **`tests/support/unit/orval-fixture-schema.ts`**: provides `parseOrvalFixture` (response validation) and `contractRequest` (request body validation).
- **`tests/support/unit/fixtures-notes.ts`**: provides `aNote`.
- **`tests/support/unit/keyed-write-cases.ts`**: provides `keyedWriteCases`, shared tests for idempotency-key behavior, run against `createNote`.
- **`@api/schemas`**: the generated contract schemas `CreateNoteBody` and `UpdateNoteByIdBody`.

## Notes
- Do not `await` inside tests. Return the promise chain, as the header comment explains.
- `answerWithPage` and `mockImplementationOnce` override the default answer. `beforeEach` restores the default, so cases do not leak into each other.
- The `defaultAnswer.current` assignment sits after `vi.mock` so the hoisted mock factory can read it lazily.
