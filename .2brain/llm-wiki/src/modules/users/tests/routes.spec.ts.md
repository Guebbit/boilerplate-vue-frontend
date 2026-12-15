---
source: src/modules/users/tests/routes.spec.ts
source_sha256: 8146117b9856a0c5dee7ec9635b3b508c0b6e1845714d08e3b2424074fca65d8
context_sha256: 1aa824bd65dc04abe3cf51aee015a5faebe2080e0d1a44f465e8f30be74459bc
generated_at: 2026-12-14T11:14:47.118632+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/routes.spec.ts

## Purpose
A Vitest spec that pins the `meta.access` and `meta.can` declared on every route in the users module. A route that silently loses `meta.access` looks the same as a public one, so the expected values are written out explicitly rather than derived. The spec checks that the declarations exist. The router spec covers whether enforcement is actually attached.

## Key elements
- `byName(name)`: a helper that finds a route record by `name` in the module's exported `routes` array. It returns `undefined` if no route has that name.
- `users route access` / `it.each` table: for each route it checks that the record exists, that `meta.access` equals the expected value, and that `meta.can` equals `[action, subject]`.
  - `UsersList`: `auth`, `read User`
  - `UserCreate`: `auth`, `create User`
  - `UserTarget`: `auth`, `read User`
  - `UserEdit`: `auth`, `update User`
- `declares no route this file does not know about`: compares the sorted list of route names against the four names above. A new route fails the test until someone decides its access.

## Relationships
- Imports the default export of `../routes` (`src/modules/users/routes.ts`) and tests its raw `RouteRecordRaw[]` records directly. It does not use a resolved router, so it needs no locale prefix and no other app code.
- Imports only the `RouteRecordRaw` type from `vue-router`, and `describe`, `expect` and `it` from `vitest`.

## Notes
- The file sits in the module's own `tests` folder because the access rules are facts about the users domain (see `docs/understand/modules.md`).
- When you add or rename a route, update both the `it.each` table and the name list in the last test.
- The `action ? [action, subject] : undefined` branch in the `meta.can` assertion is never exercised. Every row currently supplies an action.
