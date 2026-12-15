---
source: src/modules/webhooks/tests/webhooks-list-view.spec.ts
source_sha256: 5ee6d8412a0ded4e015c10b3327c5a81a18e24ad0fd3aa088317aab1968d17de
context_sha256: 423f2d6487c8a95e8cfc75a132a49ce5fb527123798896adbfd63a638b273550
generated_at: 2026-12-14T11:24:26.572541+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/webhooks-list-view.spec.ts

## Purpose
Vitest spec for the webhook subscriptions list page (`WebhooksList.vue`). It covers two behaviors: server-side sorting (the URL's `sort` is read first, and a header click writes `filters.sort`) and the failed-load state (the empty table says the load failed, not "no data"). Only `listWebhookSubscriptions` is mocked, so the real store, search and page run together.

## Key elements
- `vi.mock('@api', ...)`: spreads the real `@api` module and replaces only `listWebhookSubscriptions` with `vi.fn()`.
- `router`: a memory-history router with a `/:locale` parent (`RouterView`) whose children come from `collectModuleRoutes(enabledModules)`, so it uses the app's real module routes.
- `emptyPage()`: builds an empty first-page response (`items: []`, page 1, pageSize 10, totalItems 0, totalPages 1) with `contractBody`, validated against `schemas.ListWebhookSubscriptionsResponse`.
- `beforeEach`: sets a fresh Pinia, clears mocks, loads the `en` locale, then navigates to `/en/webhooks/subscriptions` and waits for the router.
- Tests:
  - "sorting on the server":
    - `?sort=-url` in the URL gives a first call with `sort: ['-url']`.
    - Clicking the "URL" `th` while on `?page=2` calls the list with `sort: ['url'], page: 1`, and `router.currentRoute.query.sort` becomes `'url'`.
  - "a failed load": when the call rejects, the table text contains "Couldn't load this list. Try again." and does not contain "No data available".

## Relationships
- `src/modules/webhooks/views/WebhooksList.vue`: the component under test, mounted with the router, Vuetify and i18n plugins.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the mock and router are set up.
- `tests/support/unit/orval-fixture-schema.ts`: supplies `contractBody`, which makes the mocked response match the generated Orval schema.
- It also uses `@api`, `@api/schemas`, `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` and `@/modules`.

## Notes
- The tests assert on English strings, so they depend on `loadLocale('en')` in `beforeEach`.
- The sort test finds the header by `th` text containing "URL". Its URL assertion uses `vi.waitFor` because the route update is asynchronous.
