---
source: src/modules/observability/components/AdminOverviewTab.vue
source_sha256: 776b74c60f540fb4c16882b9078380b678a623f8c03142ab9c20f71ae32d7cd3
context_sha256: cd5bd76ed3a1ca58f0a222c050f216a346e835a2c895be8cfe74543c1ac792c4
generated_at: 2026-12-29T06:07:27.421468+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/components/AdminOverviewTab.vue

## Purpose
The Overview tab of the admin dashboard. It turns the health and metrics payloads that the parent view fetches into KPI cards, status dots and detail sections. The status colours and glyph mappings are pure functions of the props, so the tab keeps no state of its own. Fetching and refreshing stay with the parent.

## Key elements
- **Props**: `health?` (`ObservabilityHealth`), `metrics?` (`ObservabilityMetricsSummary`), `loading`, `healthError?` and `metricsError?`.
- **Emit `refresh`**: raised when the Refresh button is clicked. The button is disabled while `loading` is true.
- **`healthStatus`**: status of the API card. It is `loading`, then `error`, then `unknown` when there is no data, then `ok` or `warn` from `health.status`.
- **`dependencyStatus(state)`**: maps a dependency state to a card status.
  - `ready` and `disabled` map to `ok`.
  - `connecting` maps to `warn`.
  - A missing state maps to `unknown`.
  - Anything else maps to `error`.
- **`DEPENDENCY_KEYS` / `dependencyCards`**: one card each for `database`, `cache` and `queue`, titled `admin-page.kpi-<key>`. After a `healthError` the state is dropped and the card shows `EMPTY_VALUE`, because the held health data is stale.
- **`errorRateStatus`**: `error` above a 10% error rate, `warn` above 2%, otherwise `ok`. It is `unknown` when there are no metrics. The errors card and the error-rate card both use it.
- **`kpiCards`**: the full KPI row, in this order:
  - API status
  - the three dependency cards
  - uptime (from `health.uptimeSeconds`, falling back to `metrics.process.uptimeSeconds`)
  - requests
  - errors
  - error rate
  - p50 latency
  - p95 latency
- **`KPI_DOT_CLASSES` / `kpiDotClass`**: map a status to a literal Tailwind background class (`bg-success`, `bg-warning`, `bg-error`, `bg-info` or `bg-secondary`).
- **`kpiStatusText`**: a localised status word, rendered `sr-only` beside the colour-only dot.
- **`flag` / `flagText`**: a `✓` or `✗` glyph for boolean integration rows, plus localised Enabled/Disabled text for readers who can't use the glyph.
- **`figureLabel(key)`**: uses `figure.<key>` when i18n has it (`te`), and otherwise shows the raw key.

The template renders these parts:
- A refresh button and a "last updated" time (`formatTime(health.timestamp)`).
- The KPI card grid.
- An auth events card (`data-test="auth-events"`), shown when `metrics.auth` exists. It lists login success, login failure and signup success, each defaulting to 0.
- A figures card, shown when `metrics.figures` has entries. Its rows use `data-test="figure-row"`, and an `undefined` value shows an "unavailable" label.
- A system card, shown when `health` exists. It starts with environment and service rows. The rest of the file is not shown here.

## Relationships
- **`../types.ts`**: supplies the `AdminKpiCard` type, which gives the `status` union and the card shape.
- **`views/Admin.vue`**: the parent. It fetches the health and metrics, passes them and the load/error state down as props, and handles `refresh`.
- **`tests/admin-overview-tab.spec.ts`**: the spec for this component.
- **`@types`**: supplies `ObservabilityHealth` and `ObservabilityMetricsSummary`.
- **`@/infrastructure/utils/formatters.ts`**: provides `EMPTY_VALUE`, `formatDateTime`, `formatMegabytes`, `formatPercent`, `formatTime` and `formatUptime`.
- **`@/ui/molecules/DefinitionRow.vue`**: renders the label/value rows inside the `<dl>` sections.
- **`index.ts` and `src/kernel/registry.ts`**: these are graph neighbours. No interaction with them is visible in the shown content.

## Notes
- The `figures` section is module-agnostic. The page names no module, and a key that no module labelled shows as the raw `<module>.<name>` key.
- `disabled` dependencies are deliberately `ok`, not a warning. A deployment without Redis or RabbitMQ is supported, and amber would leave its card permanently yellow.
- Dot classes must stay full literal strings in a top-level `*_CLASSES` const. Tailwind's scanner and the Tailwind lint can't see interpolated class names.
- The status dot is `aria-hidden`. Accessibility comes from the `sr-only` status word.
- The p50 and p95 values are formatted inline as `<n> ms`.
