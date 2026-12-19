---
source: src/modules/observability/tests/admin-overview-tab.spec.ts
source_sha256: d215f33b9f3e33d95fcb3bf8cbae67b0cb4290169b7b18caa880d3287d95b0d0
context_sha256: 556c56aa1a9bc3a8c0045a4b50e9ce0cf252d36b2e838c0ccce293d103a60e70
generated_at: 2026-12-19T06:21:08.119839+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/admin-overview-tab.spec.ts

## Purpose
Vitest unit spec for `AdminOverviewTab.vue`. It covers only the parts of the tab that are read directly off the health and metrics payloads, not derived from a status. These are the parked-jobs card, the Jobs and Outbox cards, the database and in-flight rows of System, the locale-formatted error-rate KPI, and the Totals card filled by modules' `figures`. Other KPIs and sections are deliberately left to other suites.

## Key elements
- `aHealth(queues)`: builds a minimal `ObservabilityHealth` payload with only `queues` varying.
- `healthWith(jobs, outbox?)`: builds a health payload with the given `jobs` and `outbox`.
- `aMetrics()`: builds an `ObservabilityMetricsSummary` with a 2.5% error rate. `withFigures(figures)` adds the `figures` array to it.
- `mountTab`, `mountBoth` and `mountMetrics`: mount the component with the Vuetify and i18n plugins and `loading: false`.
  - `mountTab` passes health only.
  - `mountBoth` passes health (empty queues) and metrics.
  - `mountMetrics` passes metrics only.
- `beforeEach(() => loadLocale('en'))`: resets the locale to English before every test.
- Test groups, each selecting elements through `data-test` attributes:
  - **Parked jobs**: no `parked-queue-row` elements when `queues` is empty or health is absent. Each queue is listed with its name and parked count.
  - **Error rate**: `it.each` over `en` and `it`, expecting `2.5%` and `2,5%`.
  - **Totals other modules add**: no heading or `figure-row` when `figures` is absent or empty. A zero shows as `0`, labelled by the owning module. A figure with no value shows "Unavailable" with `.text-warning`. An unlabelled key is shown as its raw key.
  - **Scheduled jobs**: `jobs-empty` shows "No scheduled run recorded yet". Each `job-row` shows the name and `formatDateTime` of the last success, or "Never succeeded". `lastError` appears in `.text-warning`.
  - **Outbox**: `outbox-pending` and `outbox-dead` counts, with a warning only on non-zero dead events. No card appears when `outbox` is missing (older server).
  - **Database and requests in flight**: `database-queries`, `database-errors` and `requests-in-flight`. Database errors get the warning colour above zero. A counter the server did not send is omitted.

## Relationships
- Mounts `src/modules/observability/components/AdminOverviewTab.vue`, the component under test, and passes it `health`, `metrics` and `loading` props.
- Calls `wireModulesIntoCore()` from `tests/support/unit/wire-modules.ts` once at module load, before any test runs.
- Also relies on `i18n` and `loadLocale` from `@/i18n`, `vuetify` from `@/ui/vuetify`, `formatDateTime` from a shared formatters utility, and the `ObservabilityHealth` and `ObservabilityMetricsSummary` types from `@types`.

## Notes
- The Totals tests merge a `figure.sample.read` label ("Sample total") into the `en` messages. This keeps the spec independent of any real module's labels.
- The error-rate test reloads the locale itself, so it can check Italian formatting.
- The System-card rows only appear when health is passed, which is why `mountBoth` supplies it.
