---
source: src/modules/users/views/UsersList.vue
source_sha256: dbe938aa5efd6eb4d4a03ebb3d1e25b7d706300b2c87d9654370edcf61f50b98
context_sha256: c396e9c1de39839e5c02159d6dd9a4f859a909a85ed92333015d36fb5cdd0249
generated_at: 2026-12-29T06:11:55.630971+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/views/UsersList.vue

## Purpose
The users list/search page (component name `UsersListPage`). It connects the users store's paginated search to a filter form and a `DataTable`. Each row has view, edit, delete, restore and hard-delete actions, and an access-change dialog.

## Key elements
- **Dual script blocks**: a plain `<script>` declares `name: 'UsersListPage'`, and `<script setup lang="ts">` holds the logic.
- **Store wiring**: `useUsersStore()` provides the actions `watchSearchUsers`, `applyAccessChange`, `deleteUser`, `hardDeleteUser` and `restoreUser`. `storeToRefs` exposes `filters`, `pageItemList`, `pageCurrent`, `pageSize`, `pageTotal`, `totalItems`, `loading`, `isPlaceholder` and `selectedUserId`.
- **`watchSearchUsers({ partial: true, staleTime: 0, onError })`** returns `search` and `error` (`searchError`).
  - `partial` means list rows are merged over any cached full account and never replace it.
  - `staleTime: 0` means cached answers are never reused.
  - Search errors are shown as toasts through `notifyErrorMessages`.
- **`useUserAccessDialog()`** supplies the open state, target, options, `request`, `confirm` and `cancel` for `UserAccessDialog`.
- **Filter models**:
  - `activeOptions` and `activeChoice`: the "active" select, where the "all" row has value `null`, not `undefined`.
  - `deletedOptions` and `deletedChoice`: the "Deleted" select.
- **`tableHeaders`**: a computed list of localized columns: image, id, username, email, role, active, createdAt and actions. `image` and `actions` are `synthetic`.
- **`useListUrlState`** syncs filters, page and page size to the URL. It declares the params `text`, `id`, `email`, `username`, `active`, `deleted` and `sort`.
- **`useListSearch`** provides `handleSearch` and `handleReset`. Both restart from the first page and sync the URL.
- **Sorting**: `sortableKeys` comes from `sortFieldsOf(UserSortItem)`. `useServerSort` keeps the sort in `filters.sort` and re-runs `handleSearch`.
- **Row-action errors**: `useBlockingError` provides `rowActionError`, `reportRowActionError` and `clearRowActionError`. `useRowActions` turns these into the `run` and `runConfirmed` pipelines.
- **`handleDelete(userId, username)`** is a soft delete. It asks for confirmation, calls `deleteUser`, then reloads with `search(true)`.
- **`confirmScheduledRestore(item)`** opens a warning confirm dialog through `useDialogStore`.
- **`handleRestore(item)`** restores a user and reloads. It asks for confirmation only when `item.purgeAt` is set, meaning the owner asked for deletion.
- **Other helpers**: `useSessionStore` (for the create button), `useTouchFriendlySize` (row-action button size), `usePageGone`, and the formatters `formatDate` and `formatDeadline`.
- **UI parts used**: `ListPagination`, `PageSizeSelect`, `ListSearchActions`, `RowDeletedChip`, `DataTable`, `LazyImage`, `InlineErrorAlert` and `UserAccessDialog`. `UserPlus` is the create icon.

## Relationships
- `src/modules/users/store.ts`: source of all user state and actions, including search, delete, restore and access change.
- `src/modules/users/composables/use-user-access-dialog.ts`: provides the promise-based dialog state and `request()` that the access-change row action awaits.
- `src/modules/users/components/UserAccessDialog.vue`: the dialog, bound to that composable's state.
- `src/modules/users/enums.ts`: supplies `DeletedFilter`, which defines the allowed URL values for `deleted`, and `UserSortItem`, which defines the sortable columns.
- `src/infrastructure/utils/logger.ts`: a graph neighbor, but the visible part of the file does not use it.
- `src/modules/users/tests/users-list-view.spec.ts`: the spec for this view.

## Notes
- Failures of row write actions (delete, restore, hard delete) block the list in place through `rowActionError`, which is shown as an alert above the table. Search failures only toast. The file points to `docs/understand/request-flow.md` for this split.
- Row actions are not derived from the session. Each row carries its own `actions` from the server, so buttons the backend would answer with 403 are not shown. The session is only consulted for the `create:User` permission on the create button.
- A soft-deleted row remains reachable under the "Include deleted" or "Deleted only" filter, and the list is reloaded after delete and restore so the view matches the server.
- Only the columns the API can sort by are sortable. The other headers stay inert.
