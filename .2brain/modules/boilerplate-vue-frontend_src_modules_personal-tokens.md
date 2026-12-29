---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/personal-tokens/
files: 15
updated: 2026-12-29T06:25:04.287915+00:00
---

# src/modules/personal-tokens/

## Purpose

The personal-tokens module lets a person mint a `pat_…` token for their own script, list their own tokens and revoke them. It also gives staff a page that lists and revokes everyone's tokens. A token's name, permissions and expiry are fixed when it is minted, so the module has no edit route and no detail page. It sits outside the e-commerce standard, so the whole module can be deleted.

## Key parts

- **Manifest and wiring** (`module.ts`, `routes.ts`, `response-schemas.ts`): `module.ts` registers routes, navigation entries, response schemas and locale loaders with the app's module registry. The module belongs to the `generic` subdomain and has no dependencies on other modules. `routes.ts` defines the own-token list and create pages and the staff list. `response-schemas.ts` holds the contract-validation rows for every operation the generated route table attributes to `personal-tokens`.
- **Views** (`views/`):
  - `PersonalTokensList.vue` shows the viewer's own tokens. Its only list criterion is the header sort, and revoked tokens stay in the list.
  - `PersonalTokensAll.vue` is the staff list. It filters by public name or owner, sorts and paginates on the server, and revokes a token from its row after a confirmation. Filters, page and page size are kept in the URL.
  - `PersonalTokenCreate.vue` is the mint form. The server's `options` drive it. After creation, the one-time secret is held locally and shown in `SecretRevealModal`.
- **Shared table** (`components/PersonalTokensTable.vue`): used by both lists. The server decides each row's `status` and `actions`, and the table only displays them. With `showOwner` (staff) it adds an owner column and shows raw rule ids. On the person's own list it shows permissions as human words.
- **Stores** (`stores/own.ts`, `stores/all.ts`): Pinia stores. `usePersonalTokensStore` wraps a search-only `useStructureCrudApi`. It adds hand-written actions to load creation options, create a token and revoke a token. Create is hand-written so the plaintext `secret` is never cached in store state. The staff store wraps its own search-only instance filtered by name or owner, and provides the staff revoke action.
- **Permission handling** (`domain/permission-groups.ts`, `composables/use-permission-words.ts`): `permission-groups.ts` is pure logic that groups the server-offered permissions by subject. It marks permissions the viewer holds only over their own records, and it never adds or drops a permission id. `use-permission-words.ts` is the single place a permission's subject and action are translated, so the create form, refusals and list chips use the same wording.
- **Form schema** (`schemas.ts`): the Zod schema for the mint form. Its error messages are i18n thunks, so they are translated when validation runs.
- **Public surface** (`index.ts`, `enums.ts`): `index.ts` is the barrel that exposes the module to sibling modules. It exports nothing of its own, and unused exports are allowed on purpose. `enums.ts` re-exports runtime enums from `@api` one at a time, because `.vue` files may not import `@api` directly. The barrel publishes them.
- **Tests** (`tests/fixtures.ts`): builders for a `PersonalToken` row and a paginated list response.

## How it connects

- The manifest declares no dependencies on other modules. Siblings are meant to read this module's exports through the `@/modules/personal-tokens` barrel instead of copying its logic.
- The dependency graph links it to `src/modules/account/views/`, `src/infrastructure/utils/`, `scripts/lighthouse/` and the repository root. The files given here don't show the exact nature of these links, so check the imports before relying on them.
- It depends on the generated API (`@api`, `contracts/rest.generated/routes.ts`) for types, enums and route attribution. This comes from the `x-module` stamps in `openapi.yaml`.

## Where to start

- `module.ts`: shows what the module registers, and its `routes.ts` neighbor shows which pages exist.
- `views/PersonalTokenCreate.vue`: the richest flow. It ties together the server options, `permission-groups.ts`, `use-permission-words.ts`, the Zod schema and the own-token store's create action.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_personal_tokens["src/modules/personal-tokens/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_personal_tokens --- m_scripts_lighthouse
    m_src_modules_personal_tokens --- m_src_infrastructure_utils
    m_src_modules_personal_tokens --- m_src_modules_account_views
    style m_src_modules_personal_tokens stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/personal-tokens/components/PersonalTokensTable.vue` — The shared table that both personal-token lists render. The server decides each row's `status` and `actions`, and this component only displays them. On the staff list (`showOwner`), it adds an owner column and shows each permission as its raw rule id. On the person's own list, it shows permissions as human words.
- `src/modules/personal-tokens/composables/use-permission-words.ts` — A Vue composable that turns permission identifiers into human-readable, localized words. It's the single place where a permission's subject and action are translated, so the create form's list, the refusals and the list's chips all word permissions the same way.
- `src/modules/personal-tokens/domain/permission-groups.ts` — Pure grouping logic for the personal-token create form. It takes the permission list the server offered and the ability rules the server published, and organizes the permissions by subject. It also marks which permissions the viewer holds only over their own records. It never adds or drops a permission id.
- `src/modules/personal-tokens/enums.ts` — Re-exports the runtime enum constants from the generated API (`@api`) that the personal-tokens module's templates need to branch on. A `.vue` file may not import `@api` directly, so the enums are routed through this file. The module header comment says they are re-exported one at a time, and that the module barrel publishes them so siblings read them from `@/modules/personal-tokens`.
- `src/modules/personal-tokens/index.ts` — Public barrel for the personal-tokens module. It lists everything the module exposes to sibling modules. Exports nothing of its own. Unused exports are allowed on purpose, because a missing export would push the next author to copy the logic.
- `src/modules/personal-tokens/module.ts` — Module manifest for the personal-tokens feature. It registers the module's routes, navigation entries, response schemas and locale loaders with the app's module registry. The feature lets a person mint a `pat_…` token for their own script, and lets staff view and revoke everyone's tokens. It sits outside the e-commerce standard, so the whole module can be deleted. It has no dependencies on other modules and belongs to the `generic` subdomain.
- `src/modules/personal-tokens/response-schemas.ts` — Declares the response-schema rows for the `personal-tokens` backend module. These are the rows for every operation that the generated route table (`contracts/rest.generated/routes.ts`, built from the `x-module` stamps in `openapi.yaml`) attributes to `personal-tokens`. They are used for contract validation of API responses.
- `src/modules/personal-tokens/routes.ts` — Route table for the personal-tokens module. It defines the pages where a person lists and mints their own tokens, and a staff page listing everyone's tokens. A token's name, permissions and expiry are fixed at mint time. The module therefore has no edit route and no detail page.
- `src/modules/personal-tokens/schemas.ts` — Defines the Zod validation schema for the personal-token mint (create) form. Error messages are i18n thunks, so they are translated when validation runs, not when the schema is defined.
- `src/modules/personal-tokens/stores/all.ts` — Pinia store for the staff view of everyone's personal tokens. It wraps a single search-only `useStructureCrudApi` instance, filtered by a token's public name or its owner. It also provides the staff-level revoke action.
- `src/modules/personal-tokens/stores/own.ts` — Pinia store (`usePersonalTokensStore`, id `personal-tokens`) for the viewer's own personal tokens. It wraps one `useStructureCrudApi` instance configured for search only, and adds hand-written actions for loading creation options, creating a token and revoking a token. The create action is hand-written so the one-time plaintext `secret` in the API response is never cached in store state.
- `src/modules/personal-tokens/tests/fixtures.ts` — Shared test fixtures for the personal-tokens module's specs. It provides builders for a `PersonalToken` row and for a paginated list response, so each spec doesn't have to define its own.
- `src/modules/personal-tokens/views/PersonalTokenCreate.vue` — Page for creating a personal access token. The server's `options` (what a token may hold) drive a form with a name, permissions and an expiry. On success the one-time secret is held locally and shown in `SecretRevealModal`. Pressing `Done` returns to the token list, since there is no detail page.
- `src/modules/personal-tokens/views/PersonalTokensAll.vue` — Staff-facing page listing everyone's personal tokens. It filters by a token's public name or by its owner, supports server-side sorting and pagination, and lets staff revoke a token from its row after a confirmation. Filters, page and page size are kept in the URL.
- `src/modules/personal-tokens/views/PersonalTokensList.vue` — Page component listing the viewer's own personal tokens. It has no filter form: the only list criterion is the table header's sort, because `ListPersonalTokensParams` accepts just `page`/`pageSize` and `sort`. Revoked tokens stay in the list, and the status chip shows the server's `status` without deriving it here.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
