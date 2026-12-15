---
source: src/modules/webhooks/tests/webhook-edit-view.spec.ts
source_sha256: fa051a21d837e07750158a8f9b32dafed323756eab88cf0c488893200a7ddfe5
context_sha256: c687cabe6c53a877367b347bbbebfbdc21eefd58d7733f6564d77f008fbc8995
generated_at: 2026-12-14T11:23:47.374421+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/webhook-edit-view.spec.ts

## Purpose
A Vitest suite that mounts the real `WebhookEdit` page against a real memory-history router and checks what the page sends to `updateSubscription`. It covers the PATCH rule that a cleared `description` must become `null` (an empty string is invalid) and that an untouched field is omitted. The record comes from the store's cache, seeded by hand. The page's own load (`watchSubscription`) is tested in `store.spec.ts`.

## Key elements
- **`router`**: a memory-history router. It has one `/:locale` route with `RouterView` and the child routes from `collectModuleRoutes(enabledModules)`.
- **`V_SELECT_STUB`**: replaces Vuetify's `VSelect` with a native multi-select. On change it emits `['note.published']`. The comment says it is the same stub `webhook-create-view.spec.ts` uses.
- **`SUBSCRIPTION`**: the `WebhookSubscription` fixture (`sub-1`, description `"Orders feed"`) that every test loads and edits.
- **`mountPage()`**: prepares the store and mounts the page.
  - It seeds the store with `addSubscriptionRecord` and sets `selectedSubscriptionId`.
  - It spies on `watchSubscription` and `fetchEventCatalog`, which are mocked.
  - It spies on `updateSubscription` and `fetchSubscription`, which are also mocked.
  - It mounts `WebhookEdit` with the router, Vuetify and i18n plugins and the select stub.
  - It returns `{ wrapper, update, fetch }`.
- **`beforeEach`**: sets up a fresh Pinia, clears `document.body`, loads the `en` locale, and navigates to `/en/webhooks/subscriptions/sub-1/edit`.
- **Tests**
  - Clearing the description sends `{ description: null }`.
  - Leaving the field alone sends `{}`.
  - A 412 response (`aProblem(412, …)`) is followed by a click on `[data-test=webhook-reload-latest]`, which calls `fetchSubscription(id, { forced: true })`.
  - The page has no `webhook-enabled` switch, and the payload never has an `enabled` property.

## Relationships
- `src/modules/webhooks/views/WebhookEdit.vue`: the component under test.
- `src/modules/webhooks/store.ts`: supplies `useWebhooksStore`. The test seeds it and spies on `watchSubscription`, `fetchEventCatalog`, `updateSubscription` and `fetchSubscription`.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` runs at import time to wire the enabled modules into the core.
- `tests/support/unit/fixtures.ts`: `aProblem` builds the 412 rejection.
- `tests/support/unit/orval-fixture-schema.ts`: `contractRequest` checks the payload sent to `updateSubscription` against the generated `UpdateWebhookSubscriptionBody` schema (imported from `@api/schemas`) before the `toEqual` assertion.

## Notes
- The tests return promise chains instead of using `async`/`await`.
- `updateSubscription` is mocked, so the tests check the request payload only, not any HTTP behavior.
