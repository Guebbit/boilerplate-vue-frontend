---
source: src/modules/admin-key/tests/admin-key-view.spec.ts
source_sha256: c34d3dbd586b942a67c3c677c171e05239776e340c36173389b704305ddcd4d4
context_sha256: b7b69e8e3c00b02001b72b172c4ce7d951539864477aa5f7117254ab067fd92b
generated_at: 2026-12-14T08:19:04.492279+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/admin-key-view.spec.ts

## Purpose
Vitest spec for the admin key screen (`AdminKey.vue`). It mounts the real component against a real memory-history router, session store and Pinia, and mocks only the `checkAdminKey` API call. It verifies that the typed key is trimmed and checked with the server, that a refusal stays on the field, and that a kept key redirects to the `continue` target only when that target is on this site.

## Key elements
- `wireModulesIntoCore()`: called at module load to wire the modules into the core before anything else runs.
- `vi.mock('@api', ...)`: keeps the real `@api` exports and replaces only `checkAdminKey` with `vi.fn()`.
- `TYPED`: `'  ab-key  '`, the key with the surrounding spaces a paste brings.
- `router`: a real `createRouter` with memory history. It has a `/:locale` parent (`RouterView`) with an empty `Home` route plus `collectModuleRoutes(enabledModules)`.
- `submitAt(path)`: pushes `path`, mounts `AdminKey` with the router, Vuetify and i18n, types `TYPED` into `[data-test=admin-key-input] input`, submits the form, flushes promises and returns the wrapper.
- `beforeEach`: clears `sessionStorage` and `document.body`, sets a fresh Pinia, clears mocks, loads the `en` locale, and navigates to `/en/login`.
- `describe('AdminKey — the check')`:
  - A 204 calls `checkAdminKey` with `Authorization: 'Bearer ab-key'` and stores `"ab-key"` under `app:admin-key` in `sessionStorage`.
  - A 401 problem (`aProblem`) shows "That key is not right. Check it and try again." in `[data-test=admin-key-error]`. The input value stays, focus returns to the input, nothing is stored, and the route stays at `/en/login`.
  - Any other failure (a 500) shows a generic error, not the "not right" text. Nothing is stored and the route stays put.
- `describe('AdminKey — where a kept key leads')`:
  - A valid `continue` such as `/en/notes?page=2#top` is followed, with search and hash kept.
  - Unsafe `continue` values go to the `Home` route: protocol-relative URLs, backslash variants, absolute URLs, dot segments that resolve to `//`, and their percent-encoded forms.
  - A repeated `continue` or a missing one also goes to `Home`.

## Relationships
- `src/modules/admin-key/views/AdminKey.vue`: the component under test, mounted for real.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which sets up module wiring before the router is built from `enabledModules`.
- `tests/support/unit/fixtures.ts`: provides `aProblem(status, errors)`, which builds the rejected API problems for the 401 and 500 cases.
- Other imports include `@/i18n` (`i18n`, `loadLocale`), `@/ui/vuetify`, `@/kernel/registry` (`collectModuleRoutes`) and `@/modules` (`enabledModules`).

## Notes
- The `continue` redirect to the notes page goes through a lazy-loaded chunk, so that test uses `vi.waitFor` instead of asserting right after the submit.
- The `Home` route is defined in the test router because no module owns it.
- The `it.each` cases pass the target through `encodeURIComponent` before putting it in the query string.
