---
source: src/modules/admin-key/routes.ts
generated_at: 2026-12-24T23:20:12.818451+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/routes.ts

## Purpose
Defines the two routes of the admin-key module: the screen where a visitor enters the admin key (`Login`) and a sign-out route (`Logout`) that forgets the key. The route is named `Login` because the app shell redirects unauthenticated visitors to that name.

## Key elements
- **Default export**: an array of `RouteRecordRaw` (checked with `satisfies`), made up of two routes:
  - `login` (name `Login`): `meta.access` is `'guest'` and the title key is `admin-key-page.page-title`. It lazy-loads the `views/AdminKey.vue` view in the same module directory.
  - `logout` (name `Logout`): the title key is `navigation.label-logout`. It has no view. Its inline component only defines a `beforeRouteEnter` guard. The guard calls `dropKey()` and then redirects to `Login`, passing along the current `locale` param.

## Relationships
- `src/modules/admin-key/session.ts`: supplies `dropKey`, which `Logout` calls to forget the key in the current tab.
- `src/modules/admin-key/module.ts`: no import appears in this file. Presumably the module definition registers this route array, but this file doesn't show that.
- `src/modules/admin-key/tests/session.spec.ts`: tests the session logic that `dropKey` belongs to. The spec isn't imported here.

## Notes
- Paths are relative (`login`, `logout`). The parent route must supply the prefix and the `:locale` param, because the redirect reads `to.params.locale`.
- `Logout` does its work in a navigation guard and never renders anything. Every visit clears the key and redirects.
- Only `Login` has `access: 'guest'`. `Logout` sets no `access` meta.
