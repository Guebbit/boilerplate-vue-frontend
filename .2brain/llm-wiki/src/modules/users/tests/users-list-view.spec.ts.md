---
source: src/modules/users/tests/users-list-view.spec.ts
source_sha256: 5eacb030a3be8edb1b7d54fdb56f6b56030784599f5f4576d9c9c7a2d2bb7652
context_sha256: 107c65181f8c264b8c6c6eda97942684b0fd02dabdffa5c08ee2d67baceea5d2
generated_at: 2026-12-14T11:17:02.263554+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/users-list-view.spec.ts

## Purpose
Page-level Vitest spec for the `UsersList` view. It mounts the real page with a mocked `searchUsers` API call and checks three behaviours: header sorting (server-side, via the store's sort filter), per-row action buttons driven by each row's server-provided `actions`, and the table's error state after a failed load. The sort plumbing itself belongs to `useServerSort`. This spec follows the same template as the orders list's "sorting from the header" suite.

## Key elements
- `vi.mock('@api', ...)`: keeps the real module but replaces `searchUsers` with `vi.fn()`, the only client call the page's search makes.
- `router`: a memory-history router. Its routes are `/:locale` with children from `collectModuleRoutes(enabledModules)`.
- `mountWithRows(items)`: mocks `searchUsers` to return a contract-shaped response (one default `aUser()` if no rows are given), mounts `UsersList` with router, vuetify and i18n, then flushes promises.
- `headOf(wrapper, title)`: finds a `<th>` by its visible text.
- `scheduledRow()`: a soft-deleted user with `deletedAt` and `purgeAt` set, so the owner asked for erasure. It is restorable (`delete: false`).
- `beforeEach`: sets a fresh Pinia, clears mocks, loads the `en` locale, and navigates to `/en/users`.
- Test suites:
  - **Sorting from the header**
    - A first click on Email sets the store's `filters.sort` to `'email'` and calls `searchUsers` with `sort: ['email']`.
    - A second click on Username gives `'-username'`.
    - Role and Active headers are not sortable. Email and Created at are, as shown by the `v-data-table__th--sortable` class.
  - **Row actions follow each row's own `actions`**
    - A fully permitted row shows `row-access`, `row-delete`, `row-edit` and `row-hard-delete`. A row with no actions shows only `row-view`.
    - A restorable row shows `row-restore` and no `row-delete`.
    - The `row-erases-on` chip appears only for owner-requested erasure.
    - Restoring a scheduled-erasure row asks the dialog store's `confirm` first. The message contains "asked for this account to be erased". Declining skips `restoreUser`, and confirming calls it with `'u1'`.
    - An admin's own soft delete is restored with no confirm dialog.
    - Edit-only rows show edit and access but no delete or hard-delete. Ban-only rows show access but not edit.
  - **Failed load**: a rejected `searchUsers` shows "Couldn't load this list. Try again." in the table, not "No data available".

## Relationships
- `src/modules/users/views/UsersList.vue`: the component under test.
- `src/modules/users/store.ts`: `useUsersStore()` is read for its sort filter, and its `restoreUser` is spied on.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time to register modules before the router is built.
- `tests/support/unit/fixtures-users.ts`: supplies `aUser`, `ALL_USER_ACTIONS`, `NO_USER_ACTIONS` and `userActionsOf` for building rows and permissions.
- `tests/support/unit/orval-fixture-schema.ts`: `contractResponse(...)` builds the mocked API response against the generated search-users response schema.
- `tests/support/stub.ts`: `asStub` casts the fixture to the `searchUsers` return type.
- It also depends on the dialog store, `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` and `@/modules`.

## Notes
- Row actions come from the server's `actions` object for the current admin and that account. They do not come from the session.
- The `row-erases-on` chip is tied to `purgeAt` being set. The spec contrasts an owner-requested erasure with an admin soft delete, where the chip is absent and no confirm is asked.
- The "restores with no question" test spies on `confirm` without mocking it. It only asserts the spy was not called.
