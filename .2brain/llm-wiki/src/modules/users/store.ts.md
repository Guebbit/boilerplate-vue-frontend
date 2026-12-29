---
source: src/modules/users/store.ts
source_sha256: 8001eb659501c36d010fca88bd28a3f72f1d9bc8c80e51ceac5d8db8066f5cec
context_sha256: f4bc112445e151d78df7e6f198a1631be30fe35ce35ddaf098263a67ad4b7ca5
generated_at: 2026-12-29T06:10:42.900096+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/store.ts

## Purpose
Defines the Pinia `users` store. It uses the toolkit's `useStructureCrudApi` to provide users CRUD, a record cache, and paginated search. It adds a multipart branch for create/update when an avatar is attached. It also adds hand-written actions for hard delete, restore, activate/deactivate, and role changes. These sit on top of the generated API client (`@api`).

## Key elements
- `useUsersStore`: the Pinia store, exported as a setup store with id `'users'`.
- `UserRecord`: exported type alias for `User`. It is also what list rows are cached as.
- `useStructureCrudApi<UserRecord, string, UsersFilters, CreateUserRequestMultipart, UpdateUserData, AxiosRequestConfig>`: the generated CRUD layer, configured with `resourceKey: 'users'` and the shared `queryClient`. The store re-exports these from it:
  - state: `users` (dictionary), `usersList`, `selectedUserId`, `currentUser`, `filters`, `loading`, paging refs, `pageItemList` and `isPlaceholder`
  - actions: `fetchUsers`, `fetchPaginationUsers`, `watchSearchUsers`, `fetchOneUser`, `watchOneUser`, `invalidateTarget`, `createUser`, `updateUser`, `deleteUser`, `deleteTarget`, `fetchAny`
- Config callbacks passed to the toolkit:
  - `list` and `search` read from the API. `search` wraps the single `filters.id` into the array the API expects and turns the CSV `sort` into tokens with `sortTokensOf(..., UserSortItem)`.
  - `get` reads one user.
  - `create` and `update` use the multipart endpoints when `imageUpload` is present. Otherwise they use plain JSON. `update` is a PATCH, not a PUT.
  - `remove` is the soft delete.
  - `optimisticPatch` drops `imageUpload` and strips `null` from `locale`, `phone`, `website` and `imageUrl` via `omitNulls`.
- `hardDeleteUser(userId)`: irreversible delete through `deleteTarget`. It is a separate method so a boolean flag can't trigger it by accident.
- `restoreUser(userId)`: undoes a soft delete with `restoreUserById` inside `fetchAny`, then caches the result with `addUser`.
- `alreadySo` (internal): turns an "already so" error code into success if a re-read account holds the requested state.
- `readAgain` (internal): fetches an account past the cache and stores it.
- `asRecords` and `USER_LIST_KEYS` (internal): mark list-row fields that are omitted as `undefined`, so the `partial` merge clears them.
- `listStale` (internal): created with `createListStaleTracker`. It is fed by `list` and `search`.
- Also per the header doc and imports: `activateUser` / `deactivateUser`, `assignRole` / `revokeRole`, and `applyAccessChange`. I could not see their bodies in the excerpt.

## Relationships
- `src/modules/users/index.ts`: module entry point that relates to the store through the dependency graph.
- `views/UsersList.vue`, `UserCreate.vue`, `UserEdit.vue`, `UserTarget.vue`: views that depend on the store. The code comments say `UsersList.vue` stores list reads with `partial: true`, and `UserEdit.vue` sends only the fields its form holds.
- `tests/store.spec.ts` and the `user-*-view.spec.ts` and `users-list-view.spec.ts` specs: tests that cover the store and its views.
- `scripts/lighthouse/summary.ts`: a graph neighbor. Nothing in the visible content shows how it interacts with the store.
- External dependencies, which are not graph neighbors:
  - `@api` (generated client)
  - `@types`
  - `@guebbit/vue-toolkit`
  - `@/infrastructure/*` utils (`forms`, `already-done`, `errors`, `sort`, `list-row`, `query-client`)
  - `@api/error-codes`

## Notes
- The users and products stores are deliberately identical in shape apart from endpoints and filters.
- `UsersFilters.id` is a single string in the UI. `search` wraps it into a one-element array for the API.
- A save that uploads an image and also clears fields goes out as two requests through `uploadThenClear`: multipart first, then a JSON PATCH. A multipart part can't carry `null`.
- The multipart request type has no `imageUrl` field, so `UpdateUserData` is built from the JSON body type plus `imageUpload`.
- In `optimisticPatch`, a `null` means "leave the optimistic guess alone". The real clear shows up once the response arrives.
- The soft-delete `remove` and `hardDeleteUser` both treat a 404 as done, unless the account can still be read (`orAlreadyGone` with `readAgain`).
- Soft delete is one-way on the API. Only `restoreUser` (`POST /users/{id}/restore`) undoes it.
