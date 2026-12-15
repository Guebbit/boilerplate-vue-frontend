---
source: src/modules/webhooks/schemas.ts
source_sha256: 913d23a5b4d3a71b52024970b3904ae1547f74f8fa309ecd744939c76c370434
context_sha256: 57bf2ff3253da00f7af824c4e2cf27f8433ee56ebc7930439d9a01dc77b81a60
generated_at: 2026-12-14T11:20:21.879501+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/schemas.ts

## Purpose
Zod validation schemas for the webhook subscription form. Error messages are i18n thunks (`error: () => translate(...)`), so they resolve when the schema is parsed rather than when it is defined. Length limits and the `https://` pattern come from the generated API contract (`@api/schemas`).

## Key elements
- `webhookCreateSchema` (exported): a `z.object` with these fields:
  - `url`: required.
  - `description`: optional string with a max length.
  - `eventTypes`: required.
- `webhookEditSchema` (exported): an alias of `webhookCreateSchema`, with the same fields.
- `webhookUrlSchema` (module-private): `z.url()` plus a max length and a regex that enforces `https://`. Each rule has its own translated message (`url-invalid`, `url-too-long`, `url-must-be-https`).
- `webhookEventTypesSchema` (module-private): `z.array(z.string())` with `.min(1)`. It uses the `event-types-required` message for both the type error and the minimum.

## Relationships
- Imports `createWebhookSubscriptionBodyUrlMax`, `createWebhookSubscriptionBodyUrlRegExp` and `createWebhookSubscriptionBodyDescriptionMax` from `@api/schemas`. It imports `translate` from `@/i18n`.
- `src/modules/webhooks/views/WebhookCreate.vue` and `src/modules/webhooks/views/WebhookEdit.vue` are the form views. They are the neighbors that use these schemas.
- `src/modules/webhooks/tests/schemas.spec.ts` and `src/modules/webhooks/tests/schemas-i18n.spec.ts` test the schemas. The second spec's name suggests it covers the translated messages.

## Notes
- The create and update bodies share one contract regex and max, so the `create`-named constants serve both schemas.
- The `eventTypes` minimum of 1 is hard-coded inline, because the generated bodies have no bound constant for it.
- There is no `enabled` field. Subscriptions are always created enabled, and enable/disable are separate actions.
- The `https://` check is client-side only. The comments say the backend re-validates the URL against the resolved IP on every delivery.
