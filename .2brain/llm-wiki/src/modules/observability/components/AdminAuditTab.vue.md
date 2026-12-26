---
source: src/modules/observability/components/AdminAuditTab.vue
source_sha256: c07fb3d0b13ed35e6cbfdba64e977674c23bdb4bbcf9473662d52522a1cd2ab7
context_sha256: 7c0b29d2d3ede5ba726d6bfd7365d28851d73f9673f261428b87dcb2050bccee
generated_at: 2026-12-24T23:41:51.460788+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/components/AdminAuditTab.vue

## Purpose
A self-fetching audit-log tab: a filter form, a data table and a pager over one audit trail. The `endpoint` prop picks which of two contract-backed reads `useAuditTrail` drives. One component therefore serves the platform dashboard's audit tab, a record's own history and the site-wide audit page, so the fetch and pagination wiring isn't repeated.

## Key elements
- **Props**: `endpoint: AuditEndpoint` selects the trail. `target?` is the starting value of the target filter. It only applies on the tenant trail, and the visitor can edit or clear it.
- **`isTenant`**: true when `endpoint === 'tenant'`. It gates the filters the platform trail's contract doesn't declare (`target`, `credential`, `flag`) and the credential column.
- **`useAuditTrail(props.endpoint)`**: supplies `entries`, `total`, `pages`, `loading`, `error` and `fetchPage`. The endpoint is read once, and the component relies on a tab reading one trail for its whole life.
- **`filters`, `page`, `pageSize`**: form criteria (`AdminAuditFilters` minus paging), the 1-based page, and the page size. The default page size is 50, and the options are 20, 50 and 100, which stay within the contract's maximum of 100.
- **`useListUrlState`**: syncs criteria, page and page size to the URL under the `audit` prefix, so a filtered trail can be shared as a link. It validates `outcome` against `ListAuditEntriesOutcome` and `flag` against the declared flags.
- **`toKeyName`**: trims input. If the value is a whole credential (`sk_` or `pat_`, 8 characters, `_`, then the secret), it cuts the value down to the public name (the prefix plus the 8 characters). This keeps the secret out of the address bar, browser history and request logs. It runs on initial state and on every search.
- **`outcomeOptions` / `outcomeChoice`, `flagOptions` / `flagChoice`**: select options and `useAnyFilterChoice` models. The "all" row uses `null`, because Vuetify treats an `undefined` item value as "use the title". `auditFlags` comes from `declaredAuditFlags()`.
- **`flagsOf(item)`**: returns the declared flags whose `metadata.<flag>` is `true`.
- **`tableHeaders`**: localized columns for timestamp, actor, credential (tenant only), role, action, target, outcome, IP, request ID and trace ID.
- **`handleSearch`**: resets to page 1, normalizes the credential, syncs the URL and loads.
- **`handlePageChange`**: sets the page and loads.
- **`handleReset`**: clears the filters, restores the default page size and searches.
- **`targetLink(item)`**: uses `auditTargetLocation` and `routerLinkI18n` to link a row's target to its page, or returns `undefined` for plain text.
- **`truncateId`**: shortens request and trace IDs to 8 characters plus an ellipsis, or `EMPTY_VALUE` when absent.
- An initial `void load()` fetches the unfiltered first page on setup.
- **Template**: a `v-card` with a `novalidate` form of filter fields (actor, action, outcome and more). The rest of the template is outside the visible content, so this page doesn't describe it.

## Relationships
- **`src/modules/observability/composables/use-audit-trail.ts`** provides the data fetching and the `AuditEndpoint` type.
- **`src/modules/observability/audit-target.ts`** provides `auditTargetLocation` and `shortTargetId` for resolving and shortening a row's target.
- **`src/modules/observability/components/AuditMetadataDetail.vue`** is imported as a child component for row metadata.
- **`src/modules/observability/enums.ts`** provides `ListAuditEntriesOutcome`, used for the outcome options and URL validation.
- **`src/modules/observability/types.ts`** provides `AdminAuditFilters`.
- **`src/modules/observability/views/Admin.vue`** and **`src/modules/observability/views/AuditLog.vue`** are graph neighbors of this tab, consistent with its use on the platform dashboard and the site-wide audit page. The tab itself doesn't import them.
- **`src/modules/observability/tests/admin-audit-tab.spec.ts`** and **`src/modules/observability/tests/audit-log-view.spec.ts`** are the related test specs.
- **`src/modules/observability/index.ts`** is the module entry point.
- Shared UI and kernel pieces: `DataTable`, `ListPagination`, `PageSizeSelect`, `CopyButton`, `ListSearchActions`, `declaredAuditFlags`, `useListUrlState`, `useAnyFilterChoice` and the formatters.

## Notes
- The `target` prop only seeds the form. The visitor owns the value afterwards, and it isn't a fixed scope. The related ESLint reactivity-loss rules are disabled on purpose.
- A `target` in the URL takes precedence. The prop is used only if the URL gave none.
- Page numbers are not kept across a filter change. The trail is append-only and paged from the newest end, so an old page number would point at different rows.
- `endpoint` is not reactive. Changing it after mount won't switch trails.
