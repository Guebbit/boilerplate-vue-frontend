---
source: src/modules/account/tests/sessions.spec.ts
source_sha256: edbd5f14e5cd5ab89e39fe8afa322c89c564c2b8154a2d934515bc1ee49e1fea
context_sha256: 6cff85141af687bd7ee6b80016121b56ee478eee92a2a691ba5675055ace6cf5
generated_at: 2026-12-24T23:36:25.421721+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/sessions.spec.ts

## Purpose
Unit tests for the device-sessions Pinia store (`useAccountSessionsStore`). They cover listing sessions, revoking one, and how the store handles viewer changes and overlapping reads. Only the HTTP transport is mocked. Answers are keyed by request URL, the same pattern as `profile.spec.ts`.

## Key elements
- **`responses`**: a per-test map of `"METHOD /url"` to the payload the mocked transport returns. `beforeEach` resets it to a `GET /account/sessions` list holding one session `s1`, and a `DELETE /account/sessions/s1` that returns `undefined`.
- **`vi.mock('@/infrastructure/http')`**: replaces `orvalMutator`. It builds the key from method and URL and resolves `parseOrvalFixture(method, url, responses[key])`.
- **`aSession(id)`**: builds a session fixture with `current: true`, `createdAt` and `expiration`.
- **`requestedUrls()`**: returns the URLs of every `orvalMutator` call, in order.
- **`person(id)`**: a `SessionViewer` stub made with `asStub`.
- **`listOf(id)`**: a parsed list response holding one session with that id.
- **`describe('useAccountSessionsStore')`**:
  - `revokeSession('s1')` reloads the list. The last three requests are GET list, DELETE `s1`, GET list.
  - `revokeSession('s1', { current: true })` does not reload. Its comment says the caller's cookies are already gone. The last two requests are GET list and DELETE.
- **`describe('the sessions of the person who left')`**:
  - Sessions are cleared when the viewer changes to a different id. They are kept when the same id is set again with different data (a refresh).
  - When two `fetchSessions()` calls overlap and the older one resolves last, the newer result wins.
  - A read still in flight for person `a` is discarded if the viewer becomes `b` before it resolves. `store.sessions` stays `[]`.

## Relationships
- `src/modules/account/stores/sessions.ts`: the store under test (`useAccountSessionsStore`, with `fetchSessions`, `revokeSession` and `sessions`).
- `src/infrastructure/http/index.ts`: `orvalMutator` is mocked and its calls are inspected.
- `tests/support/stub.ts`: `asStub` builds partial viewer objects.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates and parses fixtures against the API contract. Both the mock and `listOf` use it.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called once at import time to wire the modules into the core.

## Notes
- The viewer-change tests drive the store through `useSessionStore().setViewer` and the `SessionViewer` type, both imported from `@/infrastructure/session.ts`.
- Tests return promise chains rather than using `async`/`await`.
- Concurrency tests use `Promise.withResolvers` with `mockImplementationOnce`. These raw promises skip `parseOrvalFixture`, so the tests resolve them with `listOf(...)` results that are already parsed.
- Each test gets a fresh Pinia instance and cleared mocks.
- Viewer-change tests rely on `nextTick()` so the store can react to `setViewer`. The in-flight test also calls `flushPromises()` first.
