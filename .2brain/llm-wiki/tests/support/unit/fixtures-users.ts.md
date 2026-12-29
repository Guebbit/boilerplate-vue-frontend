---
source: tests/support/unit/fixtures-users.ts
source_sha256: a8f8faf89e8f3ec35bebb450fa9fc5f5c73e065c4c1c0fe1c8678f7d9345e304
context_sha256: 8c4865e754dd29e367438b573d4f6a6e6d49d925cb1c110f22325611594b2049
generated_at: 2026-12-29T06:19:25.074083+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/fixtures-users.ts

## Purpose
Typed test factories for the `users` module's contract entities: a `User` and its `UserActions` permission flags. Values are typed against the generated contract types and validated through the generated `GetUserByIdResponse` schema, so a spec that overrides a field with a value the contract rejects fails at the factory rather than later. The file is tagged `requires-module: users` and is deleted along with the module.

## Key elements
- `NO_USER_ACTIONS`: a `UserActions` with all eight flags `false` (`update`, `assignRole`, `revokeRole`, `delete`, `hardDelete`, `restore`, `activate`, `deactivate`).
- `ALL_USER_ACTIONS`: the same flags, all `true`.
- `userActionsOf(allowed)`: starts from `NO_USER_ACTIONS` and sets only the flags passed in. It returns a complete `UserActions`.
- `aUser(overrides?)`: builds a `User` with defaults `id: '1'`, `email: 'ada@example.com'`, `username: 'ada'` and `actions: NO_USER_ACTIONS`. Any `Partial<User>` overrides are spread on top, and the result is checked with `contractBody<User>(GetUserByIdResponse, …)`.

## Relationships
- Uses `contractBody` from `tests/support/unit/orval-fixture-schema.ts` to validate against the schema. Per the file header, the original object is returned, not the parsed one.
- Uses `GetUserByIdResponse` from `@api/schemas`, and the `User` and `UserActions` types from `@types`.
- Imported by the users module specs (`store`, `user-access-dialog`, `user-create-view`, `user-edit-after-create`, `user-edit-view`, `user-target-view`, `user-view`, `users-list-view`) and by `tests/unit/app/forget-viewer-queries.spec.ts`.

## Notes
- The default `actions` is the shared `NO_USER_ACTIONS` object. It is not copied, so avoid mutating it. Use `userActionsOf` or an `actions` override to get different flags.
- The factory returns the object it was given, not the parse result. Schema defaults or transforms are therefore not applied to fixtures.
