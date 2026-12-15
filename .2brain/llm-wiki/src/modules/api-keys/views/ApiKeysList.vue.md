---
source: src/modules/api-keys/views/ApiKeysList.vue
source_sha256: 1974dc655c09e4dfae68f31966bdfae187869d22c3c077a625f08d57a81fbbbe
context_sha256: 704a230024e9687df541e6bdf8d655cf834f4a02498b74a6ccb9ec17c8b4f572
generated_at: 2026-12-14T10:41:42.340920+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/views/ApiKeysList.vue

## Purpose
The list page for machine-to-machine API credentials. It shows a sortable, paginated `DataTable` of keys with a per-row revoke action and a create button. There is no filter form: the only criterion is the header sort, because `ListApiKeysParams` takes only `page`/`pageSize` and `sort`. Revoked rows stay visible, and the status chip shows the server's `status` rather than a value derived in the page.

## Key elements
- **Named script block**: `export default { name: 'ApiKeysListPage' }` gives the SFC a stable name for devtools and `<KeepAlive>`, since `<script setup>` can't declare one.
- **Store bindings**: `useApiKeysStore()` supplies `watchApiKeysSearch` and `revokeCredential`. Reactive state (`filters`, `pageItemList`, `pageCurrent`, `pageSize`, `pageTotal`, `loading`) is read through `storeToRefs`. `filters` holds only the sort.
- **`useListUrlState`** (`syncUrl`): keeps `sort`, page and page size in the URL. It is set up before the search so the first read uses the URL values.
- **`tableHeaders`**: a computed list of localized `CoreDataTableHeader<ApiKey>` columns. They are name, public prefix, permissions, status, last used, created, expires, revoked and actions. `status` and `actions` are marked `synthetic`.
- **`search` / `searchError`**: from `watchApiKeysSearch`. Failures are shown as toasts via `notifyErrorMessages(addMessage, …)`. `searchError` switches the table's empty text between "load failed" and "no data".
- **`handleSearch`** (`useListSearch`): applies a new sort from the first page, then calls `syncUrl`.
- **`sortableKeys`**: `sortFieldsOf(ApiKeySortItem)`. Only these columns are server-sortable and the other headers are inert.
- **`sortBy`** (`useServerSort`): the header sort state, kept in `filters.sort` and bound to `DataTable` with `v-model:sort-by`.
- **`statusColor`**: maps `active`, `expired`, `revoked` and `suspended` to theme colors. It only affects styling.
- **`rowActionError` / `runConfirmed`**: `useBlockingError` and `useRowActions` implement confirm, write, toast. A failed revoke is shown in an `InlineErrorAlert` above the table, not as a toast.
- **`handleRevoke(apiKey)`**: asks for confirmation, then calls `revokeCredential(apiKey.id)` and shows a success toast. If the `AuditLog` route exists and the session passes `canAccess` (`read:AuditLog`), the dialog also offers a link to the key's audit trail. The link filters by `audit-credential` = `sk_${publicPrefix}`.
- **`rowActionSize`**: `useTouchFriendlySize()` gives a larger button on small screens.
- **Template**:
  - Toolbar: `PageSizeSelect` and a create button to `ApiKeyCreate`, shown only if `session.can('create', 'ApiKey')`.
  - Table: custom cell slots for each column. Revoked rows get muted name and prefix, and untinted permission chips. Empty dates render `EMPTY_VALUE`.
  - Per-row revoke button: shown only when `item.actions.revoke` is set and disabled while loading.
  - Below the table: `ListPagination` (the visible part of the file ends at its `v-model="pageCurrent"` binding).

## Relationships
- `src/modules/api-keys/store.ts`: the source of all list state, the search watcher and the revoke action.
- `src/modules/api-keys/enums.ts`: `ApiKeySortItem` defines which columns can be sorted server-side.
- `src/modules/api-keys/tests/api-keys-list-loading.spec.ts`, `src/modules/api-keys/tests/api-keys-list-revoke.spec.ts` and `src/modules/api-keys/tests/api-keys-list-url.spec.ts`: tests for this view's loading, revoke and URL-sync behavior. They likely rely on the `data-test` hooks (`row-revoke`, `api-key-status`, `api-key-last-used`, `api-keys-list-row-action-error`).

## Notes
- Row action visibility follows the server-provided `item.actions.revoke`. Only the create button, which has no row, uses `session.can`.
- Revoke failures and search failures are reported differently on purpose. Revoke failures block in place, while search failures toast (see `docs/understand/request-flow.md`).
- Status labels come from the i18n keys `api-keys-list-page.status-<status>`.
