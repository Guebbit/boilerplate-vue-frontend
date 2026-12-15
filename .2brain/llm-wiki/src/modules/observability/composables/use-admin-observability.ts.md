---
source: src/modules/observability/composables/use-admin-observability.ts
source_sha256: 7ed05b055f21f0525010e25441609cad89be71264c5596664b984d8faf7e88d1
context_sha256: e0ee955cf1160706c937a7fe0c1c44f1a9294fb75794cab585aeea3ee32c5807
generated_at: 2026-12-14T11:03:31.290854+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/composables/use-admin-observability.ts

## Purpose
Composable that wraps the admin dashboard's two read endpoints: health (`GET /observability/health`) and metrics overview (`GET /observability/metrics/overview`). Each call's loading, data and error state is handled by `useAsyncAction`, so a failure ends up in that panel's own error ref instead of rejecting. This lets a partially available stack still render the panel that responded. The audit trail is deliberately excluded: `AdminAuditTab.vue` fetches it through `useAuditTrail`, so that component can be reused for a record's history and the site-wide audit page.

## Key elements
- `useAdminObservability()`: the exported composable. It returns `UseAdminObservabilityReturn`.
- `UseAdminObservabilityReturn`: the return interface.
  - `health` / `metrics`: payload refs (`ObservabilityHealth` / `ObservabilityMetricsSummary`). They are `undefined` until the first successful call.
  - `loadingHealth` / `loadingMetrics`: in-flight flags.
  - `errorHealth` / `errorMetrics`: error message refs, set when the last attempt failed.
  - `fetchHealth()` / `fetchMetrics()`: run one fetch. They resolve with `void`.
  - `fetchAll()`: runs both fetches in parallel and resolves once both have settled.
- Internally, each endpoint is wrapped in `useAsyncAction` (from `@guebbit/vue-toolkit`). The calls are `getObservabilityHealth` and `getObservabilityMetricsOverview` from `@api`. The fallback error messages come from the i18n keys `admin-page.error-load-health` and `admin-page.error-load-metrics`.

## Relationships
- `src/infrastructure/utils/errors.ts`: supplies `getErrorMessage`, passed as `resolveError` to both `useAsyncAction` calls to turn failures into message strings.
- `src/modules/observability/views/Admin.vue`: the dashboard view, which consumes this composable's refs and fetchers for the overview tab.
- `src/modules/observability/index.ts`: the module's index file, a neighbor in the dependency graph.
- `src/modules/observability/tests/use-admin-observability.spec.ts`: the spec file for this composable.

## Notes
- The fetchers never reject. Consumers should read the state refs (`health`, `errorHealth`, and so on) rather than catch errors.
- `fetchAll` therefore never rejects either, and one panel failing does not affect the other.
- The fallback error messages are translated once, when the composable is called (`translate(...)` is evaluated at setup time). They are not re-evaluated on a later locale change.
