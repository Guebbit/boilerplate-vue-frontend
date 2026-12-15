---
source: src/modules/api-keys/tests/api-key-create-view.spec.ts
source_sha256: 6d19d3b8a84882286f16820f0292bd8b0057b326f470ed0e3ba88cc834cfda9a
context_sha256: 1663681c1b05a64fe1eb496afb5e1500ebfa144dc5f775298d0ef55fedb528b9
generated_at: 2026-12-14T10:39:20.688806+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/api-key-create-view.spec.ts

## Purpose
Vitest component spec that mounts the real `ApiKeyCreate` page and checks two behaviors: how a backend 422 refusal of permissions is shown on the permissions field, and how the curl line in the secret-reveal dialog behaves after a successful mint. Only `mintCredential` on the api-keys store is mocked.

## Key elements
- `wireModulesIntoCore()` – called at module load to wire the enabled modules into core before anything is mounted.
- `REFUSED` / `REFUSED_MESSAGE` – the refused key (`read:ObservabilitySnapshot`) and the expected field text `Cannot be given to this key: <key>`.
- `router` – a memory-history router built from `collectModuleRoutes(enabledModules)` under `/:locale`.
- `mountPage()` – spies `mintCredential` to reject with `aProblem(422, …)`, with `details.permissions: [REFUSED]` and `field: 'permissions'`. It then mounts the page with the router, vuetify and i18n plugins and a stubbed `RouterLink`.
- `submitRefused(wrapper)` – fills the name, permissions combobox and expiry, submits the form, and flushes promises.
- `permissionsField(wrapper)` – selects `[data-test=api-key-permissions]`.
- `mountMinting()` – spies `mintCredential` to resolve with a key carrying `SECRET` (`sk_a1b2c3d4_thesecret`). It also stubs `VDialog` as a pass-through `div`, so the dialog content renders inline rather than teleported to `document.body`.
- `mint(wrapper)` – fills the form validly and submits it, so the reveal dialog opens.
- `describe('ApiKeyCreate: a refused permission')` tests:
  - the refused key is named on the permissions field;
  - the refusal persists while another field (name) is edited;
  - the refusal clears when the permissions are changed.
- `describe('ApiKeyCreate: the curl line in the reveal dialog')` tests:
  - the line is exactly `curl -i -H "Authorization: Bearer <SECRET>" <API_URL>locales`, and the secret appears once in it;
  - the line falls back to `location.origin` when `__APP_CONFIG` has no `API_URL`;
  - the line, and the secret anywhere in the HTML, is gone after confirming "saved" and clicking Continue.

## Relationships
- `src/modules/api-keys/views/ApiKeyCreate.vue` – the component under test, found through its `data-test` hooks (`api-key-name`, `api-key-expires-at`, `api-key-permissions`, `api-key-curl`, `secret-reveal-confirm-saved`, `secret-reveal-continue`) and `VCombobox`.
- `src/modules/api-keys/store.ts` – `useApiKeysStore().mintCredential` is spied on; each test runs under a fresh Pinia.
- `tests/support/unit/fixtures.ts` – `aProblem` builds the 422 error object.
- `tests/support/unit/wire-modules.ts` – `wireModulesIntoCore` sets up module wiring.

## Notes
- The mint spy must be installed before mounting, which is why both mount helpers set it up first.
- `beforeEach` loads the `en` locale and navigates to `/en/api-keys/create` before each test.
- The curl tests set `globalThis.__APP_CONFIG.API_URL` directly. `afterEach` deletes it so the origin-fallback test is unaffected.
