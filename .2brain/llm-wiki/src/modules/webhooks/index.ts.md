---
source: src/modules/webhooks/index.ts
source_sha256: 28bb3c32d00416eb7eb8877612193f1f0cc1a105271ed4dca99fc2cf397c6661
context_sha256: 3e3dbdc8bcd2fb09c4bb76055845579cda677ba3dedc7084c720b19e46a8d9f8
generated_at: 2026-12-14T11:19:37.490714+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/index.ts

## Purpose
Public barrel for the `webhooks` module. It lists everything sibling modules are allowed to import from webhooks, so they don't need to reach into internal paths. Unused exports are tolerated on purpose, because a missing export would push the next author to copy the logic.

## Key elements
- `export *` re-exports from `./enums`, `./badge-store`, `./store`, `./types`.
- `export *` re-exports from the domain files `./domain/event-options` and `./domain/subscription-status`.
- `export *` re-exports from `./composables/use-auto-disabled-badge`.
- `SubscriptionStatusChip`: the default export of `src/modules/webhooks/components/SubscriptionStatusChip.vue`, re-exported by name.
- `WebhookDeliveriesFilters`: the default export of `src/modules/webhooks/components/WebhookDeliveriesFilters.vue`, re-exported by name.

## Relationships
The file only re-exports. It has no logic of its own. Each neighbor is a direct source of re-exports:
- `src/modules/webhooks/enums.ts`, `src/modules/webhooks/types.ts`, `src/modules/webhooks/store.ts` and `src/modules/webhooks/badge-store.ts` supply the module's enums, types and stores.
- `src/modules/webhooks/domain/event-options.ts` and `src/modules/webhooks/domain/subscription-status.ts` supply the domain helpers.
- `src/modules/webhooks/composables/use-auto-disabled-badge.ts` supplies the composable.
- `src/modules/webhooks/components/SubscriptionStatusChip.vue` and `src/modules/webhooks/components/WebhookDeliveriesFilters.vue` supply the two public components.

## Notes
- Deliberately not exported: views, routes, the manifest, `response-schemas.ts` and locales.
- `schemas.ts` is also left out unless a sibling imports it. It pulls the generated Zod contract into the entry chunk, which `tests/cross-cutting/entry-chunk-budget.spec.ts` budgets.
- The rule behind these choices is documented in `docs/understand/strategic-ddd.md` §5.
- Because the barrel uses `export *`, anything newly exported from the re-exported files becomes public automatically.
