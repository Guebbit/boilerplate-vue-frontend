---
source: tests/support/unit/msw-server.ts
source_sha256: 671cd83773fdb7b51df7e3600d76ad99c7aee371c1cdca0b514ff5c9157c00e7
context_sha256: a95926e02ab5b1d4d9c86f406654b76d31737233d224a696f5dfbe92789e8bf6
generated_at: 2026-12-29T06:20:03.313445+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/msw-server.ts

## Purpose
Defines the single shared MSW (Mock Service Worker) server used by every unit spec. It is started by `setup.ts`, and individual specs add their own handlers with `server.use(...)`. Those handlers are dropped after each test. The file imports only `msw/node`, so the setup file stays free of the app graph.

## Key elements
- `server`: the result of `setupServer()` from `msw/node`. It intercepts `fetch`, XHR and `node:http(s)` inside the test process. It is created with no handlers on purpose, so a request nobody mocked is refused and never sent.

## Relationships
- `tests/support/unit/setup.ts`: starts this server, and is the reason the file imports nothing from the app.
- Spec files that mock HTTP responses with `server.use(...)` (neighbors in this graph):
  - `src/modules/account/tests/` (`account-export-download-view`, `development-block`, `profile-export-data`, `session-refresh`, `stay-signed-in-lost`)
  - `src/modules/antibot/tests/development-block.spec.ts`
  - `src/modules/notes/tests/note-edit-unsaved.spec.ts`
  - `src/modules/users/tests/user-edit-after-create.spec.ts`
  - `src/modules/webhooks/tests/` (`auto-disabled-badge`, `webhook-target-history`)
  - `tests/unit/app/` (`app-without-modules`, `development-panel`, `forget-viewer-queries-session`, `router/password-question`)

## Notes
- Keep this file's imports limited to `msw/node`. Importing app code here would pull the app graph into the setup file.
- Specs should not rely on global handlers, because none exist. Anything a test requests must be mocked in that test with `server.use(...)`.
