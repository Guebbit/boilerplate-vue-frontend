---
source: src/modules/observability/components/AdminAuditTab.vue
source_sha256: e853770c09353d3c021b4ca1dd2525ae8cefb650f45df6a6b0294a8755aa0ef2
context_sha256: b6c43d3eace59a7a16ccd6b1be4c2477012070036ecf4bf2622200e69ce147ae
generated_at: 2026-12-29T06:07:15.718200+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/components/AdminAuditTab.vue

## Purpose
A self-fetching audit-log tab for the observability module. It renders a filter form, a data table and a pager over one audit trail. The `endpoint` prop picks which of the two contract-backed reads `useAuditTrail` drives. One component therefore serves the platform dashboard's audit tab, a record's own history and the site-wide audit page, with no duplicated fetch or pagination wiring.

## Key elements
- **Props**: `endpoint: AuditEndpoint` selects the trail. Optional `target` seeds the target filter, on the tenant trail only. It is a starting value, not a fixed scope, and the visitor can edit or clear it.
- **`isTenant`**: true when `endpoint === 'tenant'`. The `target`, `credential` and `flag` filters, and the credential column, are tenant-only.
- **`useAuditTrail(props.endpoint)`**: supplies `entries`, `total`, `pages`, `loading`, `error` and `fetchPage`. The endpoint is read once for the component's lifetime.
- **`filters`, `page`, `pageSize`**: form criteria (`AdminAuditFilters` without page and pageSize), 1-based page, and rows per page (default 50). Page size options are 20, 50 and 100, matching the contract's maximum of 100.
- **`useListUrlState`**: mirrors the filters, page and page size into the URL under the `audit-` prefix, so a filtered trail can be shared as a link. It exposes `sync` as `syncUrl`.
- **`auditFlags`**: from `declaredAuditFlags()`, the flags enabled modules raise on entries. It drives the flag select and the `flagsOf(item)` helper, which returns the flags whose `metadata.<flag>` is `true`. If no flags are declared, there is no flag filter or badge.
- **`outcomeOptions` / `flagOptions`** with **`outcomeChoice` / `flagChoice`** (`useAnyFilterChoice`): select options with an "all" row whose value is `null`. `null` is used because Vuetify treats an `undefined` value as "use the title".
- **`setCredential`**: writes the credential filter through `writeKeyName`, trimming it before it reaches the filters.
- **`tableHeaders`**: computed localized columns: timestamp, actor, credential (tenant only), role, action, target, outcome, IP, request id and trace id.
- **`handleSearch`**: resets to page 1, syncs the URL and loads.
- **`handlePageChange`**: sets the page and loads.
- **`handleReset`**: clears the filters, restores the default page size and searches.
- **`load`**: calls `fetchPage` with the current filters, page and page size.
- **`targetLink(item)`**: uses `auditTargetLocation` and `routerLinkI18n` to link a row's target to its page. It returns `undefined` when there is none, and the target then shows as plain text.
- **`truncateId`**: shortens request and trace ids to 8 characters plus an ellipsis, or `EMPTY_VALUE` when absent.
- **Template**: a `v-card` with a search form (`data-test="filter-*"` fields, actor, action and outcome visible in the excerpt), followed by the table. The excerpt ends partway through the form.

## Relationships
- `../composables/use-audit-trail.ts` provides `useAuditTrail` and the `AuditEndpoint` type, which drive the fetching.
- `../audit-target.ts` provides `auditTargetLocation` and `shortTargetId` for linking and displaying targets.
- `./AuditMetadataDetail.vue` is imported to show entry metadata.
- `../enums.ts` provides `ListAuditEntriesOutcome`, used for the outcome options and URL param validation.
- `../types.ts` provides `AdminAuditFilters`.
- `views/Admin.vue` and `views/AuditLog.vue` are the consumers (the dashboard tab and the site-wide page).
- `index.ts` is the module entry in the neighbor list.
- Tests: `tests/admin-audit-tab.spec.ts`, `tests/admin-audit-tab-credential.spec.ts` and `tests/audit-log-view.spec.ts`.
- Shared UI pieces: `DataTable`, `ListPagination`, `PageSizeSelect`, `CopyButton` and `ListSearchActions`.
- Shared helpers: `formatDateTime`, `EMPTY_VALUE`, `toKeyName`, `writeKeyName` and `declaredAuditFlags` from `@/kernel/audit-flags.ts`.

## Notes
- On setup, a credential filter arriving from the URL is normalized with `toKeyName`. If it changes, the filter is rewritten and the URL re-synced. This cuts a key whose end was lost when the link was copied.
- If the URL carries no `target` but the endpoint is tenant and the `target` prop is set, the prop value seeds the filter.
- Changing filters always resets to page 1. The trail is append-only and paged from the newest end, so an old page number would point at different rows.
- The initial `void load()` runs at setup, unfiltered unless the URL or `target` prop seeded filters.
- Several `eslint-disable` comments mark deliberate one-time reads of props and refs (`endpoint`, `target`, the initial credential).
