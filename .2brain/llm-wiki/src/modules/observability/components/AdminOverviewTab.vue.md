---
source: src/modules/observability/components/AdminOverviewTab.vue
source_sha256: d52410bb58ada6ac62efe87184618e52432454197849a2657396fdf936c7af3e
context_sha256: cd5bd76ed3a1ca58f0a222c050f216a346e835a2c895be8cfe74543c1ac792c4
generated_at: 2026-12-19T06:20:53.607686+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/components/AdminOverviewTab.vue

## Purpose
The Overview tab of the admin dashboard. It turns the health and metrics payloads that the parent view fetched into KPI cards, status dots and detail sections. It holds no state of its own. Every colour and glyph mapping is a pure function of the props.

## Key elements
- **Props**: `health`, `metrics`, `loading`, `healthError` and `metricsError`. The parent owns the fetching and the load/error state.
- **Emit `refresh`**: raised by the Refresh button. The parent does the actual fetch.
- **`healthStatus`**: status of the API card. It is `loading`, then `error`, then `unknown` (no data), then `ok` or `warn` from `health.status`.
- **`dependencyStatus(state)`**: maps a dependency state to a card status. `ready` and `disabled` give `ok`, `connecting` gives `warn`, a missing state gives `unknown`, and anything else gives `error`.
- **`DEPENDENCY_KEYS` / `dependencyCards`**: one card each for `database`, `cache` and `queue`. The title key is `admin-page.kpi-<key>`.
- **`errorRateStatus`**: `error` above a 10% error rate, `warn` above 2%, `ok` otherwise, and `unknown` with no metrics.
- **`kpiCards`**: the full KPI row. It holds API status, the dependency cards, uptime, requests, errors, error rate, and p50 and p95 latency. Missing values show `EMPTY_VALUE`.
- **`KPI_DOT_CLASSES` / `kpiDotClass`**: map a status to a Tailwind background class (`bg-success`, `bg-warning`, `bg-error`, `bg-info`, `bg-secondary`).
- **`kpiStatusText`**: gives a screen-reader word for the status, using `admin-page.kpi-status-<status>`.
- **`flag` / `flagText`**: render a boolean as `✓` or `✗`, with a localised Enabled/Disabled text.
- **`figureLabel(key)`**: uses `figure.<key>` when `i18n.te` finds that message. Otherwise it shows the raw key.
- **Template**: a refresh button with a "last updated" time, the KPI card grid, and conditional cards for auth counters, extra `figures`, and system info. The system card shows environment, service, runtime version and memory. The file view cuts off partway through the system section.
- **Imports**: `DefinitionRow` for label/value rows, formatters (`formatUptime`, `formatPercent`, `formatTime`, `formatMegabytes`, `formatDateTime`) and the `lucide` `RefreshCw` icon.

## Relationships
- **`src/modules/observability/views/Admin.vue`**: the parent. It fetches health and metrics, passes them down as props and handles `refresh`.
- **`src/modules/observability/types.ts`**: provides the `AdminKpiCard` type for card shape and `status`.
- **`src/modules/observability/tests/admin-overview-tab.spec.ts`**: the spec for this component. The template exposes the `data-test` hooks `admin-overview-refresh` and `figure-row`.
- **`src/modules/observability/index.ts` and `src/kernel/registry.ts`**: the module entry point and the kernel registry. This file shows no direct use of either.
- **`@types`**: provides `ObservabilityHealth` and `ObservabilityMetricsSummary`.

## Notes
- `disabled` dependencies count as `ok` on purpose. Running without Redis or RabbitMQ is a supported setup, and a warning colour would leave the card permanently amber there.
- Dot classes are written out in full, not built as `bg-${color}`. Tailwind's scanner cannot see interpolated names, and the `*_CLASSES` constant name lets the Tailwind lint read them.
- The status dot is `aria-hidden`. The `sr-only` status word next to it carries the meaning for assistive tech.
- `figures` rows come from other modules. The page names no module, and keys without a `figure.<key>` label show as they are. A figure whose `value` is `undefined` shows an "unavailable" message.
- Uptime prefers `health.uptimeSeconds` and falls back to `metrics.process.uptimeSeconds`.
