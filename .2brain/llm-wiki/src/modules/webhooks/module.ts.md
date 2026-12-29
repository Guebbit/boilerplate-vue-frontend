---
source: src/modules/webhooks/module.ts
source_sha256: 0033cec2ebec737bc625cb91f6da554b95d079d486669918a48a6bd25f934924
context_sha256: bbc3401af3f95347fa29854120f6de88dac24d404359d3c1c8e6cf4901332748
generated_at: 2026-12-29T06:12:21.909989+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/module.ts

## Purpose
Module manifest for webhooks. It registers the module's routes, navigation entries, audit-log target, response schemas and locale loaders with the app's module registry (`AppModule`). The module manages webhook subscriptions (who is notified of what, the signing secret ring) and the delivery log. It has no dependencies, and it never imports the backend modules that publish the events.

## Key elements
- **Default export** is an object that `satisfies AppModule`, with `name: 'webhooks'`.
- **`devBlocks`** is a development-only help block, "Tell other systems". It is set only when `import.meta.env.DEV` is true and is `undefined` otherwise, so Vite drops the text from production builds. Its lines point to the `WebhooksList`, `WebhookCreate` and `WebhookDeliveries` routes. Two lines are marked `serverOnly`: signing, retry and auto-disable behavior, and refusal of addresses inside the network. It links to `docs/modules/webhooks.md`.
- **`loadingKeys`** is `['webhooks']`.
- **`routes`** is imported from `./routes`.
- **`auditTargets`** maps `webhook_subscription` to the `WebhookTarget` route, which is the page shown in the audit log.
- **`navigation`** has two admin-section entries:
  - `WebhooksList` has label `navigation.label-webhooks`, order 48, the `Webhook` icon, and a `badge` that calls `useAutoDisabledBadge()`.
  - `WebhookDeliveries` has label `navigation.label-webhook-deliveries`, order 49, and the `History` icon.
- **`responseSchemas`** lazily imports `./response-schemas` and returns `webhooksResponseSchemas`.
- **`locales`** lazily loads `en` and `it` JSON files, each passed through `dictionary` from `@/kernel/registry`.

## Relationships
- `./routes` supplies the route definitions. The nav entry names and `devBlocks` route names (`WebhooksList`, `WebhookCreate`, `WebhookDeliveries`, `WebhookTarget`) refer to routes defined there.
- `composables/use-auto-disabled-badge.ts` provides `useAutoDisabledBadge`, which drives the badge on the subscriptions nav entry. The badge counts subscriptions the failure guard switched off. `tests/auto-disabled-badge.spec.ts` covers this.
- `tests/record-targets.spec.ts` is a neighboring test. Its subject is not visible in this file.
- `@/kernel/registry` provides `dictionary` and the `AppModule` type.

## Notes
- The module has two nav entries because subscription management and the delivery log (reading and replaying) are different jobs. The `tasks` module splits its public form and admin page the same way.
- The subdomain is `generic`. The context map is in `docs/modules/webhooks.md`, under "Its neighbourhood".
