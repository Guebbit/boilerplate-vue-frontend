---
source: src/modules/observability/tests/admin-overview-tab.spec.ts
generated_at: 2026-12-14T11:05:07.370514+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/admin-overview-tab.spec.ts

## Purpose
Vitest unit suite for `AdminOverviewTab.vue`. It covers only the parts of the tab that are read directly off the `health` and `metrics` payloads, not derived from a status: parked-jobs queues, the Jobs and Outbox cards, the database and in-flight rows in System, the locale-formatted error-rate KPI, and the Totals card filled from module `figures`. Other KPIs and sections are deliberately left to other suites.

## Key elements
- `aHealth(queues)`: builds a minimal `ObservabilityHealth` (status `ok`, database `ready`, cache and queue `disabled`, no jobs) with the given `queues`.
- `healthWith(jobs, outbox?)`: `aHealth([])` with `jobs` and `outbox` overridden.
- `aMetrics()`: builds an `ObservabilityMetricsSummary` with a 2.5% error rate (5 errors of 200 requests) and `inFlight: 0`.
- `withFigures(figures?)`: `aMetrics()` plus a `figures` array.
- `mountTab`, `mountBoth`, `mountMetrics`: mount `AdminOverviewTab` with the Vuetify and i18n plugins. They pass health only, health plus metrics, and metrics only, respectively.
- `beforeEach(() => loadLocale('en'))`: resets the locale to English before each test.
- Test groups:
  - **parked jobs**: the section is absent for an empty or undefined `queues`. Otherwise each queue appears as a `parked-queue-row` with its name and count.
  - **error rate**: `it.each` over `en` (`2.5%`) and `it` (`2,5%`).
  - **totals other modules add**: absent or empty `figures` shows no rows and no "Totals" heading. A zero renders as `0`. A figure with no value shows "Unavailable" with `.text-warning`. An unlabelled key is shown as the raw key.
  - **scheduled jobs**: the `jobs-empty` message is shown for no jobs. Rows show the last success formatted with `formatDateTime`, or "Never succeeded". `lastError` is shown with `.text-warning`.
  - **outbox**: shows pending and dead counts, with a warning only on dead when it is above zero. No warning when both are 0. No card when `outbox` is absent (older server).
  - **database and in-flight**: `database-queries`, `database-errors` and `requests-in-flight` values. Errors get `.text-warning` when above zero. A zero renders as `0`, and a counter the server omitted is left out.

## Relationships
- Mounts `src/modules/observability/components/AdminOverviewTab.vue`, the component under test. It queries its `data-test` hooks: `parked-queue-row`, `figure-row`, `job-row`, `jobs-empty`, `outbox-pending`, `outbox-dead`, `database-queries`, `database-errors`, `requests-in-flight`.
- Calls `wireModulesIntoCore()` from `tests/support/unit/wire-modules.ts` once at module load, before any test runs.

## Notes
- The Totals tests merge an `en` message under `figure.sample.read` with `mergeLocaleMessage`. This keeps the spec independent of any real module's labels.
- The error-rate test loads the target locale itself. The `beforeEach` then resets to `en` for later tests.
- System rows (database, in-flight) need `health` to be present, which is why `mountBoth` passes `aHealth([])`.
- Dead-outbox and database-error warnings are asserted through the `.text-warning` class, not through a specific colour value.
- The spec also imports `i18n` and `loadLocale` from `@/i18n`, `vuetify` from `@/ui/vuetify`, `formatDateTime` from `@/infrastructure/utils/formatters.ts`, and the `ObservabilityHealth` and `ObservabilityMetricsSummary` types from `@types`.
