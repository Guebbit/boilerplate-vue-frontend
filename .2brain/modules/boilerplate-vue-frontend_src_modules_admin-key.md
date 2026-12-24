---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/admin-key/
files: 15
updated: 2026-12-24T23:38:28.486496+00:00
---

# src/modules/admin-key/

## Purpose

`admin-key` is the "empty tier's" only sign-in: a single shared admin key typed into one field. It is available in dev and e2e builds only. The key is held in `sessionStorage`, so it is gone when the tab closes. It is sent as the bearer token on every request. The module declares the `session` credential, so a build that includes an account module cannot also ship this one, because the registry refuses a second session.

## Key parts

- **Manifest and metadata** (`module.ts`, `module.yaml`, `index.ts`): `module.ts` declares the module and its `session` credential. `module.yaml` carries the `tier:empty` tag. `index.ts` deliberately exports nothing, because no sibling module imports `admin-key`; it works by being installed.
- **Session** (`session.ts`): Implements the shared key as the app's session. The key is never put in a query string or a `VITE_` variable. There is no refresh and no idle timeout. The key works until the first 401 drops it, or until the user logs out in this tab.
- **Screen and routes** (`views/AdminKey.vue`, `routes.ts`): `AdminKey.vue` is a single password field. It checks the key with the server before keeping it, so a wrong key is refused on the field. Once the key is kept, it redirects to the `?continue=` target. `routes.ts` defines `Login` and `Logout`. The route is named `Login` because the app shell redirects unauthenticated visitors to that name. `Logout` forgets the key.
- **Backend contract** (`response-schemas.ts`): Response-schema rows for the module's single operation, the key check, used for contract validation of response envelopes.
- **Privacy disclosure** (`browser-storage.yaml`, `components/AdminKeyStorageRows.vue`): The YAML declares what the module stores in the browser, and `npm run regenerate` joins it with the shell's rows. The component renders the row for the stored key as one `<tbody>` in the `privacy-storage` slot, so a build without the module lists none of these rows.
- **Tests** (`tests/`): Vitest specs cover the manifest across build flavors, the session through the real axios interceptors against an MSW server, the view, and the storage rows. Cypress specs cover the real sign-in flow and the a11y sweep. The e2e tests live inside the module so that deleting the module also deletes its coverage.

## How it connects

- **`shared/`**: The `browser-storage.yaml` format is defined in `shared/rules/browser-storage.yaml`.
- **Repository root**: `npm run regenerate` merges this module's storage entries with the shell's rows. The module's `docs/modules/admin-key.md` is the reference named in `index.ts`.
- **App shell**: The shell redirects unauthenticated visitors to the `Login` route. The module contributes its storage rows to the shell's `privacy-storage` slot.
- **Other modules**: None import `admin-key`, and it conflicts with any account module because both want the `session` credential.
- **`scripts/lighthouse/` and `src/infrastructure/utils/`**: They are listed as graph neighbors, but the provided file descriptions show no specific relationship.

## Where to start

- `module.ts`: shows what the module contributes and the build-flavor and `session` constraints.
- `session.ts`: the core behavior, covering how the key is stored, sent and dropped.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_admin_key["src/modules/admin-key/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_shared["shared/<br/>6 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_admin_key --- m_scripts_lighthouse
    m_src_modules_admin_key --- m_shared
    m_src_modules_admin_key --- m_src_infrastructure_utils
    style m_src_modules_admin_key stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_shared|shared/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/modules/admin-key/browser-storage.yaml` — Declares what the `admin-key` module stores in a visitor's browser. Its entries are joined with the shell's rows by `npm run regenerate`. The format is described in `shared/rules/browser-storage.yaml`.
- `src/modules/admin-key/components/AdminKeyStorageRows.vue` — Renders the cookies-and-storage rows owned by the `admin-key` module, describing the key a visitor typed and that the browser keeps. It is contributed to the `privacy-storage` slot as a single `<tbody>`. A build without `admin-key` therefore lists none of these rows.
- `src/modules/admin-key/index.ts` — Public barrel for the `admin-key` module. It deliberately exports nothing: no sibling module imports `admin-key`, which only installs a sign-in as a side effect of existing. The file documents this and points to `docs/modules/admin-key.md#what-it-does` for details.
- `src/modules/admin-key/module.ts` — Module manifest for `admin-key`, the empty tier's only sign-in. It is a single shared key typed into one field, and it is available in dev and e2e builds only. It declares the `session` credential, so a build that includes an account module cannot also ship this one, because the registry refuses a second session.
- `src/modules/admin-key/module.yaml` — Module metadata file for the `admin-key` module. Its only visible content is a single tag declaring the module as `tier:empty`.
- `src/modules/admin-key/response-schemas.ts` — Declares the response-schema routes for the `admin-key` backend module, which in the generated table has a single operation: the key check. These rows are used for validating response envelopes (contract validation) for that operation.
- `src/modules/admin-key/routes.ts` — Defines the two routes of the admin-key module: the screen where a visitor enters the admin key (`Login`) and a sign-out route (`Logout`) that forgets the key. The route is named `Login` because the app shell redirects unauthenticated visitors to that name.
- `src/modules/admin-key/session.ts` — Implements the shared admin key as this app's session. The key is held in `sessionStorage`, so it is gone when the tab closes. It is sent as the bearer token on every request, never in a query string or a `VITE_` variable. There is no refresh and no idle timeout: the key works until the first 401 drops it, or until the user logs out in this tab.
- `src/modules/admin-key/tests/admin-key-storage-rows.spec.ts` — A Vitest spec for the `AdminKeyStorageRows` component. That component is the cookies-and-storage row the `admin-key` module owns: the key kept in the browser, so the privacy page can list what this module leaves behind. The test checks that the component renders exactly one row, for the admin key.
- `src/modules/admin-key/tests/admin-key-view.spec.ts` — Vitest spec for the admin key screen (`AdminKey.vue`). It mounts the real component against a real memory-history router, session store and Pinia, and mocks only the `checkAdminKey` API call. It verifies that the typed key is trimmed and checked with the server, that a refusal stays on the field, and that a kept key redirects to the `continue` target only when that target is on this site.
- `src/modules/admin-key/tests/e2e/a11y.cy.ts` — Cypress end-to-end accessibility spec for the admin-key module. It registers the module's a11y sweep, which covers its single screen (the key field) as the anonymous visitor that screen is made for. It sits inside the module so that deleting the module also deletes its a11y coverage.
- `src/modules/admin-key/tests/e2e/admin-key.cy.ts` — Cypress end-to-end spec for the admin-key sign-in flow, run against the real app. It covers the one real sign-in in this test tier: typing the key the backend published into the key screen opens the signed-in shell, while an unknown key is refused on the key screen and nothing is stored.
- `src/modules/admin-key/tests/module.spec.ts` — Vitest spec that verifies the `admin-key` module manifest (`../module`) changes with the build flavor. In a production build it must expose no key screen, session or storage row. In an e2e build those must be present.
- `src/modules/admin-key/tests/session.spec.ts` — Vitest spec that verifies the admin key works as the app's session credential. It runs through the real axios interceptor chain against a real HTTP server (MSW's node interceptor). It checks that the key is sent as the bearer token, that no account call is made, and that a refused key is forgotten.
- `src/modules/admin-key/views/AdminKey.vue` — The admin key screen: a single password field where a visitor types an admin key. The key is checked against the server before being kept, so a wrong key is refused on the field and never appears accepted. Once kept, the key is used as the bearer from then on, and the visitor is sent on to the page they were headed for (`?continue=`).

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
