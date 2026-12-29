---
source: src/modules/webhooks/components/WebhookDeliveriesFilters.vue
source_sha256: fce7d6ceccc4a41f384fb7e06f54a1ad368d1afd51ee654cc745f4b0c9265f89
context_sha256: 604ae405ba39b0fc4043567fd247525bf44e95475e53a6ba9f1853a49de71395
generated_at: 2026-12-29T06:12:07.062051+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/components/WebhookDeliveriesFilters.vue

## Purpose
The webhook delivery log's filter bar, table, and pager in one component. It owns the filter form's local state and turns it into a `search` emit. Everything else renders from props the parent feeds back, so the component never fetches data itself. It follows the same split as `admin/components/AdminAuditTab.vue`.

## Key elements
- **Props**: `deliveries`, `total`, `pages`, `loading`, optional `failed`, `subscriptions`, `replayingIds` (a `Set<string>` of deliveries with a replay in flight), and optional `initialFilters`.
- **Emits**:
  - `search(filters)`: asks the parent for a filtered page.
  - `replay(id)`: asks the parent to replay one delivery.
  - `refresh()`: asks the parent to re-read the current page.
- **`filters`**: a `reactive<WebhookDeliveryFilters>` with `subscriptionId`, `status`, and `page`. It is seeded once from `initialFilters`, so deep links arrive pre-filtered. `page` defaults to 1.
- **`subscriptionOptions` / `subscriptionChoice`**: options for the subscription select. The "all" row uses `null`, and the other rows are labelled by subscription URL. `useAnyFilterChoice` maps `null` to no `subscriptionId` filter.
- **`statusOptions` / `statusChoice`**: the same pattern for status, with one option per `WebhookDeliveryStatus` value plus "all".
- **`tableHeaders`**: computed, localized columns. They are created at, subscription, event type, event id, attempt, status, response code, duration, error, next attempt at, and a synthetic `actions` column.
- **`subscriptionLabel(id)`**: resolves a subscription id to its URL. It falls back to the raw id if the subscription isn't in the list.
- **`subjectLink(delivery)`**: builds a link to the record the event concerns. It uses `eventTargetRouteOf(eventType)` and `linkIfRouted`, checks `canAccess` against the session, then wraps the result with `routerLinkI18n`. It returns `undefined` when there is no `subjectId`, no target page, no route in the build, or no access.
- **`statusLabel` / `statusColor`**: the localized status text, and a chip color. `succeeded` is `success`, `exhausted` is `error`, and everything else is `secondary`.
- **`handleSearch` / `handlePageChange`**: `handleSearch` resets `page` to 1 and emits `search` with a copy of the filters. `handlePageChange` sets the page and emits `search`.
- **Template**: a card with a form holding two `v-select`s, a Search submit button, and a Refresh button (`data-test="webhook-deliveries-refresh"`). Below it are a "showing X of Y" status line, hidden when `failed` is set, and a `DataTable` with `row-test="webhook-delivery-row"`. The `eventType` cell renders a `RouterLink` (`data-test="webhook-delivery-subject"`) when `subjectLink` returns a value.

## Relationships
- **`../types.ts`**: supplies the `WebhookDeliveryFilters` type for the form state and the `search` payload.
- **`../enums.ts`**: supplies `WebhookDeliveryStatus`, used for the status options, labels, and colors.
- **`views/WebhookDeliveries.vue`**: the parent. It supplies the props and handles `search`, `replay`, and `refresh`. The component's comments say the parent owns fetching, URL query sync, and the `replayingIds` set.
- **`tests/webhook-deliveries-refresh.spec.ts`** and **`tests/webhook-deliveries-rows.spec.ts`**: the specs for this component's refresh behavior and row rendering. The `data-test` hooks suggest they target this component.
- **`index.ts`**: sits in the same module. I can't tell from the visible content how it relates to this component.
- **Shared UI and kernel helpers**: `DataTable`, `ListPagination`, `useAnyFilterChoice`, the `kernel` route helpers (`record-routes`, `route-link`, `route-access`), `routerLinkI18n`, `useSessionStore`, and the formatters.

## Notes
- The "all" option's value is `null`, not `undefined`. Vuetify treats an `undefined` item value as "use the title", which would submit the translated label as the filter.
- `initialFilters` is read once, with an ESLint disable for reactivity loss. Later prop changes don't update the form.
- Both selects emit a search on `update:model-value`, so changing a filter searches immediately. The Search button is only needed for submitting the form.
- Search always resets to page 1, because the old page number belongs to the previous filter set.
