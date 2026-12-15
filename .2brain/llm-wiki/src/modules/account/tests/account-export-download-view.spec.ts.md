---
source: src/modules/account/tests/account-export-download-view.spec.ts
source_sha256: 4f595ca547c714effc1af43b3114a81587f43bd32e7e3ea890a3cbd9fda371a1
context_sha256: cd97bfe5cee861c0acbbc285c8b0ecdf35e7e8000f5d5313e02f75ab460c3695
generated_at: 2026-12-14T10:16:37.686525+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/account-export-download-view.spec.ts

## Purpose
Vitest spec for the `AccountExportDownload` page, the page that the "your data export is ready" email links to. It checks that the page reads the export status over HTTP (via the shared MSW server) but downloads nothing until the user presses the button. It also checks that the page saves the file under the server-supplied name and shows a blocking error when the export is gone.

## Key elements
- `mountPage()`: spies on `useAccountProfileStore().downloadAccountExport` before mounting, because the view destructures it at setup. It mounts `AccountExportDownload` with the router, Vuetify and i18n, and returns `{ wrapper, download }`.
- `router`: a memory-history router built from `collectModuleRoutes(enabledModules)` under `/:locale`. The page reads its export id from the route.
- `vi.mock('@guebbit/js-toolkit')`: replaces `downloadBlob` with a mock. jsdom can't save through a throwaway link, so the tests assert only what it receives.
- `statusIs(body?)`: overrides the MSW `GET */account/export` handler. It returns the given body, or a 404 `application/problem+json` response (built with `aProblem`) when there is no body.
- `READY` / `EXPORT_FILE`: fixtures for a ready export with an expiry date, and for a `File` with a dated `.json` name that the server is assumed to have chosen.
- `beforeEach`: sets up a fresh Pinia, clears mocks, sets the status to `READY`, loads the `en` locale, and navigates to `/en/account-export`.
- `describe('AccountExportDownload status')`: covers four states using `data-test` selectors:
  - ready: shows "kept until" and an enabled button.
  - building: shows the building state and a disabled button.
  - failed: shows the failed state and a disabled button.
  - none (404): shows the none state only after loading, with a disabled button.
- `describe('AccountExportDownload')`: covers the download behaviour:
  - no fetch on mount.
  - a successful download calls `downloadBlob(file, serverName)` once and shows the "saved" state.
  - a 404 shows the error and a "Request a new one from your profile" hint, and saves nothing.
  - a 500 shows its message without the hint.
  - an empty response saves nothing and shows neither "saved" nor an error.
  - the button is disabled while a download is in flight, so a double click calls the store once.

## Relationships
- `src/modules/account/views/AccountExportDownload.vue`: the component under test.
- `src/modules/account/stores/profile.ts`: `useAccountProfileStore` supplies `downloadAccountExport`, which is spied on and mocked per test.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time to register the modules before the router is built.
- `tests/support/unit/msw-server.ts`: the shared `server`, whose handlers `statusIs` overrides.
- `tests/support/unit/fixtures.ts`: `aProblem(status, errors)` builds the problem-details payloads for both the MSW 404 and the rejected store calls.

## Notes
- The status read goes through real HTTP and MSW. The download itself is stubbed at the store, so no download request is made in these tests.
- The spy must be created before `mount`.
- The "no fetch on arrival" test guards against mail scanners that prefetch the link.
- The "kept for a few days" hint appears only for a 404, not for other server errors.
