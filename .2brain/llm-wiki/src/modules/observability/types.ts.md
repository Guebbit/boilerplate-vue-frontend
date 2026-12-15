---
source: src/modules/observability/types.ts
source_sha256: 5f7310c7a15915b837eab1d9b5a561a5f612d18accf2e862784d01e4c0069a79
context_sha256: 8377281f2699e774c03fdbca0a75605757c1751443112c84858f7f8ae546a2a2
generated_at: 2026-12-14T11:07:50.568771+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/types.ts

## Purpose
View-layer types for the observability domain. It defines the shapes that the admin dashboard and the realtime playground assemble themselves, because no single endpoint returns them. These include the KPI card, the audit filter form state, the SSE feed entry, and the SSE connection lifecycle. Contract types (`ObservabilityHealth`, `AuditEntryItem`, etc.) come from `@types`, which re-exports the generated `@api` client types. Only UI and composition-specific types belong in this file.

## Key elements
- `AuditFlagParameter` – the type of the audit read's `flag` parameter. It resolves to the contract's `AuditFlag` union where a module adds a flag, and to `never` where none does (the parameter is then absent from the contract). It is derived by conditional inference on `ListAuditEntriesParams`.
- `AdminTabKey` – `'overview' | 'audit'`, identifying the Admin dashboard tabs.
- `AdminKpiCard` – a KPI card for the overview:
  - `title`
  - `value` (`string | number`, already formatted for display)
  - optional `hint`
  - optional `status` (`'ok' | 'warn' | 'error' | 'loading' | 'unknown'`), which drives the icon/colour. If omitted, no status badge is shown.
- `AdminAuditFilters` – the audit filter form state:
  - `actor`, `action`
  - `outcome` (`ListAuditEntriesOutcome`)
  - `since`/`until` ISO timestamp bounds
  - `page` (1-based) and `pageSize`
  - tenant-trail-only fields: `target`, `credential` (the API key's public name, `sk_` + 8), and `flag` (typed as `AuditFlagParameter`)
- `RealtimeMetricsEntry` – one SSE event rendered as a feed entry:
  - `id` (render key)
  - `kind` (`'snapshot' | 'update' | 'heartbeat'`, the three named metrics events)
  - `timestamp` (ISO, time received)
  - `payload` (`ObservabilityMetricsPayload`)
- `RealtimeConnectionStatus` – `'idle' | 'connecting' | 'open' | 'closed' | 'error'`.

## Relationships
- It imports only types from `@types` (`ListAuditEntriesOutcome`, `ListAuditEntriesParams`, `ObservabilityMetricsPayload`). It has no runtime code.
- Its neighbors are the observability module's views, components, composable, store and index, which are the files that consume these types:
  - `src/modules/observability/views/Admin.vue`
  - `src/modules/observability/components/AdminOverviewTab.vue`
  - `src/modules/observability/components/AdminAuditTab.vue`
  - `src/modules/observability/composables/use-audit-trail.ts`
  - `src/modules/observability/views/RealtimePlayground.vue`
  - `src/modules/observability/store.ts`
  - `src/modules/observability/index.ts`
- The file itself does not show which neighbor uses which type.

## Notes
- The `target`, `credential` and `flag` fields in `AdminAuditFilters` apply to the tenant trail only.
- Because `AuditFlagParameter` can be `never`, `AdminAuditFilters.flag` can effectively be unusable in a module where the contract defines no flag parameter.
