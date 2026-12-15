---
source: tests/unit/app/app-without-modules.spec.ts
source_sha256: 29090f4c36b669d7be8ff10a801146364d985198580f564c22e92c3866a12237
context_sha256: 9585eaabf0850217acd51881a29b1ef59cbd93a285a86d3dbda0c96463872548
generated_at: 2026-12-14T12:07:36.376859+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/app-without-modules.spec.ts

## Purpose
A Vitest spec that mounts the whole `App` with `enabledModules` empty. It uses the real router, pinia, i18n and Vuetify, installed in the same order as `src/main.ts`. It checks that the shell works when no module contributes anything. The file deliberately has no `requires-module` header, so it still runs after every module has been stripped from a build.

## Key elements
- `vi.mock('@/modules', () => ({ enabledModules: [] }))` empties the module list.
- `OPERATOR_NAME` is the operator legal name returned by the stubbed `GET /config`. A module-owned footer line would print it.
- `MODULE_PATHS` lists the path prefixes modules own: `/account`, `/locales`, `/antibot`, `/analytics`. No request to them is allowed.
- `requested` and `recordRequest` collect the pathname of every request seen through the msw server's `request:start` event.
- `mountApp(path)` does the following:
  - Creates and activates a fresh pinia.
  - Calls `wireModulesIntoCore()`.
  - Mounts `App` with pinia, router, i18n, vuetify and `VueQueryPlugin`. It provides `SLOTS_KEY` as `collectModuleSlots([])`.
  - Runs `mergeRemoteLocales()`, `loadConfig()`, `router.push(path)`, `router.isReady()` and `flushPromises()`, then returns the wrapper.
- The `describe` block's `beforeEach` and `afterEach` clear `requested`, mock `globalThis.scrollTo`, and register the `/config` handler and the request listener. Teardown calls `resetConfig()`, restores mocks, removes the listener and unmounts.
- Test cases:
  - `/en` renders `#home-page` and makes no request to a module path.
  - No sign-in, sign-up or sign-out entry exists: the `nav-login-link`, `nav-login-link-mobile` and `logout` elements are absent, and the `Login` and `Signup` routes are not registered.
  - The footer renders, `/config` was requested, and the operator name is not in `document.body`.
  - An unknown path goes to the `Error` route with status `404` and shows `#error-page`.
  - `supportedLanguages` equals `bundledLocales`, and no `/locales` request is made.

## Relationships
- `tests/support/unit/msw-server.ts` supplies the shared msw `server`. The spec attaches its request listener to it and overrides the `*/config` handler on it. A comment notes that the shared server refuses unanswered requests.
- `tests/support/unit/config-answer.ts` supplies `configAnswer(...)`, which builds the `/config` payload with the operator's `legalName`.
- `tests/support/unit/wire-modules.ts` supplies `wireModulesIntoCore()`, called in `mountApp` before mounting.

## Notes
- `mountApp` assigns nothing to `wrapper`. Each test assigns the returned wrapper so that `afterEach` can unmount it.
- The footer test relies on `/config` being fetched, so an absent operator line means nothing rendered it. A failed fetch is not what hides it.
- The `scrollTo` mock is needed because jsdom lacks it and the router's scroll behaviour calls it on every navigation.
