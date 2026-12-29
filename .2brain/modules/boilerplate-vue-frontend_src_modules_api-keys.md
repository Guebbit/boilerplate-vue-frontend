---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/api-keys/
files: 9
updated: 2026-12-29T06:24:22.041161+00:00
---

# src/modules/api-keys/

## Purpose

The `api-keys` module covers machine-to-machine credentials. Users mint `sk_...` keys that a caller uses in place of a session, and they revoke those keys later. It has two screens, a list page and a create ("mint") page. A key's name, permissions and expiry are fixed when it is minted, so there is no edit or detail screen.

## Key parts

- **Module wiring** (`module.ts`, `index.ts`, `routes.ts`, `response-schemas.ts`)
  - `module.ts` is the manifest. It registers the routes, the navigation entry, the response schemas, the locale loaders and the dev-only documentation blocks with the app's module registry.
  - `routes.ts` defines the list and create routes.
  - `response-schemas.ts` declares the response-contract rows for the operations that the generated route table attributes to `api-keys`. Enabling or removing the module turns this validation on or off.
  - `index.ts` is the public barrel. It sets what sibling modules may import.
- **State** (`store.ts`)
  - A Pinia store named `api-keys`. It wraps one `useStructureCrudApi` instance for search and list.
  - It adds two hand-written actions, `mint` and `revoke`. `mint` is hand-written so that the one-time plaintext `secret` is never cached in store state.
- **Validation and enums** (`schemas.ts`, `enums.ts`)
  - `schemas.ts` holds the Zod schema for the mint form. Its error messages are i18n thunks, so they follow the current locale at parse time.
  - `enums.ts` re-exports the runtime enum used by templates, which is the sort option for the credentials list. It exists because a `.vue` file may not import `@api` directly.
- **Views** (`views/`)
  - `ApiKeysList.vue` shows a sortable, paginated `DataTable` with a per-row revoke action and a create button. It has no filter form, because `ListApiKeysParams` takes only `page`/`pageSize` and `sort`. Revoked rows stay in the list, and the status chip shows the server's `status` as is.
  - `ApiKeyCreate.vue` has the form for name, permissions and expiry. It keeps the returned secret in local component state and shows it in a reveal modal. Dismissing the modal returns to the `ApiKeysList` route.

## How it connects

- The module graph links it to `src/infrastructure/utils/` and `src/modules/account/views/`. The evidence here doesn't show which symbols are used from either.
- Routes, navigation, schemas and locales all reach the rest of the app through the module registry, via `module.ts`.
- Enums and API types come from the generated API (`@api`). The route table that `response-schemas.ts` follows is generated from `openapi.yaml`'s `x-module` stamps.

## Where to start

- `module.ts` shows everything the module contributes to the app in one place.
- `store.ts` shows how list, mint and revoke work, including why the secret is not stored. After that, read `views/ApiKeyCreate.vue` to see the secret-reveal flow.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_api_keys["src/modules/api-keys/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_api_keys --- m_src_infrastructure_utils
    m_src_modules_api_keys --- m_src_modules_account_views
    style m_src_modules_api_keys stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/api-keys/enums.ts` — Exposes the runtime enum constants that the api-keys module's templates branch on. It re-exports them one at a time from the generated API (`@api`) because a `.vue` file may not import `@api` directly. The enum it provides is the sort option for the credentials list.
- `src/modules/api-keys/index.ts` — Public barrel for the `api-keys` module. It defines what sibling modules may import from this module by re-exporting selected submodules, so consumers go through one entry point instead of reaching into internals.
- `src/modules/api-keys/module.ts` — Module manifest for the `api-keys` feature. It registers the module's routes, navigation entry, response schemas, locale loaders and dev-only documentation blocks with the app's module registry. The feature covers machine-to-machine credentials: minting and revoking `sk_...` keys that a caller uses in place of a session.
- `src/modules/api-keys/response-schemas.ts` — Declares the response-schema rows for the `api-keys` backend module. These are the operations that the generated route table (built from `openapi.yaml`'s `x-module` stamps) attributes to `api-keys`. The module manifest registers them, so enabling the domain turns its response-contract validation on and deleting the folder turns it off.
- `src/modules/api-keys/routes.ts` — Defines the route table for the api-keys module. It has two screens: a list page and a create ("mint") page. There is no edit route and no detail route. The file's header comment says a credential's name, permissions and expiry are fixed at mint time, there is no `PATCH`, and every field fits in a list row.
- `src/modules/api-keys/schemas.ts` — Defines the Zod validation schema for the API-key ("credential mint") creation form. Error messages are i18n thunks (`error: () => translate(...)`), so they are resolved at parse time and follow the current locale rather than being fixed when the schema is defined.
- `src/modules/api-keys/store.ts` — Pinia store (`api-keys`) for machine-to-machine credentials. It wraps one `useStructureCrudApi` instance for search/list, plus two hand-written actions, mint and revoke, that don't fit the generic CRUD shape. Minting is hand-written so the one-time plaintext `secret` never gets cached in store state.
- `src/modules/api-keys/views/ApiKeyCreate.vue` — The "create API key" page. It shows a form (name, permissions, expiry) and mints a credential through the api-keys store. The one-time secret is held only in local component state and shown in a reveal modal. No detail page exists for a key, so dismissing the modal returns to the `ApiKeysList` route.
- `src/modules/api-keys/views/ApiKeysList.vue` — The list page for machine-to-machine API credentials. It shows a sortable, paginated `DataTable` of keys with a per-row revoke action and a create button. It has no filter form. `ListApiKeysParams` takes only `page`/`pageSize` and `sort`, so the header sort is the only criterion. Revoked rows stay in the list, and the status chip shows the server's `status` without deriving it locally.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
