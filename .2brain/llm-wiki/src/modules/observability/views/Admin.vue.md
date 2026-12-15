---
source: src/modules/observability/views/Admin.vue
source_sha256: ba62b32dba826623604bb59bae9cd576dfdff66a21f7f1db7fdc28a7437b37c4
context_sha256: dbc2977930a3de50b44d16d9d6c7739e8b8ecdbafb8bfa66e9e986af31c361c5
generated_at: 2026-12-14T11:08:11.978198+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/views/Admin.vue

## Purpose
Admin dashboard shell for the observability module. It owns which tab (overview or audit) is active and passes shared observability state from `useAdminObservability` down to the overview tab. The audit tab is rendered separately and handles its own data.

## Key elements
- **Named script block**: exports `{ name: 'AdminPage' }` in a separate plain `<script>`. This gives the SFC a stable name for devtools and `<KeepAlive>`, since `<script setup>` can't declare one.
- **`activeTab`**: `ref<AdminTabKey>` that starts as `'overview'` and is bound to `v-tabs` and `v-tabs-window` via `v-model`.
- **`useAdminObservability()` destructuring**: provides `health`, `metrics`, `loadingHealth`, `loadingMetrics`, `errorHealth`, `errorMetrics` and `fetchAll`.
- **`overviewLoading`**: computed that is `true` while either the health or the metrics request is loading.
- **`onMounted`**: calls `fetchAll()` once, fire-and-forget (`void`).
- **Template**: root `#admin-page`, containing a Vuetify `v-tabs` bar (`data-test="admin-tab-overview"` / `"admin-tab-audit"`) and a `v-tabs-window` with one item per tab. Labels come from the i18n keys `admin-page.tab-overview` and `admin-page.tab-audit`.

## Relationships
- **`AdminOverviewTab.vue`**: receives `health`, `metrics`, `loading` (from `overviewLoading`), `health-error` and `metrics-error` as props. Its `@refresh` event is wired to `fetchAll`.
- **`AdminAuditTab.vue`**: rendered with `endpoint="platform"`. It gets no state from this view, and per the source comment it reads and fetches for itself.
- **`use-admin-observability.ts`**: supplies all the shared state and the `fetchAll` fetcher used here.
- **`types.ts`**: supplies the `AdminTabKey` type for `activeTab`.

## Notes
- `fetchAll` is called without `await` and the floating-promise lint rule is disabled on that line. The comment gives the reason: failures land in the composable's error state rather than rejecting.
- Only the overview tab's data is loaded on mount. The audit tab is responsible for its own fetching.
