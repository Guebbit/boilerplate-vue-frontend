---
source: tests/support/unit/msw-server.ts
source_sha256: 671cd83773fdb7b51df7e3600d76ad99c7aee371c1cdca0b514ff5c9157c00e7
context_sha256: 83b833f737c945ecdd01e1cbc9f257d8ed8290f6f3dd630c12c53aa4b8f856c7
generated_at: 2026-12-14T12:05:38.027179+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/msw-server.ts

## Purpose
Exports the single shared MSW (Mock Service Worker) server used by every unit spec. It is started by `setup.ts`. Individual specs add their own handlers with `server.use(...)`, and those handlers are dropped after each test. It imports only `msw/node`, which keeps the setup file free of the app graph.

## Key elements
- `server`: the result of `setupServer()` from `msw/node`. It intercepts `fetch`, XHR and `node:http(s)` inside the test process. It is created with no handlers, so a request nobody mocked is refused and never sent.

## Relationships
- `tests/support/unit/setup.ts`: starts this server. It also depends on this file importing nothing from the app.
- The following unit specs share this server and add their own per-test handlers to it:
  - Account: `account-export-download-view`, `development-block`, `profile-export-data`, `session-refresh`.
  - Antibot: `challenge`, `development-block`.
  - Webhooks: `auto-disabled-badge`, `webhook-target-history`.
  - App: `app-without-modules`, `development-panel`, `forget-viewer-queries-session`.
  - HTTP infrastructure: `http-etag`, `http-validate-requests`, `http-validate-responses`.

## Notes
- Keep this file's imports limited to `msw/node`. Importing app code here would pull the app graph into `setup.ts`.
- Don't add default handlers here. The empty server is deliberate, so unmocked requests are refused.
- The per-test reset of handlers is described in the file's comment as happening after each test. The reset code itself is not in this file.
