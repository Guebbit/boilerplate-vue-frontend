---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/admin-key/
files: 13
updated: 2026-12-19T04:54:18.124691+00:00
---

# src/modules/admin-key/

## Purpose

The `admin-key` module is the sign-in for the empty tier: one shared key typed into one field. It makes that key the app's session. The key is checked against the server before it is kept. It is then sent as a bearer token on every request. The module declares the `session` credential, so a build can't also include an account module. The registry refuses a second one.

## Key parts

- **Manifest and wiring** (`module.ts`, `index.ts`): `module.ts` ties together the routes, session, response schemas, locales, dev-only docs blocks and a contribution to the privacy page's `privacy-storage` slot. `index.ts` deliberately exports nothing, because no sibling module imports `admin-key`.
- **Screen and route** (`views/AdminKey.vue`, `routes.ts`): `AdminKey.vue` has a single password field. It trims the typed key and checks it with the server. A refusal leaves the visitor on the field. A kept key redirects to the `?continue=` target, but only if that target is on this site. The one route is named `Login`, because the app shell redirects unauthenticated visitors to a route with that name.
- **Session** (`session.ts`): The key lives in `sessionStorage`, so it clears when the tab closes. It is sent as a bearer token. It is never put in a query string or a `VITE_` variable. There is no sign-out, refresh or idle timeout. The first 401 drops the key.
- **Response contracts** (`response-schemas.ts`): Response-schema rows for the one backend operation, the key check. They are used to validate response envelopes.
- **Privacy and storage disclosure** (`browser-storage.yaml`, `components/AdminKeyStorageRows.vue`): The YAML declares what the module stores in the browser. It is merged with the shell's rows by `npm run regenerate`, and its format is defined in `shared/rules/browser-storage.yaml`. The component renders the module's row as a `<tbody>` in the `privacy-storage` slot, so a build without this module lists none.
- **Tests** (`tests/`): Vitest specs cover the view, the session and the storage rows. Cypress specs cover the sign-in flow against the real app and the accessibility sweep. They live inside the module so that deleting the module also deletes its coverage.

## How it connects

- **`shared/`**: `browser-storage.yaml` follows the format in `shared/rules/browser-storage.yaml`.
- **Repository root**: `npm run regenerate` merges the module's storage declarations with the shell's rows. The app shell redirects unauthenticated visitors to the `Login` route this module provides. The module also plugs into the privacy page's `privacy-storage` slot, and the registry enforces one `session` credential per build.
- **`src/infrastructure/utils/`**: The listed evidence doesn't say how this module uses it, so no relationship is described here.

## Where to start

- `module.ts`: it shows everything the module contributes in one place.
- `session.ts`: it holds the core behavior, which is how the key is stored, sent and dropped.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_admin_key["src/modules/admin-key/"]
    m_shared["shared/<br/>6 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_admin_key --- m_shared
    m_src_modules_admin_key --- m_src_infrastructure_utils
    style m_src_modules_admin_key stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_shared|shared/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/modules/admin-key/browser-storage.yaml` — Declares what the admin-key module stores in a visitor's browser. Its entries are merged with the shell's rows by `npm run regenerate`. The format is defined in `shared/rules/browser-storage.yaml`.
- `src/modules/admin-key/components/AdminKeyStorageRows.vue` — Renders the cookies-and-storage rows owned by the `admin-key` module, describing the key a visitor typed and that the browser keeps. It is contributed to the `privacy-storage` slot as a single `<tbody>`. A build without `admin-key` therefore lists none of these rows.
- `src/modules/admin-key/index.ts` — Public barrel for the `admin-key` module. It deliberately exports nothing: no sibling module imports `admin-key`, which only installs a sign-in as a side effect of existing. The file documents this and points to `docs/modules/admin-key.md#what-it-does` for details.
- `src/modules/admin-key/module.ts` — Module manifest for `admin-key`, the empty tier's only sign-in: one shared key typed into one field. It declares the `session` credential, so a build that includes an account module cannot also ship this one (the registry refuses a second). It wires together the module's routes, session, response schemas, locales, dev-only docs blocks and a privacy-page slot contribution.
- `src/modules/admin-key/response-schemas.ts` — Declares the response-schema routes for the `admin-key` backend module, which in the generated table has a single operation: the key check. These rows are used for validating response envelopes (contract validation) for that operation.
- `src/modules/admin-key/routes.ts` — Declares the admin-key module's single route: the screen where a visitor enters the key. The route is named `Login` because the app shell redirects unauthenticated visitors to a route with that name.
- `src/modules/admin-key/session.ts` — Implements the shared admin key as this app's session. The key is kept in `sessionStorage` (cleared when the tab closes) and sent as a bearer token on every request. It is never put in a query string or a `VITE_` variable. There is no sign-out, refresh, or idle timeout: the key either works, or the first 401 drops it.
- `src/modules/admin-key/tests/admin-key-storage-rows.spec.ts` — A Vitest spec for the `AdminKeyStorageRows` component. That component is the cookies-and-storage row the `admin-key` module owns: the key kept in the browser, so the privacy page can list what this module leaves behind. The test checks that the component renders exactly one row, for the admin key.
- `src/modules/admin-key/tests/admin-key-view.spec.ts` — Vitest spec for the admin key screen (`AdminKey.vue`). It mounts the real component against a real memory-history router, session store and Pinia, and mocks only the `checkAdminKey` API call. It verifies that the typed key is trimmed and checked with the server, that a refusal stays on the field, and that a kept key redirects to the `continue` target only when that target is on this site.
- `src/modules/admin-key/tests/e2e/a11y.cy.ts` — Cypress end-to-end accessibility spec for the admin-key module. It registers the module's a11y sweep, which covers its single screen (the key field) as the anonymous visitor that screen is made for. It sits inside the module so that deleting the module also deletes its a11y coverage.
- `src/modules/admin-key/tests/e2e/admin-key.cy.ts` — Cypress end-to-end spec for the admin-key sign-in flow, run against the real app. According to its header comment, this is the one sign-in this test tier has. A key published by the backend is typed into the key screen and opens the signed-in shell. A key the backend doesn't know is refused on the key screen, and nothing is kept.
- `src/modules/admin-key/tests/session.spec.ts` — Vitest spec that tests the admin-key session end to end. It uses the real interceptor chain and a real HTTP server (MSW's node interceptor). It checks that the key goes out as the bearer token, that no account call is made, and that a key the server refuses is forgotten.
- `src/modules/admin-key/views/AdminKey.vue` — The admin key screen: a single password field where a visitor types an admin key. The key is checked against the server before being kept, so a wrong key is refused on the field and never appears accepted. Once kept, the key is used as the bearer from then on, and the visitor is sent on to the page they were headed for (`?continue=`).

---
[[target-repo_INDEX|← target-repo index]]
