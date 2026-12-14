---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/admin-key/
files: 13
updated: 2026-12-14T09:37:33.952329+00:00
---

# src/modules/admin-key/

## Purpose

`admin-key` is the "empty tier's" only sign-in: a single shared admin key typed into a single password field. It installs that key as the app's `session` credential. The module declares the `session` credential, so a build that includes an account module cannot also ship this one, because the registry refuses a second. It sits in the `generic` subdomain and depends on no sibling module.

## Key parts

- **Manifest and wiring**
  - `module.ts` is the module manifest. It declares the `session` credential and the `generic` subdomain.
  - `routes.ts` declares the single route, named `Login` because the app shell redirects unauthenticated visitors to a route with that name.
  - `index.ts` is a deliberately empty barrel. No sibling module imports `admin-key`, and it takes effect only by existing.
- **Session** (`session.ts`)
  - The key is kept in `sessionStorage`, so it is cleared when the tab closes.
  - It is sent as a bearer token on every request.
  - It is never placed in a query string or a `VITE_` variable.
  - There is no sign-out, refresh, or idle timeout. The key either works, or the first 401 drops it.
- **Screen** (`views/AdminKey.vue`)
  - A single password field.
  - The key is checked against the server before it is kept, so a wrong key is refused on the field.
  - Once the key is kept, the visitor is sent on to the `?continue=` target.
- **Backend contract** (`response-schemas.ts`) declares the response-schema routes for the backend module's one operation, the key check. These rows are used for contract validation of response envelopes.
- **Privacy disclosure**
  - `browser-storage.yaml` declares what the module stores in the visitor's browser. `npm run regenerate` merges it with the shell's rows, using the format defined in `shared/rules/browser-storage.yaml`.
  - `components/AdminKeyStorageRows.vue` renders those rows as a single `<tbody>` contributed to the `privacy-storage` slot. A build without the module lists none of them.
- **Tests** (`tests/`)
  - `admin-key-view.spec.ts` mounts the real view with a memory-history router, session store and Pinia. It mocks only `checkAdminKey`.
  - `session.spec.ts` runs the session through the real HTTP interceptor chain against MSW's node interceptor.
  - `admin-key-storage-rows.spec.ts` checks that the component renders exactly one row.
  - `tests/e2e/` holds Cypress specs. `admin-key.cy.ts` covers the sign-in flow against the real app, and `a11y.cy.ts` registers the accessibility sweep for the screen. Both sit inside the module so that deleting the module also deletes its coverage.

## How it connects

- **`shared/`**: `browser-storage.yaml` follows the format defined in `shared/rules/browser-storage.yaml`.
- **`scripts/audit/`** and the **repository root**: the dependency graph links the module to them. The `npm run regenerate` step that merges the storage rows and generates the response-schema table is the one documented tie. The provided evidence does not describe what else `scripts/audit/` checks.
- **`src/infrastructure/utils/`**: the graph lists it as a dependency. The evidence does not say what the module uses from it. `session.ts` and the HTTP interceptor chain are the likely touchpoints.
- **Other modules**: none import `admin-key` (see `index.ts`). The app shell reaches it only through the `Login` route name and the `privacy-storage` slot.

## Where to start

- `module.ts` shows what the module claims, in particular the `session` credential and the absence of sibling dependencies.
- `session.ts` holds the behavior that matters, namely how the key is stored, sent and dropped. `views/AdminKey.vue` is the natural next read.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_admin_key["src/modules/admin-key/"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_shared["shared/<br/>6 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_admin_key --- m_scripts_audit
    m_src_modules_admin_key --- m_shared
    m_src_modules_admin_key --- m_src_infrastructure_utils
    style m_src_modules_admin_key stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_shared|shared/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/modules/admin-key/browser-storage.yaml` — Declares what the admin-key module stores in a visitor's browser. Its entries are merged with the shell's rows by `npm run regenerate`. The format is defined in `shared/rules/browser-storage.yaml`.
- `src/modules/admin-key/components/AdminKeyStorageRows.vue` — Renders the cookies-and-storage rows owned by the `admin-key` module, describing the key a visitor typed and that the browser keeps. It is contributed to the `privacy-storage` slot as a single `<tbody>`. A build without `admin-key` therefore lists none of these rows.
- `src/modules/admin-key/index.ts` — Public barrel for the `admin-key` module. It deliberately exports nothing: no sibling module imports `admin-key`, which only installs a sign-in as a side effect of existing. The file documents this and points to `docs/modules/admin-key.md#what-it-does` for details.
- `src/modules/admin-key/module.ts` — Module manifest for `admin-key`, the empty tier's only sign-in: one shared key typed into one field. It declares the `session` credential, so a build that includes an account module cannot also ship this one (the registry refuses a second). Subdomain: `generic`; depends on no sibling module.
- `src/modules/admin-key/response-schemas.ts` — Declares the response-schema routes for the `admin-key` backend module, which in the generated table has a single operation: the key check. These rows are used for validating response envelopes (contract validation) for that operation.
- `src/modules/admin-key/routes.ts` — Declares the single route of the `admin-key` module: the screen where a visitor enters the key. The route is named `Login` because the app shell redirects unauthenticated visitors to a route with that name.
- `src/modules/admin-key/session.ts` — Implements the shared admin key as this app's session. The key is kept in `sessionStorage` (cleared when the tab closes) and sent as a bearer token on every request. It is never put in a query string or a `VITE_` variable. There is no sign-out, refresh, or idle timeout: the key either works, or the first 401 drops it.
- `src/modules/admin-key/tests/admin-key-storage-rows.spec.ts` — A Vitest spec for the `AdminKeyStorageRows` component. That component is the cookies-and-storage row the `admin-key` module owns: the key kept in the browser, so the privacy page can list what this module leaves behind. The test checks that the component renders exactly one row, for the admin key.
- `src/modules/admin-key/tests/admin-key-view.spec.ts` — Vitest spec for the admin key screen (`AdminKey.vue`). It mounts the real component against a real memory-history router, session store and Pinia, and mocks only the `checkAdminKey` API call. It verifies that the typed key is trimmed and checked with the server, that a refusal stays on the field, and that a kept key redirects to the `continue` target only when that target is on this site.
- `src/modules/admin-key/tests/e2e/a11y.cy.ts` — Cypress end-to-end accessibility spec for the admin-key module. It registers the module's a11y sweep, which covers its single screen (the key field) as the anonymous visitor that screen is made for. It sits inside the module so that deleting the module also deletes its a11y coverage.
- `src/modules/admin-key/tests/e2e/admin-key.cy.ts` — Cypress end-to-end spec for the admin-key sign-in flow, run against the real app. It is the one sign-in this test tier exercises. The key the backend published, typed into the key screen, opens the signed-in shell. A key the backend does not know is refused on the key screen itself, and nothing is kept.
- `src/modules/admin-key/tests/session.spec.ts` — Vitest spec that exercises the admin-key session (`src/modules/admin-key/session.ts`) end to end. It runs through the real HTTP interceptor chain against a real HTTP server (MSW's node interceptor). It checks that the typed key arrives as the bearer token, that no account call is made, and that a refused key is forgotten.
- `src/modules/admin-key/views/AdminKey.vue` — The admin key screen: a single password field where a visitor types an admin key. The key is checked against the server before being kept, so a wrong key is refused on the field and never appears accepted. Once kept, the key is used as the bearer from then on, and the visitor is sent on to the page they were headed for (`?continue=`).

---
[[target-repo_INDEX|← target-repo index]]
