---
source: tests/unit/app/app-without-modules.spec.ts
source_sha256: 29090f4c36b669d7be8ff10a801146364d985198580f564c22e92c3866a12237
context_sha256: 9585eaabf0850217acd51881a29b1ef59cbd93a285a86d3dbda0c96463872548
generated_at: 2026-12-14T08:54:54.432688+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/app-without-modules.spec.ts

## Purpose
Unit test of the app shell's own contract: `App` is mounted on the real router, pinia, i18n, Vuetify and VueQuery client, in the same order `src/main.ts` installs them, with `enabledModules` mocked to an empty array. It checks that the shell works when every module is stripped. It deliberately has no `requires-module` header so it survives a strip of all modules (see `docs/understand/modules-adding-and-deleting.md#a-build-with-zero-modules`).

## Key elements
- `vi.mock('@/modules', () => ({ enabledModules: [] }))` — the zero-module switch.
- `OPERATOR_NAME` — operator legal name returned by the stubbed `GET /config`. A module-owned footer line would print it, so its absence proves no module contributed.
- `MODULE_PATHS` — `/account`, `/locales`, `/antibot`, `/analytics`. These are the module-owned API prefixes that must never be requested.
- `requested` / `recordRequest` — collect the path of every request via the MSW `request:start` event.
- `mountApp(path)` — creates and activates a fresh pinia and calls `wireModulesIntoCore()`. It then mounts `App` with `SLOTS_KEY` provided as `collectModuleSlots([])`. After mounting it runs `mergeRemoteLocales()`, `loadConfig()`, `router.push(path)`, `router.isReady()` and `flushPromises()`, then resolves with the wrapper.
- Test cases:
  - Home page (`#home-page`) renders and no module paths are requested.
  - No `nav-login-link`, `nav-login-link-mobile` or `logout` elements, and no `Login` or `Signup` routes.
  - The footer renders without the operator name, and `/config` was requested.
  - An unknown path resolves to route `Error` with status `404` and shows `#error-page`.
  - `supportedLanguages` equals `bundledLocales`, and no `/locales` requests are made.

## Relationships
- `tests/support/unit/msw-server.ts` — provides the shared `server`. The spec subscribes to its `request:start` events and registers a per-test `GET */config` handler on it. Requests nobody answers are refused by this server.
- `tests/support/unit/config-answer.ts` — `configAnswer({ operator: { legalName } })` builds the `/config` response body.
- `tests/support/unit/wire-modules.ts` — `wireModulesIntoCore()` is called on every mount before `App` is mounted.

## Notes
- `beforeEach` stubs `globalThis.scrollTo`, because jsdom lacks it and the router's scroll behaviour calls it on every navigation.
- `afterEach` calls `resetConfig()`, restores mocks, removes the request listener and unmounts the wrapper.
- The wrapper is attached to `document.body`, so the footer test checks `document.body.textContent`.
- The router is a shared module singleton and is not recreated per test.
