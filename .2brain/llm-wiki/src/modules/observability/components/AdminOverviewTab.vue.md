---
source: src/modules/observability/components/AdminOverviewTab.vue
generated_at: 2026-12-14T11:02:58.807859+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/components/AdminOverviewTab.vue

## Purpose
The "Overview" tab of the admin observability dashboard. It turns the health and metrics payloads fetched by the parent view into KPI cards (with status dots) and detail sections. It holds no state of its own: every status colour, glyph, and label is a pure function of its props.

## Key elements
- **Props**: `health?: ObservabilityHealth`, `metrics?: ObservabilityMetricsSummary`, `loading`, `healthError?`, `metricsError?`. The parent owns fetching and the load/error state.
- **Emit** `refresh`: raised by the Refresh button (`data-test="admin-overview-refresh"`), which is disabled while loading.
- `figureLabel(key)`: returns `figure.<key>` from i18n if `te()` finds it, else the raw key. A total from a module that ships no label still shows.
- `healthStatus`: computed status for the API card. It returns `loading`, then `error`, then `unknown` (no data), then `ok` if `health.status === 'ok'`, else `warn`.
- `dependencyStatus(state)`: maps a dependency state to a card status. `ready` and `disabled` give `ok`, `connecting` gives `warn`, anything else gives `error`, and no state gives `unknown`.
- `DEPENDENCY_KEYS` / `dependencyCards`: one card each for `database`, `cache`, `queue`. Titles come from `admin-page.kpi-<key>`.
- `errorRateStatus`: `error` above a 10% error rate, `warn` above 2%, otherwise `ok`. It is `unknown` with no metrics.
- `kpiCards`: the KPI row, in this order: API status, the dependency cards, uptime, requests, errors, error rate, p50 latency, p95 latency. Missing values show `EMPTY_VALUE`. Uptime falls back from `health.uptimeSeconds` to `metrics.process.uptimeSeconds`.
- `KPI_DOT_CLASSES` / `kpiDotClass(status)`: status-to-Tailwind background class map (`bg-success`, `bg-warning`, `bg-error`, `bg-info`, `bg-secondary`).
- `kpiStatusText(status)`: localised `admin-page.kpi-status-<status>` text, rendered as `sr-only` beside the dot.
- `flag(value)` / `flagText(value)`: `✓`/`✗` glyph and its localised Enabled/Disabled text for boolean integration rows.
- **Template**: a refresh button with a "last updated" time, a KPI card grid, and conditional cards:
  - Auth: login success, login failure and signup success counts, defaulting to 0.
  - Figures: one `figure-row` per entry in `metrics.figures`, showing a localised "unavailable" when `value` is undefined.
  - System: environment, service, runtime version, and memory rows when `health.memory` is present. The rest of this section is not covered here.

## Relationships
- **`src/modules/observability/types.ts`**: supplies `AdminKpiCard`, the card shape (title, value, hint, status).
- **`src/modules/observability/views/Admin.vue`**: the parent view. It fetches the payloads, passes the props, and handles `refresh`.
- **`src/modules/observability/tests/admin-overview-tab.spec.ts`**: the component's spec.
- **`src/modules/observability/index.ts`** and **`src/kernel/registry.ts`**: graph neighbours. No direct interaction is visible in this file.

## Notes
- The `disabled` dependency state maps to `ok` on purpose. Running without Redis or RabbitMQ is a supported configuration, and amber would leave the card permanently yellow on those deployments.
- The dot classes are written out in full instead of built as `bg-${color}`. Tailwind's scanner cannot see interpolated class names. The map is a top-level `*_CLASSES` const so the Tailwind lint also reads it.
- The status dot is `aria-hidden`. The `sr-only` status word is what assistive tech reads.
- The Figures card is module-agnostic. Other modules contribute totals and label them through `figure.<key>` i18n messages.
- The error-rate thresholds and the `ok` status of uptime and latency cards are hard-coded here.
- Value formatting uses helpers from `@/infrastructure/utils/formatters.ts`, and label/value rows use the `DefinitionRow` molecule from `@/ui/molecules/DefinitionRow.vue`.
