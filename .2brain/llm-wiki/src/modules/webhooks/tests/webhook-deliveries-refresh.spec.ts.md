---
source: src/modules/webhooks/tests/webhook-deliveries-refresh.spec.ts
source_sha256: fa027984ee85e9a46fac7b4d88189b0ba82f941fb6d9bb68396bad1aa6b961c5
context_sha256: 336791d729823fb04e998adf30482b648b70cb2ced3cb070f2347e8e92c77f9e
generated_at: 2026-12-14T11:23:17.829512+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/webhook-deliveries-refresh.spec.ts

## Purpose
Integration-style Vitest spec for the Refresh button on the webhook delivery log page. The store caches list reads for an hour, so a plain second `search()` would never reach the API. The test checks that Refresh forces a read past the cache, so a delivery that arrived after the first load becomes visible. Only the `listWebhookDeliveries` client call is mocked. The real store, search and page run together, and the test asserts on the requests that go out.

## Key elements
- `wireModulesIntoCore()`: called at import time to wire the modules into the core before anything else runs.
- `vi.mock('@api', ...)`: keeps the real `@api` exports and replaces `listWebhookDeliveries` and `listWebhookSubscriptions` with `vi.fn()`.
- `router`: a memory-history router with the app's real module routes (`collectModuleRoutes(enabledModules)`) under `/:locale`, rendered through `RouterView`.
- `EMPTY_PAGE`: an empty first-page body (`items: []`, page 1, pageSize 10, 0 items, 1 page) that both list calls return.
- `beforeEach`:
  - Creates and activates a fresh Pinia and clears mocks.
  - Resolves both mocked calls with `EMPTY_PAGE`, wrapped by `contractBody` against `schemas.ListWebhookSubscriptionsResponse` and `schemas.ListWebhookDeliveriesResponse`.
  - Loads the `en` locale and navigates to `/en/webhooks/deliveries?status=pending`.
- Test `reads the same filters and page again, past the cache`:
  - Mounts `WebhookDeliveries` with the router, vuetify and i18n plugins.
  - Expects one `listWebhookDeliveries` call after the initial load.
  - Clicks `[data-test=webhook-deliveries-refresh]`.
  - Expects a second call, last made with `status: 'pending'` and `page: 1`.

## Relationships
- `src/modules/webhooks/views/WebhookDeliveries.vue`: the component under test. The spec mounts it and drives its refresh button through the `data-test` selector.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore`, which sets up module wiring for the suite.
- `tests/support/unit/orval-fixture-schema.ts`: supplies `contractBody`. It builds mock responses that are checked against the generated API response schemas from `@api/schemas`.

## Notes
- Because the page is mounted after navigating to `?status=pending`, the filter in the query string is what the second request is expected to repeat.
- The assertions check the call count and the last call's arguments. They do not check any rendered delivery rows.
