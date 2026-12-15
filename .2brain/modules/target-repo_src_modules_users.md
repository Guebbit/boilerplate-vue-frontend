---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/users/
files: 34
updated: 2026-12-14T12:55:13.063090+00:00
---

# src/modules/users/

## Purpose

The `users` module holds the admin-only screens for managing user accounts: list and search, create, view, edit, soft-delete/restore and hard-delete. It also covers access changes (role and active status), where the server decides what each admin may do. Credentials stay with their owner: the create form has no password field, and the edit page has no email or password field.

## Key parts

- **Module wiring**
  - `module.ts` is the manifest. It registers routes, a navigation entry, response schemas, locale loaders and audit/event link targets with the app's module registry.
  - `routes.ts` declares the vue-router records. Each pairs a path with a lazy-loaded view and a `meta.access` level.
  - `response-schemas.ts` holds the response-schema rows used to validate envelopes against the API contract.
  - `index.ts` is the public barrel for sibling modules.
  - `enums.ts` re-exports generated-API enums, because `.vue` files may not import `@api` directly.
- **Views** (`views/`)
  - `UsersList.vue` is the paginated search page. Its row actions come from each row's server-provided `actions`.
  - `UserTarget.vue` is the read-only detail page, with a "Manage access" shortcut.
  - `UserCreate.vue` creates a user and then navigates to their detail page.
  - `UserEdit.vue` edits profile fields. Role changes and deactivation go through a confirmation first.
- **State and validation**
  - `store.ts` is the Pinia store `useUsersStore`. It is built on the toolkit's `useStructureCrudApi` and adds multipart avatar upload, hard delete, restore, activate/deactivate, and role assign/revoke.
  - `schemas.ts` has the Zod form schemas. Their messages are i18n thunks that resolve at parse time, and length limits come from `@api/schemas`.
- **Access dialog**
  - `components/UserAccessDialog.vue` is a plain `v-model` role and active-status editor with a confirm step. Its deactivation warning is stronger when the admin targets themselves.
  - `composables/use-user-access-dialog.ts` wraps it as an awaitable `request(...)`.
  - `composables/use-role-options.ts` lists only the roles the caller may assign, taken from `abilities` in `GET /account`.
  - `composables/use-user-summary.ts` provides the hero heading, subheading and role/status chips shared by the detail and edit pages.
- **Tests** (`tests/`)
  - Vitest specs cover routes' `meta.access`/`meta.can`, schemas (including a property suite against the contract's `CreateUserBody`), schema i18n, the store, the dialog, each view, registry record targets, and admin-overview figure labels.
  - `tests/e2e/` has Cypress specs for function, failure paths, keyboard behaviour of the dialog, role-based access, a11y and visual sweeps. They live in the module so they are deleted along with it.

## How it connects

- **`src/modules/account/`**: `use-role-options.ts` reads the caller's assignable roles from `GET /account`, which is the account module's data. `UserAccessDialog` also needs to know whether the target is the signed-in admin. The dependency graph links the two modules, but the evidence here doesn't say how far the connection goes beyond this.
- **`src/infrastructure/http/`**: the store's requests go through the HTTP transport. The store spec mocks `orvalMutator` to check the raw requests, including multipart avatar uploads.
- **`src/infrastructure/utils/`**: listed as a dependency. The evidence doesn't say which utilities this module uses.
- **`scripts/e2e/` and `scripts/lighthouse/`**: the Cypress specs use the shared `sweepA11y`, `sweepVisual` and `actionTable` helpers for their sweeps and failure-path tables. The evidence doesn't say what `scripts/lighthouse/` provides to this module.
- **Other modules**: they may import only what `index.ts` exports. The app's router guard enforces `meta.access`, and `tests/routes.spec.ts` only checks that these declarations exist.

## Where to start

- `module.ts`: shows what the module contributes to the app (routes, navigation, schemas, locales, link targets).
- `store.ts`: holds the user operations (CRUD, avatar, restore, activate/deactivate, roles) that the views build on. Read `views/UsersList.vue` after it to see them in use.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_users["src/modules/users/"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_users --- m_scripts_e2e
    m_src_modules_users --- m_scripts_lighthouse
    m_src_modules_users --- m_src_infrastructure_http
    m_src_modules_users --- m_src_infrastructure_utils
    m_src_modules_users --- m_src_modules_account
    m_src_modules_users --- m_src_modules_account_views
    style m_src_modules_users stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account|src/modules/account/]] · [[target-repo_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/users/components/UserAccessDialog.vue` — A role and active-status editor for an admin acting on a user's account (their own included). It offers a role select and an active toggle, followed by a confirm step. The confirm step names the target user and warns about deactivation, which logs the user out everywhere. That warning is stronger when the target is the signed-in admin. It is a plain `v-model` component. `useUserAccessDialog()` turns it into an awaitable request.
- `src/modules/users/composables/use-role-options.ts` — A composable that supplies the options for every role `v-select` in the users module. The list of roles comes from the server, not from this repo. It is the roles the signed-in caller may assign, as published in the `abilities` of `GET /account`. The picker therefore offers only what the write would accept, and not a role the server would reject with `409`.
- `src/modules/users/composables/use-user-access-dialog.ts` — A promise wrapper around `UserAccessDialog.vue`. A caller awaits the admin's decision with `request(...).then((result) => ...)`, the same way it awaits `useDialogStore().confirm()`. It does not have to wire its own open flag and resolver. The dialog stays a plain `v-model` component, and this composable holds the open state and the pending promise that three call sites would otherwise each reimplement.
- `src/modules/users/composables/use-user-summary.ts` — Provides the four read-only labels that both user pages (`UserTarget.vue` and `UserEdit.vue`) show about the routed user: hero heading, hero subheading, role chip and status chip. Each page keeps its own store read, and only the wording logic lives here so it is defined once.
- `src/modules/users/enums.ts` — Re-exports two runtime enum constants from the generated API (`@api`) for the users module. `.vue` files may not import `@api` directly, so templates that branch on these enums get them through this file and the module barrel instead.
- `src/modules/users/index.ts` — Public barrel for the Users module. It collects everything a sibling module is allowed to import from Users into one entry point.
- `src/modules/users/module.ts` — Module manifest for the `users` module. It registers the admin-only user screens (list, detail, create, edit) with the app's module registry by declaring routes, a navigation entry, response schemas, locale loaders, and audit/event link targets.
- `src/modules/users/response-schemas.ts` — Declares the response-schema rows for the `users` backend module. These rows cover every operation that the generated route table (built from `openapi.yaml`'s `x-module` stamps) attributes to `users`. They are used to validate response envelopes against the API contract.
- `src/modules/users/routes.ts` — Route table for the users module. It declares the vue-router records for listing, creating, viewing and editing users. Each record pairs a path with a lazy-loaded view and a `meta.access` level that the router guard enforces.
- `src/modules/users/schemas.ts` — Defines the Zod validation schemas for the user forms (create/edit). Error messages are i18n thunks (`error: () => translate(...)`), so they resolve at parse time instead of at schema-definition time. Length limits come from the generated API contract in `@api/schemas`.
- `src/modules/users/store.ts` — Pinia store (`useUsersStore`, id `'users'`) for the users resource. It builds users CRUD, a record cache, and paginated search on the toolkit's `useStructureCrudApi`. It adds a multipart branch for avatar uploads, plus hand-written actions for hard delete, restore, activate/deactivate, and role assignment and revocation.
- `src/modules/users/tests/e2e/a11y.cy.ts` — Declares the Cypress accessibility sweep for the users module. It passes a list of routes to the shared `sweepA11y` helper, which signs in as the `admin`. The file sits inside the module so that deleting the module also deletes its a11y coverage. A central list would keep naming routes the app no longer serves. According to the file's header, `tests/cross-cutting/a11y-coverage.spec.ts` asserts that every routed module has one of these files.
- `src/modules/users/tests/e2e/actions.cy.ts` — Cypress e2e spec for the users module's failure paths. It feeds a table of cases to the shared `actionTable` runner. Each case answers a request with a server fault. The spec checks that the UI shows the alert, keeps what the user typed, and works again once the stub is removed.
- `src/modules/users/tests/e2e/keyboard.cy.ts` — A Cypress end-to-end spec that checks the keyboard behavior of the users module's access dialog. The dialog is a modal that follows the WAI-ARIA Dialog pattern. Focus moves into the dialog on open, Tab stays inside it, Escape closes it without writing anything, and focus returns to the opener.
- `src/modules/users/tests/e2e/roles.cy.ts` — Cypress e2e spec that checks who may open the people (users) pages. For each page listed, every persona visits it, and the browser's behavior must match what that persona's own permission rules say. It lives inside the users module so that deleting the module also deletes its sweep.
- `src/modules/users/tests/e2e/users.cy.ts` — Cypress end-to-end spec that drives the real app to cover the functional behavior of the admin-only users module: list, create, edit, soft-delete/restore, and hard-delete. Accessibility and visual checks live in separate specs.
- `src/modules/users/tests/e2e/users.visual.cy.ts` — Cypress visual-regression spec for the users module. It declares which users-module routes get screenshot-compared and hands them to the shared `sweepVisual` helper, which does the actual work.
- `src/modules/users/tests/figure-labels-i18n.spec.ts` — A Vitest spec that guards the admin overview's `users` figure labels. Each total that `users` adds to the admin overview needs a `figure.users.*` i18n label in both `en` and `it`. Without one, `AdminOverviewTab.vue` falls back to showing the raw key. The key under test is the backend's `users.total`.
- `src/modules/users/tests/record-targets.spec.ts` — A Vitest spec that checks which staff pages the `users` module declares for the records it owns. It reads them the way the audit log and notification bell do: through the registry, with only the users module installed.
- `src/modules/users/tests/routes.spec.ts` — A Vitest spec that pins the `meta.access` and `meta.can` declared on every route in the users module. A route that silently loses `meta.access` looks the same as a public one, so the expected values are written out explicitly rather than derived. The spec checks that the declarations exist. The router spec covers whether enforcement is actually attached.
- `src/modules/users/tests/schemas-i18n.spec.ts` — Vitest spec proving that the users module's Zod schemas and its locale dictionaries agree. Validation messages must follow the active locale and re-resolve at parse time. The general thunked-message mechanism is tested separately in `tests/cross-cutting/schemas-i18n.spec.ts`. This file covers only the users module's own schemas and messages, so it sits with the domain.
- `src/modules/users/tests/schemas.property.spec.ts` — A property-style Vitest suite that checks the user form schema (`usersSchema`) against the API contract's generated `CreateUserBody` Zod schema. `schemas.spec.ts` pins individual boundaries. This file asks the general question: does the form accept every body the API accepts, and reject every body the API rejects because of a field the form validates? Payloads are generated from the contract, so a contract change automatically changes the tests.
- `src/modules/users/tests/schemas.spec.ts` — Vitest suite for the user form's validation rules in `src/modules/users/schemas.ts`: email, username and password. Length bounds are imported from `@api/schemas`, so the tests follow the API contract instead of hard-coded numbers. Error message text is covered elsewhere, in `schemas-i18n.spec.ts`. This file tests only the rules.
- `src/modules/users/tests/store.spec.ts` — Unit tests for the users Pinia store (`useUsersStore`). They mock the HTTP transport (`orvalMutator`) rather than `@api`, because the multipart encoding lives in the generated client. The tests inspect the raw requests the store's actions send. The file follows the same shape as the products store spec. It adds one assertion with no products equivalent: a password passed to `updateUser` must not end up in client-side store state.
- `src/modules/users/tests/user-access-dialog.spec.ts` — Vitest unit spec for `UserAccessDialog.vue`. It mounts the component directly, with Vuetify's `VDialog` stubbed as a plain `<div><slot /></div>` so the content renders regardless of open state (the same technique as `entries-import-dialog.spec.ts`). It covers the picker → confirm flow, the skip-picker entry used by `UserEdit.vue`, the self-deactivation warning, the "only changed fields" payload, and which controls the picker enables.
- `src/modules/users/tests/user-create-view.spec.ts` — Vitest spec for the admin create-user page (`UserCreate.vue`). It mounts the real view against a real memory-history router and checks the following:
- `src/modules/users/tests/user-edit-view.spec.ts` — Vitest suite that mounts the real admin `UserEdit` page against a real memory-history router and a mocked HTTP transport. It checks that the role is never part of the profile `PATCH`. A role change goes to its own endpoint only after the admin confirms, and a deactivation goes through a similar confirm gate. `UserAccessDialog` is stubbed here, and its own picker and confirm behaviour is tested in `user-access-dialog.spec.ts`.
- `src/modules/users/tests/user-target-view.spec.ts` — Vitest suite for the admin user-detail page (`UserTarget.vue`). It mounts the real page with a real memory-history router and checks three things. Controls are gated by the row's own `actions`. Staff get no control for a second factor. The "Manage access" shortcut sends the right requests when its dialog confirms or cancels. The suite also checks the account-state tiles staff see.
- `src/modules/users/tests/user-view.spec.ts` — Vitest spec that mounts the real user detail page (`UserTarget.vue`) against a real memory-history router. It covers one behavior: the "History" link renders only for a visitor holding the `read:AuditLog` ability (CASL subject `AuditLog`).
- `src/modules/users/tests/users-list-view.spec.ts` — Page-level Vitest spec for the `UsersList` view. It mounts the real page with a mocked `searchUsers` API call and checks three behaviours: header sorting (server-side, via the store's sort filter), per-row action buttons driven by each row's server-provided `actions`, and the table's error state after a failed load. The sort plumbing itself belongs to `useServerSort`. This spec follows the same template as the orders list's "sorting from the header" suite.
- `src/modules/users/views/UserCreate.vue` — Admin-facing "create user" page. It renders a form (email, username, avatar, role, locale, active flag) and creates the user through the users store. There is no password field. The new owner is emailed a link to choose their own credential, and the form shows a note saying so. After a successful create, it navigates to the new user's detail page.
- `src/modules/users/views/UserEdit.vue` — Admin page for editing a single user: username, role, locale, phone, website and avatar. There is deliberately no email or password field, because credentials are changed only by their owner. Each control is enabled or hidden according to the server-supplied `actions` on the user record. Role changes and deactivation go through a confirmation dialog before anything is sent.
- `src/modules/users/views/UserTarget.vue` — Read-only user detail page. It loads one user by route `id` and shows the user's identity fields, role, status and timestamps. It also offers a "Manage access" shortcut that opens `UserAccessDialog`, so role and active status can be changed without the full edit form. Controls are driven by the row's server-provided `actions` for the current caller. There is deliberately no staff control for a password or second factor.
- `src/modules/users/views/UsersList.vue` — Users list/search page (component name `UsersListPage`). It connects the users store's paginated search to a filter form and a `DataTable`. Each row has actions for viewing, editing, deleting, restoring and managing access, plus a hard delete.

---
[[target-repo_INDEX|← target-repo index]]
