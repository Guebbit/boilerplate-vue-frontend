---
source: src/modules/account/tests/sessions.spec.ts
generated_at: 2026-12-14T10:29:46.159025+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/sessions.spec.ts

## Purpose
Unit tests for the account device-sessions store (`useAccountSessionsStore`): listing sessions, revoking one, and keeping the list correct across viewer changes and out-of-order reads. Only the HTTP transport is mocked, with answers keyed by request URL (same pattern as `profile.spec.ts`).

## Key elements
- `responses` — per-test map of `"METHOD /url"` to canned payloads, reset in `beforeEach` (default: `GET /account/sessions` returns one session `s1`; `DELETE /account/sessions/s1` returns `undefined`).
- `vi.mock('@/infrastructure/http')` — replaces `orvalMutator` with a mock that builds the key from method and URL and returns `parseOrvalFixture(...)` of the matching response.
- `aSession(id)` — builds a session fixture (current device, with `createdAt` and `expiration` dates).
- `requestedUrls()` — lists every URL passed to the mocked `orvalMutator`, in call order.
- `person(id)` — a stubbed `SessionViewer` via `asStub`.
- `listOf(id)` — a parsed list response containing one session of that id.
- `describe('useAccountSessionsStore')`:
  - `revokeSession` reloads the list: the request sequence is list, delete, list.
  - `revokeSession(id, { current: true })` does not reload, because the caller's cookies are already gone: the sequence is list, delete.
- `describe('the sessions of the person who left')`:
  - Sessions are cleared when the viewer changes to a different id, but kept when the same id is set again (a refresh with a new email).
  - When two overlapping reads resolve out of order, the newer read wins.
  - A read still in flight for the previous person does not populate the next person's list.

## Relationships
- `src/modules/account/stores/sessions.ts` — the store under test (`fetchSessions`, `revokeSession`, `sessions`).
- `src/infrastructure/http/index.ts` — `orvalMutator` is mocked here. Tests inspect its calls and override it with `mockImplementationOnce` to control response timing.
- `tests/support/stub.ts` — `asStub` creates partial `SessionViewer` objects.
- `tests/support/unit/orval-fixture-schema.ts` — `parseOrvalFixture` validates and parses fixtures against the contract for a given method and URL.
- `tests/support/unit/wire-modules.ts` — `wireModulesIntoCore()` is called at module load, before the mock and tests.

## Notes
- Viewer changes are driven through `useSessionStore().setViewer` (from `@/infrastructure/session.ts`).
- The race tests use `Promise.withResolvers` to settle the reads in a chosen order, and `flushPromises` and `nextTick` to let watchers react to viewer changes.
- Tests use promise chains returned to vitest rather than `async`/`await`.
- `vi.clearAllMocks()` runs in `beforeEach`, together with a fresh Pinia instance.
