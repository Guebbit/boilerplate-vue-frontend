---
source: src/modules/observability/types.ts
source_sha256: 3a2d2f2efedbc943931edba7295d607e52b837429084af1d2a53cd3543635351
context_sha256: 8377281f2699e774c03fdbca0a75605757c1751443112c84858f7f8ae546a2a2
generated_at: 2026-12-24T23:42:43.035917+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/types.ts

## Purpose
View-layer types for the observability module. It holds the shapes the admin dashboard and realtime playground assemble on the client, which no single endpoint returns. It also holds the feed entry and connection lifecycle types for the SSE metrics stream. Contract types (`ObservabilityHealth`, `AuditEntryItem`, etc.) are not defined here. They come from `@types`, which re-exports the generated `@api` client types. Only UI and composition-specific types belong in this file.

## Key elements
- `AuditFlagParameter`: the type of the audit list call's `flag` parameter. It resolves to the contract's flag union if `ListAuditEntriesParams` has an optional `flag`, and to `never` if it doesn't.
- `AdminTabKey`: `'overview' | 'audit'`, which identifies the Admin dashboard tabs.
- `AdminKpiCard`: one KPI card in the overview, with `title`, a display-ready `value` (string or number), an optional `hint`, and an optional `status` (`'ok' | 'warn' | 'error' | 'loading' | 'unknown'`). If `status` is omitted, no status badge is shown.
- `AdminAuditFilters`: the audit filter form state. All fields are optional:
  - `actor`, `action`, `outcome` (`ListAuditEntriesOutcome`)
  - `since` and `until` (ISO timestamps)
  - `target`, `credential` and `flag` (tenant trail only)
  - `page` (1-based) and `pageSize`
- `RealtimeMetricsEntry`: one SSE event as a feed entry. It has `id` (the render key), `kind` (`'snapshot' | 'update' | 'heartbeat'`), `timestamp` (ISO, time received) and `payload` (`ObservabilityMetricsPayload`).
- `RealtimeConnectionStatus`: `'idle' | 'connecting' | 'open' | 'closed' | 'error'`.

## Relationships
The file imports only types from `@types`: `ListAuditEntriesOutcome`, `ListAuditEntriesParams` and `ObservabilityMetricsPayload`. The graph neighbors are the module's views, components, composable, store and index. The types are meant for that view layer:
- `src/modules/observability/views/Admin.vue`, `src/modules/observability/components/AdminOverviewTab.vue` and `src/modules/observability/components/AdminAuditTab.vue` fit the admin types (`AdminTabKey`, `AdminKpiCard`, `AdminAuditFilters`).
- `src/modules/observability/views/RealtimePlayground.vue` fits the realtime types (`RealtimeMetricsEntry`, `RealtimeConnectionStatus`).
- `src/modules/observability/composables/use-audit-trail.ts`, `src/modules/observability/store.ts` and `src/modules/observability/index.ts` also sit in the same dependency graph.

The file doesn't show which neighbor imports which type.

## Notes
- `AuditFlagParameter` is a conditional type. The `flag` filter is `never` where the contract doesn't define a `flag` parameter, so a module can add a flag without changing this file.
- `target`, `credential` and `flag` apply to the tenant trail only. The `credential` field takes an API key or personal token by its public name, which is `sk_` or `pat_` plus 8 characters.
- `kind` on `RealtimeMetricsEntry` mirrors the three named metrics SSE events, so each can be styled or labelled separately.
