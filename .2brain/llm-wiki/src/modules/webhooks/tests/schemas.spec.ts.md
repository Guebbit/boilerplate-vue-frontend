---
source: src/modules/webhooks/tests/schemas.spec.ts
source_sha256: bd4958b5efed886c20aaac34d7d078a00b848bfde4433c12896f783e8e8570a5
context_sha256: 71abdb2524cb6f4d8c516a324c62b7d0ad471f7c80981bb295c6c790c1055a62
generated_at: 2026-12-14T11:22:22.487150+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/schemas.spec.ts

## Purpose
Vitest suite for the webhook subscription form rules in `src/modules/webhooks/schemas.ts`: URL and event-type validation, plus the description length bound. Error message text is deliberately not tested here. The module doc says it belongs to a separate `schemas-i18n.spec.ts`.

## Key elements
- `validSubscription`: a passing payload (`https://example.com/hook`, `['note.published']`). Tests spread it and override one field.
- `describe('webhookCreateSchema')`:
  - Accepts a minimal valid payload, an optional `description`, and multiple event types.
  - Rejects `not-a-url`, `ftp://example.com` and `''` as URLs, using `it.each`.
  - Rejects a well-formed `http://` URL, so only https is allowed.
  - Rejects an empty `eventTypes` array.
- `describe('webhookEditSchema')`:
  - Accepts the same fields as create.
  - Asserts that `webhookEditSchema.shape` has no `enabled` key. Turning a subscription on or off is not an edit.
- `describe('webhookCreateSchema description bound')`: rejects a description of `createWebhookSubscriptionBodyDescriptionMax + 1` characters.

## Relationships
- Imports `webhookCreateSchema` and `webhookEditSchema` from `../schemas` (`src/modules/webhooks/schemas.ts`), the code under test.
- Imports `createWebhookSubscriptionBodyDescriptionMax` from `@api/schemas`. This is the API contract's maximum description length, so the test follows the contract instead of a hard-coded number.

## Notes
- Every assertion checks only `safeParse(...).success`. The tests don't check which field failed or why.
- The description test covers only the over-limit case. It does not test a description exactly at the maximum.
- The `shape` check implies `webhookEditSchema` is a Zod object schema.
