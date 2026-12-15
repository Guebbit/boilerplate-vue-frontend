---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/api-keys/
files: 21
updated: 2026-12-14T12:54:19.209058+00:00
---

# src/modules/api-keys/

## Purpose

The `api-keys` module manages machine-to-machine credentials: minting and revoking `sk_...` keys that a caller uses in place of a session. It provides two screens, a list of keys and a "mint" form. A key's name, permissions and expiry are fixed when it is created. There is no edit or detail page, and the backend has no `PATCH`. The module is admin-oriented, and the e2e specs run it as the `admin` role.

## Key parts

- **Manifest and wiring**
  - `module.ts` registers the routes, navigation entry, response schemas and locale loaders with the app's module registry.
  - `index.ts` is the public barrel that sibling modules import from.
  - `routes.ts` defines the two routes, list and create, with their `meta.access` and `meta.can` values.
  - `response-schemas.ts` declares the response-contract rows for the operations that the generated route table attributes to `api-keys`. Deleting the module turns this validation off.
- **State** (`store.ts`)
  - `useApiKeysStore` (id `'api-keys'`) wraps a search-only `useStructureCrudApi` instance.
  - It adds hand-written `mintCredential` and `revokeCredential` actions.
  - The one-time plaintext secret from a mint response is never kept in store state.
  - Revoke patches the cached row by hand, because its response carries no updated record.
- **Views**
  - `views/ApiKeysList.vue` is a sortable, paginated `DataTable` with a per-row revoke action and a create button.
    - Sorting by header is the only criterion, and there is no filter form.
    - Revoked rows stay visible, and the status chip shows the server's `status`.
  - `views/ApiKeyCreate.vue` is the mint form (name, permissions, expiry). It shows the returned secret in a one-time reveal modal. Dismissing the modal returns the user to the list.
- **Validation and enums**
  - `schemas.ts` holds the Zod schema for the mint form. Its error messages are i18n thunks, so they resolve at parse time in the current locale.
  - `enums.ts` re-exports the credentials-list sort enum from `@api` one constant at a time, because `.vue` files may not import `@api` directly.
- **Tests** (`tests/`, co-located so deleting the module deletes them)
  - Vitest specs cover routes' access metadata, schema rules, schema i18n against the module's English and Italian dictionaries, and the store.
  - Component specs cover the create view, list loading, list revoke confirmation, and list URL state (page, page size and sort).
  - `tests/e2e/` has Cypress specs for the functional mint-and-revoke flow, failure paths, an accessibility sweep, and per-role access.

## How it connects

- **`src/infrastructure/http/`**: the store's actions go through the shared `orvalMutator`. `store.spec.ts` mocks it and inspects the raw request config the actions send.
- **`src/infrastructure/utils/`**: this module's dependency graph links it to the shared utilities. The evidence here doesn't say which ones it uses.
- **`src/modules/account/views/`**: this module's dependency graph links it to the account views. The evidence here doesn't say how.
- **Repository root**: the module depends on app-level wiring at the root, namely the module registry that `module.ts` registers with, and the generated `@api` client built from `openapi.yaml`.
- **Other modules**: `store.spec.ts` follows the same shape as `src/modules/webhooks/tests/store.spec.ts`. The revoke dialog links to the `AuditLog` route only when the build includes it and the user holds `read:AuditLog`. The e2e specs rely on shared helpers (`sweepA11y`, `actionTable`).

## Where to start

- `module.ts`: shows everything the module contributes to the app in one place.
- `store.ts`: holds the non-obvious logic, namely the mint and revoke actions and the rule that the secret is never cached. Read it next, then `views/ApiKeyCreate.vue` to see the mint flow end to end.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_api_keys["src/modules/api-keys/"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_api_keys --- m_src_infrastructure_http
    m_src_modules_api_keys --- m_src_infrastructure_utils
    m_src_modules_api_keys --- m_src_modules_account_views
    style m_src_modules_api_keys stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/api-keys/enums.ts` — Exposes the runtime enum constants that the api-keys module's templates branch on. It re-exports them one at a time from the generated API (`@api`) because a `.vue` file may not import `@api` directly. The enum it provides is the sort option for the credentials list.
- `src/modules/api-keys/index.ts` — Public barrel for the `api-keys` module. It defines what sibling modules may import from this module by re-exporting selected submodules, so consumers go through one entry point instead of reaching into internals.
- `src/modules/api-keys/module.ts` — Module manifest for the `api-keys` feature. It registers the module's routes, navigation entry, response schemas and locale loaders with the app's module registry. The module covers machine-to-machine credential management: minting and revoking `sk_...` keys that a caller uses in place of a session.
- `src/modules/api-keys/response-schemas.ts` — Declares the response-schema rows for the `api-keys` backend module. These are the operations that the generated route table (built from `openapi.yaml`'s `x-module` stamps) attributes to `api-keys`. The module manifest registers them, so enabling the domain turns its response-contract validation on and deleting the folder turns it off.
- `src/modules/api-keys/routes.ts` — Defines the route table for the api-keys module. It has two screens: a list page and a create ("mint") page. There is no edit route and no detail route. The file's header comment says a credential's name, permissions and expiry are fixed at mint time, there is no `PATCH`, and every field fits in a list row.
- `src/modules/api-keys/schemas.ts` — Defines the Zod validation schema for the API-key ("credential mint") creation form. Error messages are i18n thunks (`error: () => translate(...)`), so they are resolved at parse time and follow the current locale rather than being fixed when the schema is defined.
- `src/modules/api-keys/store.ts` — Pinia store (`useApiKeysStore`, id `'api-keys'`) for machine-to-machine credentials. It wraps a search-only `useStructureCrudApi` instance and adds two hand-written actions, `mintCredential` and `revokeCredential`, which don't fit the generic create/remove shape. The main reason for the hand-written code is that a mint response contains a one-time plaintext secret that must never be cached in store state.
- `src/modules/api-keys/tests/api-key-create-view.spec.ts` — Vitest component spec that mounts the real `ApiKeyCreate` page and checks two behaviors: how a backend 422 refusal of permissions is shown on the permissions field, and how the curl line in the secret-reveal dialog behaves after a successful mint. Only `mintCredential` on the api-keys store is mocked.
- `src/modules/api-keys/tests/api-keys-list-loading.spec.ts` — Vitest spec for the `ApiKeysList` view. It checks that the credentials table shows the app's loading label (`generic.loading-state`) while the list loads, not the half-filled `generic.loading` ("loading {load}") text. It also checks that a failed read makes the empty table say the load failed rather than "no data".
- `src/modules/api-keys/tests/api-keys-list-revoke.spec.ts` — Vitest spec for the revoke confirmation in the API keys list (`ApiKeysList.vue`). It checks the confirmation message, and that the dialog request carries a link to the audit trail filtered on that key only when the visitor holds `read:AuditLog` and the build includes the `AuditLog` route.
- `src/modules/api-keys/tests/api-keys-list-url.spec.ts` — Vitest spec verifying that the API keys (credentials) list keeps its page, page size, and sort in the URL. A link naming these values opens the list in that state, and the very first `listApiKeys` request already carries them. A header click also writes the sort back to the URL.
- `src/modules/api-keys/tests/e2e/a11y.cy.ts` — Cypress accessibility sweep for the api-keys module. It declares the module's list of routes and page states and passes them to the shared `sweepA11y` helper, running as the `admin` role (the only preset role with the `ApiKey` rules). The file sits inside the module so that deleting the module also deletes its a11y coverage.
- `src/modules/api-keys/tests/e2e/actions.cy.ts` — Cypress end-to-end spec for the api-keys module's failure paths. It feeds two rows to the shared `actionTable` runner. Each row has the server fault a request with a stub, then checks that the UI shows an error alert, keeps its state, and works again once the stub is removed.
- `src/modules/api-keys/tests/e2e/api-keys.cy.ts` — Cypress end-to-end spec for the admin-only `api-keys` module. It drives the real app to cover the list page and the full mint-then-revoke flow. Accessibility checks live in a separate spec, so this file covers functional behavior only.
- `src/modules/api-keys/tests/e2e/roles.cy.ts` — Cypress e2e spec that checks who may open the API key pages. Every persona walks the listed pages and buttons, and the browser's behavior must match what that persona's own permission rules say. It is co-located with the `api-keys` module so that deleting the module also deletes its sweep.
- `src/modules/api-keys/tests/routes.spec.ts` — A Vitest spec that pins the `meta.access` and `meta.can` values declared by each api-keys route. It checks the module's raw route records directly, so it needs neither a resolved router, the locale prefix, nor the rest of the app. The expected values are written out literally instead of derived, because a route that quietly loses `meta.access` looks the same as a public one. It lives with the module because it records facts about this domain.
- `src/modules/api-keys/tests/schemas-i18n.spec.ts` — Verifies that the api-keys module's Zod schema (`apiKeyCreateSchema`) produces validation messages in the active locale, and that the schema agrees with the module's own English and Italian locale dictionaries. The general mechanism (thunked Zod messages re-resolving at parse time) is proven separately in `tests/cross-cutting/schemas-i18n.spec.ts`. This file covers the domain-specific wiring and lives with the module.
- `src/modules/api-keys/tests/schemas.spec.ts` — Vitest unit tests for `apiKeyCreateSchema`, the validation schema behind the API-key "mint" form. They check the schema's rules for name, permissions and expiry. The module doc comment says the error messages are covered in a separate spec (`schemas-i18n.spec.ts`), and this file covers the rules.
- `src/modules/api-keys/tests/store.spec.ts` — Unit tests for the api-keys Pinia store (`useApiKeysStore`). They mock `orvalMutator` directly and inspect the raw request config the store's actions send. The file covers behavior unique to this store: the one-time plaintext secret returned by minting must not be kept in cached state, and revoking patches the cached row by hand because the revoke response carries no updated record. It follows the same shape as `src/modules/webhooks/tests/store.spec.ts`.
- `src/modules/api-keys/views/ApiKeyCreate.vue` — Page for minting a new API credential. It renders a form (name, permissions, expiry), calls the store's `mintCredential`, and shows the returned one-time secret in a reveal modal. There is no detail page to land on afterward, so dismissing the modal returns the user to the list.
- `src/modules/api-keys/views/ApiKeysList.vue` — The list page for machine-to-machine API credentials. It shows a sortable, paginated `DataTable` of keys with a per-row revoke action and a create button. There is no filter form: the only criterion is the header sort, because `ListApiKeysParams` takes only `page`/`pageSize` and `sort`. Revoked rows stay visible, and the status chip shows the server's `status` rather than a value derived in the page.

---
[[target-repo_INDEX|← target-repo index]]
