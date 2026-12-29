---
source: src/modules/api-keys/views/ApiKeysList.vue
source_sha256: 6d1e49ef19ebd34ceb17ec6b8ecca0054f50973103b068b18b4300da6fbab2c7
context_sha256: 79805b6caa064eab218fe134f124eef16c454a8911e2d5373e74221d1ead4130
generated_at: 2026-12-29T06:02:54.765007+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/views/ApiKeysList.vue

## Purpose
The list page for machine-to-machine API credentials. It shows a sortable, paginated `DataTable` of keys with a per-row revoke action and a create button. It has no filter form. `ListApiKeysParams` takes only `page`/`pageSize` and `sort`, so the header sort is the only criterion. Revoked rows stay in the list, and the status chip shows the server's `status` without deriving it locally.

## Key elements
- **`<script>` block**: sets the component `name` to `ApiKeysListPage`, because `<script setup>` can't declare one.
- **`tableHeaders`**: a computed list of localized columns (name, owner, public prefix, permissions, status, last used, created, expires, revoked, actions). The `owner`, `status` and `actions` columns are marked `synthetic`.
- **`useListUrlState`** (`syncUrl`): keeps `sort`, page and page size in the URL, so a reload or shared link restores the view.
- **`watchApiKeysSearch`**: returns `search` and `searchError`. Failures raise toasts through `notifyErrorMessages`, and `searchError` drives the table's empty text.
- **`useListSearch`** (`handleSearch`): applies a new sort from page 1 and then syncs the URL.
- **`sortableKeys` / `useServerSort`**: `sortableKeys = sortFieldsOf(ApiKeySortItem)` limits sorting to the columns the API supports. `sortBy` is bound to `filters.sort`.
- **`statusColor`**: maps `active`, `expired`, `revoked` and `suspended` to theme colours. It only styles the chip.
- **`useBlockingError` / `useRowActions`**: `rowActionError` is shown in an `InlineErrorAlert` above the table, and `runConfirmed` runs the confirm → write → toast flow.
- **`handleRevoke(apiKey)`**: confirms, then calls `revokeCredential(apiKey.id)`, with a success toast. If the `AuditLog` route exists and `canAccess` allows the viewer, the dialog also links to the audit trail, filtered with `audit-credential = sk_<publicPrefix>`.
- **Template slots**:
  - Revoked rows are dimmed with `opacity-muted`.
  - The owner cell shows `owner.username`, or an "owner erased" text when `owner` is null.
  - Permissions render as chips.
  - The status chip carries `data-test="api-key-status"` and `data-status`.
  - The last-used cell carries `data-test="api-key-last-used"` and `data-used`, and shows `EMPTY_VALUE` when there is no value.
  - Dates use `formatDate`, and `expiresAt` uses `formatDateTime`.
- **Toolbar**: a `PageSizeSelect` bound to `pageSize`, and a create button linking to `ApiKeyCreate`, shown only when `session.can('create', 'ApiKey')`.

## Relationships
- **`../store.ts`** (`useApiKeysStore`): supplies the state (`filters`, `pageItemList`, `isPlaceholder`, `pageCurrent`, `pageSize`, `totalItems`, `loading`) and the actions `watchApiKeysSearch` and `revokeCredential`.
- **`../enums.ts`** (`ApiKeySortItem`): defines the sortable columns used by `sortFieldsOf`.
- **Tests** in `../tests/`, each covering one behaviour of this view:
  - `api-keys-list-after-mint.spec.ts`
  - `api-keys-list-loading.spec.ts`
  - `api-keys-list-owner.spec.ts`
  - `api-keys-list-revoke.spec.ts`
  - `api-keys-list-url.spec.ts`
- **Shared UI and infrastructure**: `DataTable`, `ListPagination`, `PageSizeSelect`, `InlineErrorAlert`, the list composables, `useSessionStore`, and the router helpers `linkIfRouted` and `canAccess`.

## Notes
- The create button follows `session.can('create', 'ApiKey')`, because it has no row to read `actions` from. Revoke follows each row's own `actions.revoke`.
- If the search failed and the table only holds placeholder data, it shows an empty list and the `generic.load-failed` text. The total is also hidden when the search failed.
- A failed revoke appears in the in-page alert, not as a toast. Search failures still use toasts.
- `useListUrlState` is set up before the search so the first request already uses the URL's values.
- The stored key name is `sk_` followed by the list's `publicPrefix`, which is how the audit link identifies a key.
