---
source: src/modules/personal-tokens/views/PersonalTokensAll.vue
source_sha256: 2ec5367835676f4c9f1a8fdbb898421b432e355f33fb35c316c0ef3bb6b952ef
context_sha256: c68cee68e94dfb2a586bf171af449e6b2fb9ccad6d75ce0aca0610764e1f10a7
generated_at: 2026-12-29T06:09:34.906336+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/views/PersonalTokensAll.vue

## Purpose
Staff-facing page listing everyone's personal tokens. It filters by a token's public name or by its owner, supports server-side sorting and pagination, and lets staff revoke a token from its row after a confirmation. Filters, page and page size are kept in the URL.

## Key elements
- **`name: 'PersonalTokensAllPage'`**: a plain `<script>` block that gives the SFC a stable name for devtools and `<KeepAlive>`. It sits beside `<script setup>`, which cannot declare a name.
- **`useAllPersonalTokensStore`**: supplies `filters`, `pageItemList`, `isPlaceholder`, `pageCurrent`, `pageSize`, `pageTotal`, `totalItems` and `loading` through `storeToRefs`. It also supplies the `watchAllPersonalTokensSearch` and `revokeToken` actions.
- **`useListUrlState`**: syncs `credential`, `owner` and `sort` (all strings), plus page and page size, to the URL. `syncUrl` is its `sync`.
- **Opened-credential cleanup**: on setup, `toKeyName` trims `filters.credential` to the token's public name. If the value changed, the page writes it back and calls `syncUrl()`.
- **`watchAllPersonalTokensSearch`**: returns `search` and `error`. Errors are sent to toasts through `notifyErrorMessages`.
- **`useListSearch`**: provides `handleSearch` and `handleReset`. Both restart from page 1 and sync the URL.
- **`useServerSort`**: provides `sortBy`, stored in `filters.sort` and applied through `handleSearch`.
- **`setCredential`**: handles text-box input through `writeKeyName`, so a full token is cut to its public name as it is typed.
- **`showOwner` / `removeOwner`**: set or clear `filters.owner` and search again. `showOwner` also drops the `credential` filter.
- **`ownerName`**: a computed that takes the filtered owner's username from the loaded rows, falling back to the id.
- **`useBlockingError` + `useRowActions`**: `runConfirmed` runs the confirm, action and toast pipeline. Failures go to `rowActionError`, which is shown in an `InlineErrorAlert`.
- **`revokeQuestion`**: picks one of three messages:
  - the viewer's own token uses the `personal-tokens-list-page.confirm-revoke` message;
  - another owner's token uses `personal-tokens-all-page.confirm-revoke`;
  - a token with no known owner uses `personal-tokens-all-page.confirm-revoke-unknown-owner`.
- **`handleRevoke`**: confirms, then calls `revokeToken(token.id)` and shows the `personal-tokens-list-page.success-revoke` toast. It adds an audit-trail link in the dialog only when the route is available and `canAccess` allows it.

## Relationships
- **`../components/PersonalTokensTable.vue`**: renders the rows. It receives items, total, loading and failed state, empty text and `v-model:sort-by`, with `show-owner` set. It emits `revoke` (handled by `handleRevoke`) and `owner` (handled by `showOwner`).
- **`../stores/all.ts`**: provides the state and actions listed above.
- **`../tests/all-view.spec.ts`**: the spec for this view. Its contents are not shown here.
- **Shared UI and infrastructure**: `PageSizeSelect`, `ListSearchActions` and `ListPagination` build the filter form and pager. `useSessionStore` supplies the viewer. The router is used for the audit link (`linkIfRouted`, `canAccess`, `routerLinkI18n`).

## Notes
- The page keeps only the token's public name in the filter box. Full secrets are not meant to reach the URL. The router already trims a whole token from an incoming link. This page handles the case where only part of the secret is left.
- The audit link targets the route named `AuditLog` with the query `audit-credential=pat_<publicPrefix>`. It is offered only if that route exists in the build and `read:AuditLog` allows the visitor.
- The table gets an empty item list when the search failed and the current rows are only placeholders. Its `total` is `undefined` after an error.
- Revoke errors use their own `useBlockingError` state, because the confirm dialog has closed by the time the answer arrives.
