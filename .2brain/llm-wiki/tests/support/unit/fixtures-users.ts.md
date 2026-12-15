---
source: tests/support/unit/fixtures-users.ts
source_sha256: a8f8faf89e8f3ec35bebb450fa9fc5f5c73e065c4c1c0fe1c8678f7d9345e304
context_sha256: c51d2b81c2a4d17fd938eeb0afcf25a7ac8b5ef3c294bc5d320f5ef1825e2d10
generated_at: 2026-12-14T12:04:09.472102+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures-users.ts

## Purpose
Typed factories for the `users` module's contract entities in unit tests: a `User` and its `UserActions` permission flags. Values are typed against the generated contract types and validated through `GetUserByIdResponse`, so an override the contract rejects fails at the factory rather than inside a spec. The file is marked `// requires-module: users` and is deleted along with the module.

## Key elements
- `NO_USER_ACTIONS`: a `UserActions` with all eight flags `false` (`update`, `assignRole`, `revokeRole`, `delete`, `hardDelete`, `restore`, `activate`, `deactivate`).
- `ALL_USER_ACTIONS`: the same flags, all `true`.
- `userActionsOf(allowed)`: spreads `allowed` over `NO_USER_ACTIONS`, so every flag is `false` except the ones named, and returns a complete `UserActions`.
- `aUser(overrides = {})`: returns a `User` shaped like a `GET /users/{id}` response. Defaults are `id: '1'`, `email: 'ada@example.com'`, `username: 'ada'` and `actions: NO_USER_ACTIONS`, with `overrides` applied last. It is built with `contractBody<User>(GetUserByIdResponse, ...)`.

## Relationships
- Imports `contractBody` from `tests/support/unit/orval-fixture-schema.ts` and the `GetUserByIdResponse` schema from `@api/schemas`. `User` and `UserActions` come from `@types`.
- The users module specs use these factories: `store.spec.ts`, `user-access-dialog.spec.ts`, `user-create-view.spec.ts`, `user-edit-view.spec.ts`, `user-target-view.spec.ts`, `user-view.spec.ts` and `users-list-view.spec.ts`.
- `tests/unit/app/forget-viewer-queries.spec.ts` also depends on this file.

## Notes
- `contractBody` parses the value against the schema to validate it, but the factory returns the original object, not the parsed result.
- The `*_USER_ACTIONS` constants are shared object references. `aUser` puts `NO_USER_ACTIONS` itself in `actions`, without copying it, so specs should not mutate it.
- `aUser` does not use `userActionsOf` by default. To grant permissions, pass `aUser({ actions: userActionsOf({ ... }) })`.
