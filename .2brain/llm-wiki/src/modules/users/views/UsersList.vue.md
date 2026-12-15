---
source: src/modules/users/views/UsersList.vue
source_sha256: eb3e53ede83ea557f79fe256688e680c178cbe181a51a1952a549bae282edc94
context_sha256: ab2bbde619dc73f7a0abb6aa388450d48876e1b426a2610f235d2ed9686ea28e
generated_at: 2026-12-14T11:18:18.160929+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/views/UsersList.vue

## Purpose
Users list/search page (component name `UsersListPage`). It connects the users store's paginated search to a filter form and a `DataTable`. Each row has actions for viewing, editing, deleting, restoring and managing access, plus a hard delete.

## Key elements
- **Named `<script>` block**: sets `name: 'UsersListPage'`. `<script setup>` can't declare a name, so this gives devtools and `<KeepAlive>` a stable one.
- **Store bindings**: from `useUsersStore()` it takes the actions `watchSearchUsers`, `applyAccessChange`, `deleteUser`, `hardDeleteUser` and `restoreUser`. Through `storeToRefs` it takes the state `filters`, `pageItemList`, `selectedUserId`, `pageCurrent`, `pageSize`, `pageTotal` and `loading`.
- **`useUserAccessDialog()`**: supplies the access dialog's open state, target and options, plus `request`, `confirm` and `cancel`.
- **Filter options**:
  - `deletedOptions` and `deletedChoice` come from the deleted-filter composables.
  - `activeOptions` is a localized select list: all (`null`), yes, no.
  - `activeChoice` maps the "all" row to no `active` filter.
- **`tableHeaders`**: computed, localized `CoreDataTableHeader<UserListItem>[]` with columns image, id, username, email, role, active, createdAt and actions. `image` and `actions` are `synthetic`.
- **`useListUrlState`**: syncs the filters, page and page size to URL params (`text`, `id`, `email`, `username`, `active`, `deleted`, `sort`). It returns `syncUrl`.
- **`watchSearchUsers({ partial: true, onError })`**: returns `search` and `error` (`searchError`). A failed search shows a toast through `notifyErrorMessages`.
- **`useListSearch`**: provides `handleSearch` and `handleReset`. Both restart from the first page and call `syncUrl` after applying.
- **Sorting**: `sortableKeys` is `sortFieldsOf(UserSortItem)`. `useServerSort` keeps the sort state in `filters.sort` and exposes `sortBy`.
- **Row-action error state**: `useBlockingError()` gives `rowActionError`, `reportRowActionError` and `clearRowActionError`. `useRowActions` turns these into `run` and `runConfirmed`.
- **`handleDelete(userId, username)`**: a confirmed soft delete that shows a success message and then reloads with `search(true)`.
- **`confirmScheduledRestore(item)`**: a warning-colored confirm dialog opened through `useDialogStore()`.
- **`handleRestore(item)`**: restores a user. It asks for confirmation only when `item.purgeAt` is set, and reloads afterwards.
- **`handleManageAccess(item)`**: calls `requestAccessChange` with the row's id, username and loaded role/active, so the admin can change access. The rest of the handler isn't shown in this excerpt.
- **Other helpers**: `rowActionSize` comes from `useTouchFriendlySize`. `session` comes from `useSessionStore`.

## Relationships
- **`src/modules/users/components/UserAccessDialog.vue`**: imported and used for the role/active change flow. The file notes that an unchanged `role` must never be sent to the role endpoint.
- **`src/modules/users/composables/use-user-access-dialog.ts`**: provides the dialog's state and its promise-returning `request()`, which `handleManageAccess` awaits.
- **`src/modules/users/enums.ts`**: supplies `DeletedFilter`, used for the URL `deleted` param values, and `UserSortItem`, used to derive the sortable columns.
- **`src/modules/users/store.ts`**: the source of all search state and the delete, hard-delete, restore and access-change actions.
- **`src/modules/users/tests/users-list-view.spec.ts`**: the spec for this view. This page doesn't import it.

## Notes
- Row action buttons are driven by each row's own server-provided `actions`, not by the session. The session is used only for the create button, because `create:User` is a key some staff roles lack.
- `activeOptions` uses `null`, not `undefined`, for the "all" row. Vuetify treats an `undefined` item value as "use the title", which would post the translated label as the filter.
- The `image` column is `synthetic` even though `imageUrl` is a field. The cell renders the picture, and a sortable column of URLs isn't useful.
- Failures split into two kinds. Row write failures (delete, restore, access change) block the list in place through `rowActionError`, shown as one alert above the table. Search failures are ambient and show as toasts.
- A soft-deleted row leaves the default live list but stays visible under the "Include deleted" or "Deleted only" filters. Delete and restore both reload the list so it matches the server.
- Only the columns in `UserSortItem` are sortable. The other headers stay inert.
