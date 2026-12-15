---
source: src/modules/webhooks/tests/webhook-create-view.spec.ts
source_sha256: 9081ac341e2890bef1c3c59b2838724053aa347aba64321f3c97e8855e1f5082
context_sha256: 0117a97f3f1db5efd3f44f80f9c030b15536b937d89d6d0ed3999f7dc0eaa98c
generated_at: 2026-12-14T11:23:05.198356+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/webhook-create-view.spec.ts

## Purpose
Vitest suite for the webhook subscription create page (`WebhookCreate.vue`). It mounts the real view against a real memory-history router and checks client-side validation, the exact payload sent, the one-time secret reveal, and where `Done` navigates. Store calls are spied at the store level. The HTTP layer has its own tests.

## Key elements
- `router`: a memory-history router. Its `/:locale` route has children from `collectModuleRoutes(enabledModules)`, so `Done` navigates for real.
- `V_SELECT_STUB`: replaces Vuetify's `VSelect`. A `change` event emits `['note.published']` as `update:modelValue`. This avoids driving Vuetify's teleported menu.
- `CREATED`: a `WebhookSubscriptionCreated` fixture (id `sub-1`, secret `whsec_shown_once`). Typing it against the generated contract means a field added to or required by the contract breaks compilation.
- `mountPage()`: gets `useWebhooksStore()`. It mocks `fetchEventCatalog` and spies on `createSubscription`, both **before** mounting. It mounts with `attachTo: document.body`, the router, Vuetify, i18n and the stub. It returns `{ wrapper, create }`.
- `fillAndSubmit(wrapper, url)`: fills the URL and description (`Orders feed`), triggers the select change, submits the form, then flushes promises.
- `beforeEach`: sets a fresh Pinia, clears `document.body`, loads the `en` locale, and pushes `/en/webhooks/subscriptions/create`.
- Test cases in `describe('WebhookCreate')`:
  - An invalid URL is refused, nothing is sent, and a validation message appears.
  - A valid submit calls `createSubscription` with `{ url, description, eventTypes }`. The route stays on the create page and the secret is shown in `[data-test=secret-reveal-value]`.
  - A description that was typed and then cleared is omitted from the body. The body is checked with `contractRequest(schemas.CreateWebhookSubscriptionBody, body)`, and the JSON must not contain `description`.
  - After the "saved" confirmation is ticked, clicking continue navigates to `/en/webhooks/subscriptions/sub-1`.
  - A rejected create (`aProblem(500, ...)`) shows `[data-test=webhook-create-error]` and stays on the create route.

## Relationships
- `src/modules/webhooks/views/WebhookCreate.vue`: the component under test.
- `src/modules/webhooks/store.ts`: `useWebhooksStore` supplies `fetchEventCatalog` and `createSubscription`, which are spied on or mocked.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` runs at import time to wire the modules into the core.
- `tests/support/unit/orval-fixture-schema.ts`: `contractRequest` validates the sent body against the generated `CreateWebhookSubscriptionBody` schema from `@api/schemas`.
- `tests/support/unit/fixtures.ts`: `aProblem` builds the rejection for the error case.
- It also imports `@/i18n`, `@/ui/vuetify`, `@/kernel/registry`, `@/modules` and `@types`, which are not in the neighbor list.

## Notes
- Spies must be installed before mount because the view destructures store functions at setup.
- The secret modal is teleported to `document.body`, so those assertions query `document` and not the wrapper. `beforeEach` clears the body between tests.
- `Done` stays disabled until the "confirm saved" checkbox is ticked. The navigation test uses `vi.waitFor` to wait for the route change.
- The description is omitted entirely when empty, not sent as `''` or `null`, because the API contract does not allow either.
