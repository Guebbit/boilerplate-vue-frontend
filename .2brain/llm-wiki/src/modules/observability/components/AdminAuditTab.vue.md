---
source: src/modules/observability/components/AdminAuditTab.vue
source_sha256: 2a2be46743707fd1f97fcae99a35cd00552ac32f945a40d95606331b0ea25f6f
context_sha256: 7c0b29d2d3ede5ba726d6bfd7365d28851d73f9673f261428b87dcb2050bccee
generated_at: 2026-12-14T11:02:35.881315+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/components/AdminAuditTab.vue

## Purpose
A self-fetching audit-log tab: a filter form, a data table and a pager over one audit trail. The `endpoint` prop picks which of two contract-backed reads `useAuditTrail` drives, so the same component serves the platform dashboard's audit tab, a single record's history and the site-wide audit page.

## Key elements
- **Props**: `endpoint: AuditEndpoint` (which trail to read) and optional `target` (the starting value of the target filter, tenant trail only; the visitor can edit or clear it).
- **`useAuditTrail(props.endpoint)`**: supplies `entries`, `total`, `pages`, `loading`, `error` and `fetchPage`. `endpoint` is read once, so a tab reads one trail for its whole life.
- **`filters`** (`AuditCriteria`, which is `AdminAuditFilters` without page and page size), plus separate `page` and `pageSize` refs. The default page size is 50, and the selectable sizes are 20, 50 and 100 to match the contract's maximum of 100.
- **`useListUrlState`**: mirrors the criteria, page and page size into the URL under the `audit` prefix, so a filtered trail can be shared as a link. It handles the params `actor`, `action`, `outcome`, `since`, `until`, `target`, `credential` and `flag`.
- **`isTenant`**: gates the filters and columns that the platform trail's contract doesn't declare (`target`, `credential`, `flag`). The credential column is added only on the tenant trail.
- **`toKeyName`**: trims the value and cuts a pasted whole key (`sk_` + 8 characters + `_` + secret) down to its public name (the first 11 characters). This keeps the secret out of the URL, history and request logs. It is applied to the initial value and again on search.
- **`outcomeOptions` / `outcomeChoice` and `flagOptions` / `flagChoice`**: select options and models built with `useAnyFilterChoice`. The "all" row's value is `null`, because Vuetify treats an `undefined` item value as "use the title".
- **`auditFlags`**: from `declaredAuditFlags()`, the flags that enabled modules raise on audit entries. `flagsOf(item)` returns the flags whose `metadata.<flag>` is `true`. With no declared flags there is no flag filter and no badge.
- **`tableHeaders`**: the localized columns: timestamp, actor, credential (tenant only), role, action, target, outcome, IP, request id and trace id.
- **`handleSearch`**: resets to page 1, normalizes the credential, syncs the URL, then loads.
- **`handlePageChange`**: sets the page and reloads.
- **`handleReset`**: clears the filters, restores the default page size and searches.
- **`load`**: calls `fetchPage` with the filters, page and page size.
- **`targetLink`**: uses `auditTargetLocation` and `routerLinkI18n` to build a link to the target record's page. It returns `undefined` when the target has no page, and the target then renders as plain text.
- **`truncateId`**: shortens request and trace ids to 8 characters plus `...`, or shows `EMPTY_VALUE` when absent.
- The initial `load()` runs at setup, fetching the first unfiltered page (or the page named by the URL state).
- **Template**: a `v-card` containing a search form (`data-test` hooks such as `filter-actor`, `filter-action` and `filter-outcome`), followed by the table and pager. Only the beginning of the template is documented here.

## Relationships
- **`src/modules/observability/composables/use-audit-trail.ts`**: provides `useAuditTrail` and the `AuditEndpoint` type, which handle fetching and pagination.
- **`src/modules/observability/audit-target.ts`**: `auditTargetLocation` resolves a row's target to a router location, and `shortTargetId` is imported for display.
- **`src/modules/observability/enums.ts`**: `ListAuditEntriesOutcome` supplies the outcome options and the allowed URL values.
- **`src/modules/observability/types.ts`**: `AdminAuditFilters` is the filter shape.
- **`src/modules/observability/components/AuditMetadataDetail.vue`**: imported to show an entry's metadata.
- **`src/modules/observability/index.ts`**: the module entry point in the same folder.
- **Tests**: `src/modules/observability/tests/admin-audit-tab.spec.ts` and `src/modules/observability/tests/audit-log-view.spec.ts`.
- **Hosts**: the file's own doc comment says the same component covers the platform dashboard's audit tab, a record's own history and the site-wide audit page; `src/modules/observability/views/Admin.vue` and `src/modules/observability/views/AuditLog.vue` are neighbors in the module's views.

## Notes
- The `target` prop only seeds the form. If the URL state supplies no `target`, the prop is applied after URL restoration, and the visitor can still change it.
- The page number is not remembered across filter changes. The trail is append-only and paged from the newest end, so a stale page would point at different rows.
- `credential` is a filter only on the tenant trail. The platform feed doesn't filter by it.
- ESLint reactivity-loss rules are disabled in several places because those values are deliberately read once to seed state.
