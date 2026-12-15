---
source: src/modules/webhooks/module.ts
source_sha256: 30f5d6d0e0b38a0e1dc6038d3b74fd83580122f90fb7a83751d717d401b79236
context_sha256: bbc3401af3f95347fa29854120f6de88dac24d404359d3c1c8e6cf4901332748
generated_at: 2026-12-14T11:19:50.746337+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/module.ts

## Purpose
Module manifest for the webhooks feature. It registers the module's routes, navigation entries, audit target, response schemas, locale loaders and dev-only help block with the app's module registry (`AppModule`). The webhooks module manages subscriptions (who is notified of what, the signing secret ring) and the delivery log behind them. It has no dependencies on other modules.

## Key elements
- **Default export** (`satisfies AppModule`): the manifest object, named `webhooks`.
- **`routes`**: imported from `./routes` and passed through.
- **`navigation`**: two admin-section entries.
  - `WebhooksList` (label `navigation.label-webhooks`, order 48, `Webhook` icon) has a `badge` that calls `useAutoDisabledBadge()`.
  - `WebhookDeliveries` (label `navigation.label-webhook-deliveries`, order 49, `History` icon) has no badge.
- **`auditTargets`**: maps `webhook_subscription` to the `WebhookTarget` route, so the audit log can link to a subscription's page.
- **`loadingKeys`**: `['webhooks']`.
- **`responseSchemas`**: lazily imports `webhooksResponseSchemas` from `./response-schemas`.
- **`locales`**: lazy loaders for `en` and `it` JSON dictionaries, wrapped with `dictionary` from `@/kernel/registry`.
- **`devBlocks`**: a "Tell other systems" help block linking to `docs/modules/webhooks.md`. Lines point at the `WebhooksList`, `WebhookCreate` and `WebhookDeliveries` routes. Two lines are marked `serverOnly`: the retry and auto-disable behaviour, and the refusal of internal-network addresses.

## Relationships
- `src/modules/webhooks/routes.ts`: supplies the route definitions. The nav entry names and `WebhookTarget` must match route names defined there.
- `src/modules/webhooks/composables/use-auto-disabled-badge.ts`: provides the badge for the `WebhooksList` nav entry. The comment says it shows the list's own total of subscriptions the failure guard switched off.
- `src/modules/webhooks/tests/auto-disabled-badge.spec.ts`: a test in the same module. Its content isn't shown, but its name suggests it covers the badge.
- `src/modules/webhooks/tests/record-targets.spec.ts`: sits in the same module's test folder. Its content isn't shown, so its link to this manifest is not described here.
- `@/kernel/registry`: provides `dictionary` and the `AppModule` type.

## Notes
- `devBlocks` is only set when `import.meta.env.DEV` is true. Vite folds that to false in a build, so the text doesn't reach production.
- Subscriptions and deliveries come from backend modules that publish events on the backend's own event bus. This frontend module never imports those modules.
- Subscriptions and the delivery log are separate nav entries because they are different jobs. The file compares this to the `tasks` module's split between its public form and its admin tasks page.
- The file's docs point to `docs/modules/webhooks.md` § "Its neighbourhood" for the context map. Its subdomain is `generic`.
