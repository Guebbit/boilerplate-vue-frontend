---
source: src/modules/users/store.ts
source_sha256: 57c0b68b449d2b97aa190281d65290aeb2a869f0504d8534321a05f4f71aa2be
context_sha256: be3a1123ad535553b78d8247bd5134346dc8a0888c60f42cc528e721429dc11e
generated_at: 2026-12-14T11:13:30.528955+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/store.ts

## Purpose
Pinia store (`useUsersStore`, id `'users'`) for the users resource. It builds users CRUD, a record cache, and paginated search on the toolkit's `useStructureCrudApi`. It adds a multipart branch for avatar uploads, plus hand-written actions for hard delete, restore, activate/deactivate, and role assignment and revocation.

## Key elements
- **`useUsersStore`**: the Pinia store. It destructures and exposes what `useStructureCrudApi` generates:
  - Cache and selection: `users` (the dictionary), `usersList`, `addUser`, `selectedUserId`, `currentUser`.
  - Search and pagination: `filters`, `loading`, `pageCurrent`, `pageSize`, `pageTotal`, `pageItemList`.
  - Fetching: `fetchUsers`, `fetchPaginationUsers`, `watchSearchUsers`, `fetchOneUser`, `watchOneUser`, `invalidateTarget`.
  - Writes: `createUser`, `updateUser`, `deleteUser` (soft delete).
- **`UserRecord`**: exported type alias of `User`. It is the shape the store caches, whether from a full record or a list row.
- **API mapping** passed to the toolkit:
  - `list` and `search`: both call `listStale.note(...)` and convert rows with `asRecords`. `search` also wraps the single-string `id` filter into an array, parses `sort` with `sortTokensOf(filters.sort, UserSortItem)`, and returns `totalItems` from `response.meta`.
  - `get`: calls `getUserById`.
  - `create`: uses the multipart endpoint when `imageUpload` is present, otherwise the JSON endpoint.
  - `update`: sends a PATCH. With an upload it goes through `uploadThenClear`: a multipart request first, then a JSON PATCH for any null clears.
  - `remove`: calls `deleteUserById`.
  - `optimisticPatch`: drops the `Blob` and uses `omitNulls` to leave out null `locale`, `phone`, `website` and `imageUrl`.
- **`hardDeleteUser(userId)`**: permanent delete through `deleteTarget` and `hardDeleteUserById`. It is a separate method from soft delete, so the irreversible path can't be reached by a flag.
- **`restoreUser(userId)`**: undoes a soft delete via `restoreUserById`. It puts the response into the cache with `addUser`.
- **`activateUser` / `deactivateUser`**: call the activate and deactivate endpoints and cache the returned user. Deactivation locks the account out and ends its sessions.
- **`assignRole(userId, role)` / `revokeRole(userId)`**: call `assignUserRole` and `revokeUserRole`. Assigning replaces the current role. A 409 `USER_ROLE_ALREADY_ASSIGNED` is returned if the role is already held, and a 409 `USER_ROLE_NOT_ASSIGNED` if there is no role to revoke. Both cache the returned user.
- **`applyAccessChange`**: the module header says it turns a confirmed role/status choice into the right calls. Its body is not shown in the visible content.
- **`UsersFilters`** (local type): `SearchUsersRequest` minus pagination, with `id` as a single string and `sort` as one CSV string, which is the form a URL holds.
- **`USER_LIST_KEYS` / `asRecords`**: list the fields a `UserListItem` declares. `asRecords` uses `unsetOmitted` to set omitted fields to `undefined`, so a `partial` merge clears fields that changed since the record was cached.

## Relationships
- **`src/modules/users/views/UsersList.vue`, `src/modules/users/views/UserCreate.vue`, `src/modules/users/views/UserEdit.vue`, `src/modules/users/views/UserTarget.vue`**: the views that consume the store. The comments say `UserEdit.vue` sends only the fields its form holds, which is why updates are PATCH. They also say `UsersList.vue` stores list reads with `partial: true`.
- **`src/modules/users/index.ts`**: the module entry in the same directory.
- **`src/modules/users/tests/store.spec.ts`, `src/modules/users/tests/user-create-view.spec.ts`, `src/modules/users/tests/user-view.spec.ts`, `src/modules/users/tests/users-list-view.spec.ts`**: tests covering the store and its views.
- **`scripts/lighthouse/summary.ts`**: related through the dependency graph. The visible content shows no direct interaction.

## Notes
- The store also relies on shared helpers: `omitNulls` and `uploadThenClear` (forms utilities), `sortTokensOf` (sort utilities), `createListStaleTracker` and `unsetOmitted` (list-row utilities), and `queryClient`, passed as `{ resourceKey: 'users', queryClient }`. It gets `useStructureCrudApi` from `@guebbit/vue-toolkit`, and the API client functions and types from `@api` and `@types`.
- The comments describe the products store as deliberately identical in shape, differing only in endpoints and filters.
- `UpdateUserData` is the JSON PATCH body plus an optional `imageUpload`. It is used instead of the generated multipart type, which has no `imageUrl` field, so a multipart write alone cannot clear the image.
- `hardDeleteUser` is irreversible, while `deleteUser` leaves the record with `deletedAt` set and can be restored. A second `deleteUser` does not restore; DELETE is one-way on the API.
- `listStale` tracks which cached accounts a list row has disagreed with since their last detail read.
- The `role` passed to `assignRole` should come from the session's `grantableRoles`.
