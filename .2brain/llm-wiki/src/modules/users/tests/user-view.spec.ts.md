---
source: src/modules/users/tests/user-view.spec.ts
source_sha256: e3169ea709e950841a176a10621dfec9a38cb4698df3bd76d6757e2ffff995f4
context_sha256: f9ad72fcc814b26dfd316d18bdd6c04a64ba7d9aa4b6a1f899b5e0825130108c
generated_at: 2026-12-14T11:16:44.926146+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/user-view.spec.ts

## Purpose
Vitest spec that mounts the real user detail page (`UserTarget.vue`) against a real memory-history router. It covers one behavior: the "History" link renders only for a visitor holding the `read:AuditLog` ability (CASL subject `AuditLog`).

## Key elements
- **`router`**: a memory-history router with `/:locale` and the child routes from `collectModuleRoutes(enabledModules)`. This lets `{ name: 'AuditLog' }` resolve to the real route.
- **`A_USER`**: a fixed `User` record with id `u1`. Its `actions` come from `NO_USER_ACTIONS`.
- **`signIn(canReadAuditLog)`**: calls `signInForTest()`, sets an `operator1` admin viewer on the session store, then sets abilities. `read:AuditLog` goes in the `tenant` list only when the flag is true. The `platform` list is always empty.
- **`mountUser()`**: stubs `store.watchUser` with `noopWatchHandle()`, seeds `A_USER` with `addUser`, and sets `selectedUserId`. It then mounts the page with the router, vuetify and i18n plugins.
- **`beforeEach`**: creates a fresh Pinia, loads the `en` locale, and pushes `/en/users/u1` to the router.
- **Tests** (`describe('the "History" link')`):
  - The link (`[data-test=user-history]`) is absent without `read:AuditLog`.
  - With the ability, the link's `href` is `/en/audit?target=u1`.
  - The link is absent when the `observability` module is excluded from the router, even if the visitor holds the ability.

## Relationships
- `src/modules/users/views/UserTarget.vue`: the component under test. It is mounted with the prop `id`.
- `src/modules/users/store.ts` (`useUsersStore`): `watchUser` is spied on and stubbed. `addUser` and `selectedUserId` seed the user, so the store's own fetch never runs.
- `tests/support/unit/wire-modules.ts` (`wireModulesIntoCore`): called at import time to wire the modules into the core.
- `tests/support/unit/fake-session.ts` (`signInForTest`): sets up the signed-in session state.
- `tests/support/unit/fixtures-users.ts` (`NO_USER_ACTIONS`): supplies the `actions` field of `A_USER`.
- `tests/support/unit/watch-handle.ts` (`noopWatchHandle`): the return value of the stubbed `watchUser`.
- It also uses `useSessionStore`, `i18n`/`loadLocale`, the vuetify instance, `collectModuleRoutes` and `enabledModules`.

## Notes
- The third test builds its own router without the `observability` module and mounts against it. `users` does not declare `observability` in `dependsOn`, so the view guards the `AuditLog` link with `router.hasRoute` instead of assuming the route exists. A build without that module must not throw.
- `beforeEach` returns a promise chain, so setup is awaited before each test.
- The tests are synchronous after mount. They assume the link is rendered without awaiting further ticks.
