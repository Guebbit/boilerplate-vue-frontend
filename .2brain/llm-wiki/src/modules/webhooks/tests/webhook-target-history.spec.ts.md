---
source: src/modules/webhooks/tests/webhook-target-history.spec.ts
source_sha256: 0c1a4ffdc086ea8d24798107bd3ad38fabf27575b32722136f1180f6e7c263e7
context_sha256: b2f0401914846f753c99ec7aac9323bc8e06c5fff57a95272cae500a0f020209
generated_at: 2026-12-14T11:24:14.795194+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/webhook-target-history.spec.ts

## Purpose
Vitest spec for the "History" link on the webhook subscription page (`src/modules/webhooks/views/WebhookTarget.vue`). The link points to the audit log filtered on that subscription. It should appear only for a caller who holds the `read:AuditLog` ability.

## Key elements
- **`router`**: a memory-history router with a `/:locale` parent route. Its children come from `collectModuleRoutes(enabledModules)`, so the link resolves against the real audit route.
- **`openSubscription()`**: registers an MSW handler for `GET */webhooks/subscriptions/s1`. The handler returns a contract-shaped `WebhookSubscription` fixture with id `s1`, a `note.published` event type, `enabled: true`, and a fixed `actions` map. The helper then navigates to `/en/webhooks/subscriptions/s1`, mounts `WebhookTarget` with `props: { id: 's1' }` and the router, vuetify and i18n plugins, and flushes promises. It resolves to the wrapper.
- **`signIn(canReadAuditLog)`**: calls `signInForTest()`, then sets a viewer (`operator1`, role `admin`) on the session store. It sets tenant abilities to `[['read', 'AuditLog']]` or `[]`, with empty platform abilities.
- **`beforeEach`**: installs a fresh Pinia and loads the `en` locale.
- **Tests** (`describe('WebhookTarget history')`):
  - With the ability, `[data-test=webhook-history]` has `href` `/en/audit?target=s1`.
  - Without the ability, that element does not exist.

## Relationships
- **`src/modules/webhooks/views/WebhookTarget.vue`**: the component under test. It reads the subscription and renders the gated `webhook-history` link.
- **`tests/support/unit/msw-server.ts`**: supplies the shared MSW `server` used to stub the subscription read.
- **`tests/support/unit/orval-fixture-schema.ts`**: `contractBody` builds the response body against the generated `GetWebhookSubscriptionResponse` schema.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at module load to wire the modules into the core.
- **`tests/support/unit/fake-session.ts`**: `signInForTest()` sets up the signed-in session before abilities are applied.

## Notes
- `signIn(...)` sets state synchronously, while `openSubscription()` returns a promise. The tests return the promise chain rather than using `async`/`await`.
- The expected href includes the locale prefix (`/en/`), so the test depends on the locale route parent in the router.
