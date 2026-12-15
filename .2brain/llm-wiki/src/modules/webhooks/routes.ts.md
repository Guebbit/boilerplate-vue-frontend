---
source: src/modules/webhooks/routes.ts
source_sha256: feff0bcc6016c68bcbde5c7b04be5117af97a4e2d410702e5e71121efe870dc5
context_sha256: 6a18b17d1c719ebfed606aaa4238cbc8b5d47ada0250603b15a1106dbf5880fe
generated_at: 2026-12-14T11:20:10.333408+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/routes.ts

## Purpose
Route table for the webhooks module. Each record pairs a path with a lazy-loaded view and the permission rule the router guard checks. Each screen declares the specific action it needs, so a read-only role can see the list and logs but can't create or edit subscriptions.

## Key elements
- **Default export**: an array of `RouteRecordRaw` records (checked with `satisfies RouteRecordRaw[]`). It is mounted under the app's module registry.
- **`WebhooksList`** (`webhooks/subscriptions`): requires `['read', 'WebhookSubscription']`. Loads `WebhooksList.vue`.
- **`WebhookCreate`** (`webhooks/subscriptions/create`): requires `['create', 'WebhookSubscription']`. Loads `WebhookCreate.vue`.
- **`WebhookTarget`** (`webhooks/subscriptions/:id`): requires `['read', 'WebhookSubscription']`. Loads `WebhookTarget.vue` and passes the route params as props (`props: true`).
- **`WebhookEdit`** (`webhooks/subscriptions/:id/edit`): requires `['update', 'WebhookSubscription']`. Loads `WebhookEdit.vue` and uses `props: true`.
- **`WebhookDeliveries`** (`webhooks/deliveries`): requires `['read', 'WebhookSubscription']`. Loads `WebhookDeliveries.vue`.

Every route sets `meta.access: 'auth'`, a `meta.can` `[action, subject]` pair, and a `meta.title` i18n key (e.g. `webhooks-list-page.page-title`). All components are loaded with dynamic `import()` from `./views/`.

## Relationships
- `src/modules/webhooks/module.ts` is the module's entry point in the same directory. It is the natural place for these routes to be registered, but this file doesn't import it or show how it is wired in.
- `src/modules/webhooks/tests/routes.spec.ts` is the spec for this route table.

## Notes
- The deliveries log uses the `read` permission on `WebhookSubscription`. There is no separate deliveries subject.
- Paths have no leading slash, so they are relative to wherever the module registry mounts them.
- `props: true` is set only on the `:id` routes (`WebhookTarget` and `WebhookEdit`).
