---
source: tests/support/unit/msw-server.ts
source_sha256: 671cd83773fdb7b51df7e3600d76ad99c7aee371c1cdca0b514ff5c9157c00e7
context_sha256: 1d1fd6b5e43842708561929246d9462277bc839f0ef46b1633cbe9f09a0889ee
generated_at: 2026-12-14T08:53:12.084284+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/msw-server.ts

## Purpose
Exports the single shared MSW (Mock Service Worker) server used by every unit spec. It is created with no handlers, so any request a test hasn't explicitly mocked is refused rather than sent. The file imports only `msw/node` so that `setup.ts` can import it without pulling in the app graph.

## Key elements
- `server`: the result of `setupServer()` from `msw/node`. It intercepts `fetch`, XHR and `node:http(s)` inside the test process. Specs add handlers with `server.use(...)`, and those handlers are dropped after each test.

## Relationships
- `tests/support/unit/setup.ts` starts this server. The server is kept free of app imports to protect that setup file.
- The listed spec files import `server` to register per-test handlers:
  - `src/modules/admin-key/tests/session.spec.ts`
  - `tests/unit/app/app-without-modules.spec.ts`
  - `tests/unit/app/development-panel.spec.ts`
  - `tests/unit/app/forget-viewer-queries-session.spec.ts`
  - `tests/unit/infrastructure/http/http-etag.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-requests.spec.ts`
  - `tests/unit/infrastructure/http/http-validate-responses.spec.ts`
  - `tests/unit/infrastructure/http/step-up.spec.ts`
  - `tests/unit/scripts/e2e/webhook-tester.spec.ts`
  - `tests/unit/scripts/lighthouse/analytics-sink.spec.ts`

## Notes
- Keep this file's imports limited to `msw/node`. Adding app imports would pull the app graph into the setup file.
- Unmocked requests are refused by design, so a spec that makes an outbound call must register a handler for it.
