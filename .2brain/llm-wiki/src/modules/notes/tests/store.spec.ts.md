---
source: src/modules/notes/tests/store.spec.ts
source_sha256: bbecc0350b117aeb636674e556b69e051b80dc9f205281c1b5168d61400fb04a
context_sha256: f9e9616a9e0e80b1a01a8f9aec8d3a0e88ac3b1d4455ea0a1648276675487beb
generated_at: 2026-12-24T23:21:35.768456+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/store.spec.ts

## Purpose
Unit tests for the note store (`useNoteStore`). They mock `orvalMutator` and inspect the raw requests the store's actions send. Every canned response goes through the real contract schema (`parseOrvalFixture`). A fixture that drifts from `openapi.yaml` therefore fails here.

## Key elements
- **`NOTE`**: a fixture built with `aNote({...})` and fixed ids (24 `a`s for `id`, 24 `b`s for `userId`) and a fixed `updatedAt`.
- **`defaultAnswer`**: a `vi.hoisted` holder that the mock factory for `@/infrastructure/http` reads. By default it returns `NOTE`, or `undefined` for a DELETE, validated through `parseOrvalFixture`.
- **`lastRequest()`**: returns the config from the latest `orvalMutator` call. It throws if there was none.
- **`lastBody(schema)`**: validates the latest request body against a contract schema using `contractRequest`.
- **`answerWithPage(items)`**: makes the transport answer every call with a validated page (`items` plus `meta`).
- **`keyOfLastRequest()`**: reads the `Idempotency-Key` header from the options (second argument) of the latest call.
- **`beforeEach`**: sets a fresh Pinia, clears mocks, and restores the default mock implementation. This undoes `answerWithPage`, which replaces the answer permanently.
- **Test groups**:
  - `search`: `GET /notes` fills `notesList`. It also covers the text/status/sort params. An unknown sort such as `price` is omitted from the request.
  - `fetchNote`: `GET /notes/:id`, and the result is cached in `notes`.
  - `createNote`: `POST /notes`, with the body checked against `schemas.CreateNoteBody`, and the result cached.
  - `createNote, idempotently`: caller options such as `onUploadProgress` are preserved next to the idempotency header. The `keyedWriteCases(...)` shared cases also run here.
  - `transitionNote`: `POST /notes/:id/publish`. The cached record is replaced, with `status` and `actions` updated.
  - `updateNote`: uses `PATCH`, never `PUT`. The body is checked against `schemas.UpdateNoteByIdBody`.
  - `deleteNote`: `DELETE /notes/:id`.
  - `setCover`: a multipart `PUT /notes/:id/cover` with `FormData`. The cached note is replaced with the server's answer (`imageUrl`).
  - `fetchPublished`: `GET /notes/:id`, which returns the note but does not write it to the signed-in `notes` cache.

## Relationships
- Tests `useNoteStore` from `src/modules/notes/store.ts`.
- Replaces `orvalMutator` from `src/infrastructure/http/index.ts` with a mock, and asserts on the calls made to it.
- Test support in `tests/support/unit/`:
  - `wire-modules.ts`: `wireModulesIntoCore()` is called once at load.
  - `orval-fixture-schema.ts`: provides `parseOrvalFixture` and `contractRequest`.
  - `fixtures-notes.ts`: provides `aNote`.
  - `keyed-write-cases.ts`: provides `keyedWriteCases`.
- Uses the generated contract schemas from `@api/schemas` (`CreateNoteBody`, `UpdateNoteByIdBody`).

## Notes
- Each `it` **returns** its promise chain instead of awaiting it. Vitest fails a test whose returned promise rejects, so assertions in `.then` are binding.
- `defaultAnswer.current` is assigned after the `vi.mock` call. It must stay in the hoisted holder so the mock factory can reach it.
- One-off responses use `mockImplementationOnce`, and they are also run through `parseOrvalFixture`.
