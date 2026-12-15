---
source: src/modules/account/tests/profile-export-data.spec.ts
source_sha256: 0ddf624c00be35ebff3017f282202cba022ac69cf87a419037a3d3ad230a673f
context_sha256: f65f8bc14ede550a1480af01facd5ad51ca479579dfab37694393f8b38e7c548
generated_at: 2026-12-14T10:26:18.229456+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-export-data.spec.ts

## Purpose
Vitest unit spec for the `ProfileExportData` card on the account profile page. It checks that the card reads the export's status on load (via the shared MSW server), that clicking the button requests an export and says a link will be emailed, that the component never downloads anything itself, and that a refused request shows an error in place.

## Key elements
- `mountComponent()` — spies on `useAccountProfileStore().requestAccountExport` *before* mounting (the component destructures it at setup), mounts `ProfileExportData` with the `vuetify` and `i18n` plugins, and returns `{ wrapper, request }`.
- `EXPORT` — base API export payload (`id`, `createdAt`, `actions`) that the cases extend with a `status`.
- `statusIs(body?)` — overrides the MSW `GET */account/export` handler. It returns the body as JSON, or a 404 `application/problem+json` (built with `aProblem`) when no body is given.
- `press(wrapper)` — clicks the button inside `[data-test=profile-export-data]` and awaits `flushPromises`.
- `beforeEach` — creates a fresh Pinia, sets the default status to "no export" (404), and loads the `en` locale.
- Test cases, selected through `data-test` attributes:
  - Nothing is shown and no request is made when the account has no export.
  - A `building` export shows the "requested" element (text contains "preparing"), including after a reload.
  - A `ready` export shows the "ready" element ("ready until").
  - A `failed` export shows the "failed" element.
  - Pressing the button calls the store once and shows "email you a link", with no error element.
  - A rejected request (500) shows the error text and no "requested" element.
  - A refused second request shows the error while the "requested" element stays visible.

## Relationships
- `src/modules/account/components/ProfileExportData.vue` — the component under test.
- `src/modules/account/stores/profile.ts` — supplies `useAccountProfileStore`. Its `requestAccountExport` action is spied and mocked, so the request path never reaches the network.
- `tests/support/unit/wire-modules.ts` — `wireModulesIntoCore()` is called at module load to wire the modules into the core.
- `tests/support/unit/msw-server.ts` — the shared `server`, used to stub the status GET.
- `tests/support/unit/fixtures.ts` — `aProblem` builds problem-JSON bodies for the 404 response and the rejected store calls.
- `tests/support/stub.ts` — `asStub` casts partial export objects to the store's return type in `mockResolvedValue`.

## Notes
- The status read goes over MSW, but the export request itself is mocked at the store. Only the status endpoint is simulated at the HTTP level.
- The spy must be installed before `mount`; spying afterwards would not affect the already-destructured function.
- Assertions on text depend on the English locale strings, so `loadLocale('en')` must run first.
