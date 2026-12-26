---
source: src/modules/api-keys/views/ApiKeysList.vue
source_sha256: d44eec4dc656d200e59a55823358de0d9c27085dd406b31204aca058aaf2d7d7
context_sha256: 157b3fa219aa2e718850555181918e75def0b7f8f576b6834be8f2ad964d9f1e
generated_at: 2026-12-24T23:39:43.867246+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/views/ApiKeysList.vue

## Purpose
The page that lists machine-to-machine API credentials. It is a sort-only list with no filter form. It has a page-size selector, a `DataTable`, pagination, a per-row revoke action, and a create button. Revoked keys stay in the list and are shown muted. The status chip shows the server's `status` as returned and is not derived on the client.

## Key elements
- **Named script block**: declares `name: 'ApiKeysListPage'` for devtools and `<KeepAlive>`. `<script setup>` can't set a name itself.
- **`useApiKeysStore()`**: supplies `watchApiKeysSearch` and `revokeCredential`. Reactive state (`filters`, `pageItemList`, `pageCurrent`, `pageSize`, `pageTotal`, `loading`) comes through `storeToRefs`.
- **`useListUrlState`** (`syncUrl`): keeps `sort`, page and page size in the URL. It runs before the search so the first read uses the link's values.
- **`tableHeaders`**: computed, localized `CoreDataTableHeader<ApiKey>[]`. Columns are name, owner, publicPrefix, permissions, status, lastUsedAt, createdAt, expiresAt, revokedAt and actions. `owner`, `status` and `actions` are marked `synthetic`.
- **`search` / `searchError`**: from `watchApiKeysSearch`. A failed request produces a toast through `notifyErrorMessages`. `searchError` switches the table's empty text to "load failed".
- **`handleSearch`** (`useListSearch`): applies a new sort from the first page, then calls `syncUrl`.
- **`sortableKeys` / `sortBy`**: `sortFieldsOf(ApiKeySortItem)` limits server sorting to the API's sortable columns. `useServerSort` stores the sort in `filters.sort`.
- **`statusColor`**: maps `active`, `expired`, `revoked` and `suspended` to theme colors. Its type is `Record<ApiKey['status'], ThemeColor>`.
- **`rowActionError` and `runConfirmed`**: `useBlockingError` and `useRowActions` implement the confirm, write and toast pipeline. Failures show in an `InlineErrorAlert` above the table, not as a toast.
- **`handleRevoke(apiKey)`**: asks for confirmation, then calls `revokeCredential(apiKey.id)` and toasts on success. If the user may read the audit log, the dialog also carries a link to the audit trail for that key.
- **Template**: custom cell slots for each column. The owner cell shows `owner.username` or an "erased" text. Date cells use `formatDate` or `formatDateTime`, and `EMPTY_VALUE` fills missing values. Permissions render as chips. The create button is `v-if="session.can('create', 'ApiKey')"` and links to the `ApiKeyCreate` route.

## Relationships
- **`../store`**: the source of the list state, the search watcher and the revoke action.
- **`../enums`**: `ApiKeySortItem` defines which columns can be sorted on the server.
- **Shared UI and infrastructure**: `DataTable`, `PageSizeSelect`, `ListPagination`, `InlineErrorAlert`, the `use-list-*`, `use-server-sort`, `use-row-actions` and `use-touch-friendly-size` composables, and the session store, formatters, error and sort utilities.
- **Routing**: `linkIfRouted`, `canAccess` and `routerLinkI18n` build the optional `AuditLog` link and the `ApiKeyCreate` link.
- **Tests** in `../tests/`: `api-keys-list-loading.spec.ts`, `api-keys-list-owner.spec.ts`, `api-keys-list-revoke.spec.ts` and `api-keys-list-url.spec.ts` cover loading, owner display, revoke and URL state. They probably rely on the `data-test` hooks (`api-key-owner`, `api-key-status`, `api-key-last-used`, `api-keys-list-row-action-error`).

## Notes
- The audit link is shown only when the build registers an `AuditLog` route and the session passes `canAccess` (`read:AuditLog`). Its filter value is `sk_` + `publicPrefix`.
- The revoke action is gated by each row's own `actions.revoke`. The create button is the exception: it has no row, so it checks the session directly.
- Search failures toast because they are ambient, while revoke failures block in place. The comments point to `docs/understand/request-flow.md` for the rationale.
- `ListPagination` and `pageTotal` are imported and destructured here. The pagination markup falls beyond the visible part of the file.
