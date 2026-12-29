---
source: src/modules/personal-tokens/views/PersonalTokensList.vue
source_sha256: 74dedf0934f90b0ecb9749f0a053afaa75fa0a05eaf5036c5139ed878e59deb9
context_sha256: ca4f4c8920a320d088e4322d16d4f39e3e00f33cde48a5ba0f04039879cd1c03
generated_at: 2026-12-29T06:09:44.148208+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/views/PersonalTokensList.vue

## Purpose
Page component listing the viewer's own personal tokens. It has no filter form: the only list criterion is the table header's sort, because `ListPersonalTokensParams` accepts just `page`/`pageSize` and `sort`. Revoked tokens stay in the list, and the status chip shows the server's `status` without deriving it here.

## Key elements
- **Named script block**: a plain `<script>` exports `name: 'PersonalTokensListPage'`. It gives the SFC a stable name for devtools and `<KeepAlive>`, which `<script setup>` can't declare.
- **`usePersonalTokensStore()`**: provides `watchPersonalTokensSearch` and `revokeToken`. It also provides the refs `filters`, `pageItemList`, `isPlaceholder`, `pageCurrent`, `pageSize`, `pageTotal`, `totalItems` and `loading`.
- **`useListUrlState`**: syncs `filters`, page and page size to the URL, with `sort` as a string param. It returns `sync`, which is used as `onApplied`.
- **`watchPersonalTokensSearch`**: returns `search` and `error` (`searchError`). Errors go to `notifyErrorMessages` as toasts.
- **`useListSearch`**: `handleSearch` applies a new sort starting from the first page and updates the URL afterwards.
- **`useServerSort`**: exposes `sortBy`, stored in `filters.sort`, so it travels in the URL and the request.
- **`useBlockingError`** and **`useRowActions`**: `rowActionError` holds the revoke's blocked state, shown in an `InlineErrorAlert`. `runConfirmed` runs confirm, write, then toast.
- **`handleRevoke(token)`**: confirms with the token name, calls `revokeToken(token.id)`, then shows a success message. The i18n keys are under `personal-tokens-list-page.*`.
- **Template**: an intro paragraph, a `PageSizeSelect` bound to `pageSize`, and a "create" button. Below these are the inline error alert, `PersonalTokensTable` and `ListPagination`.

## Relationships
- **`../components/PersonalTokensTable.vue`**: the table receives `v-model:sort-by`, `items`, `total`, `loading`, `failed` and `empty-text`. It emits `revoke`, which the page handles with `handleRevoke`.
- **`../stores/own.ts`**: the store holds the list state and the search and revoke actions. The page reads state with `storeToRefs` and binds it to the URL, pagination and table.
- **`../tests/list-view.spec.ts`**: the spec for this view.
- **Shared pieces**: the session store, the router link helper `routerLinkI18n`, the notifications store from `@guebbit/vue-toolkit`, and the UI molecules `InlineErrorAlert`, `ListPagination` and `PageSizeSelect`.

## Notes
- The create button shows only when `session.can('create', 'PersonalToken')` is true. It has no row, so there are no row `actions` to follow. It links to the route `PersonalTokenCreate`.
- If the search failed and the data is still a placeholder (`searchError && isPlaceholder`), the table gets an empty `items` array. If the search failed, `total` is `undefined`, and `failed` is set.
- The revoke error is held in `useBlockingError` rather than shown in the confirm dialog, because that dialog is already closed when the answer arrives.
- `syncUrl` is set up before the first search runs, so the first read uses the URL values.
