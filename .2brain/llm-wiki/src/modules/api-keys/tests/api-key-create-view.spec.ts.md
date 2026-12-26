---
source: src/modules/api-keys/tests/api-key-create-view.spec.ts
source_sha256: 2bd05ae7670f0244ac1b24309f1b811a73730761ce8a0708d1a8517954452eca
context_sha256: 1663681c1b05a64fe1eb496afb5e1500ebfa144dc5f775298d0ef55fedb528b9
generated_at: 2026-12-24T23:38:25.499552+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/api-key-create-view.spec.ts

## Purpose
Vitest spec that mounts the real `ApiKeyCreate` page (the credential mint form) and checks two behaviors: how a backend 422 refusal of un-held permissions is shown on the permissions field, and how the reveal dialog's curl line shows the one-time secret. `mintCredential` is spied at the api-keys store, so no network is involved.

## Key elements
- `wireModulesIntoCore()`: called at module load to wire the modules into the core before mounting.
- `router`: a memory-history router built from `collectModuleRoutes(enabledModules)` under `/:locale`, so the page's links resolve against the real app routes.
- `mountPage()`: spies `mintCredential` to reject with `aProblem(422, …)`. The error has `details.permissions: [REFUSED]` and `field: 'permissions'`. It then mounts `ApiKeyCreate` with the router, vuetify and i18n plugins and a stubbed `RouterLink`.
- `submitRefused(wrapper)`: fills the name, permissions (`VCombobox`) and expiry fields, submits the form, and flushes promises so the refusal is displayed.
- `permissionsField(wrapper)`: returns the `[data-test=api-key-permissions]` element.
- `mountMinting()`: spies `mintCredential` to resolve with a key that includes `SECRET`. It also stubs `VDialog` as a pass-through, because the real one teleports to `document.body`.
- `mint(wrapper)`: fills the form and submits, so the reveal dialog opens.
- Constants: `REFUSED` (`read:ObservabilitySnapshot`), `REFUSED_MESSAGE`, `SECRET` (`sk_a1b2c3d4_thesecret`).
- Suite `ApiKeyCreate: a refused permission`:
  - the page says permissions are fixed once the key is created;
  - the refused key is named on the permissions field;
  - the refusal survives edits to other fields;
  - the refusal clears when the permissions change.
- Suite `ApiKeyCreate: the curl line in the reveal dialog`:
  - the line is `curl -i -H "Authorization: Bearer <secret>" <API_URL>locales` and contains the secret exactly once;
  - with no `__APP_CONFIG`, it falls back to `location.origin`;
  - the line and the secret are gone from the HTML after the user confirms "saved" and clicks Continue.

## Relationships
- `src/modules/api-keys/views/ApiKeyCreate.vue`: the component under test, mounted in full.
- `src/modules/api-keys/store.ts`: `useApiKeysStore().mintCredential` is spied to simulate refusal or success.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`.
- `tests/support/unit/fixtures.ts`: provides `aProblem`, used to build the 422 error.
- It also uses `@/i18n` (`i18n`, `loadLocale('en')`), `@/ui/vuetify`, `@/kernel/registry` and `@/modules` (`enabledModules`).

## Notes
- The spy must be installed before mount, as `mountPage` does.
- Each `beforeEach` creates a fresh Pinia, loads the `en` locale, and navigates to `/en/api-keys/create`.
- The second suite's `afterEach` deletes `globalThis.__APP_CONFIG`, which the first curl test sets to `https://api.example.test/`.
- Tests are written as promise chains and return the promise, rather than using `async`/`await`.
