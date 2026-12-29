---
source: tests/support/unit/msw-server.ts
source_sha256: 671cd83773fdb7b51df7e3600d76ad99c7aee371c1cdca0b514ff5c9157c00e7
context_sha256: d49678f60a8109e80426e82aed9530b682f60bff026d58c83f8681f9dfa9a0cf
generated_at: 2026-12-29T05:15:46.731304+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/msw-server.ts

## Purpose
Defines the single shared MSW (Mock Service Worker) server used by all unit specs. It is created with no handlers, so any request a spec has not mocked is refused instead of being sent. It imports only `msw/node`, which keeps `setup.ts` free of the app graph.

## Key elements
- `server` (export): the result of `setupServer()` from `msw/node`. It intercepts `fetch`, XHR and `node:http(s)` inside the test process. Specs add per-test handlers with `server.use(...)`, and those handlers are dropped after each test.

## Relationships
- `tests/support/unit/setup.ts` starts this server. The file's own comments say it is kept dependency-light so the setup file does not pull in the app graph.
- The neighbor specs share this server and register their own handlers on it. They are:
  - `src/modules/admin-key/tests/session.spec.ts`
  - `src/modules/notes/tests/note-edit-unsaved.spec.ts`
  - `tests/unit/app/app-without-modules.spec.ts`
  - `tests/unit/app/development-panel.spec.ts`
  - `tests/unit/app/forget-viewer-queries-session.spec.ts`
  - `tests/unit/app/router/password-question.spec.ts`
  - `tests/unit/infrastructure/http/http-etag.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-requests.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-responses.spec.ts`
  - `tests/unit/infrastructure/http/step-up.spec.ts`
  - `tests/unit/scripts/e2e/webhook-tester.spec.ts`
  - `tests/unit/scripts/lighthouse/analytics-sink.spec.ts`

## Notes
- The server starts with no default handlers on purpose. A spec that makes a request without registering a handler for it will have the request refused.
- Handler cleanup between tests is described in the file's header comment. The reset itself is not in this file, so it presumably lives in `setup.ts`.
- Keep this file's imports limited to `msw/node`.
