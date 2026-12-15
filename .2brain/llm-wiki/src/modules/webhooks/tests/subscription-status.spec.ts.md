---
source: src/modules/webhooks/tests/subscription-status.spec.ts
source_sha256: 56d8d5499a5e5d90291403fdbf8bf3c2ad2942622324b2deefc51379de5d9ba6
context_sha256: 4cb43013c44ba347a5371eb1f48ee5e2132d20c73288ee6a31c134659b13d9e4
generated_at: 2026-12-14T11:22:49.011196+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/tests/subscription-status.spec.ts

## Purpose
Vitest spec for the subscription-status helpers in `src/modules/webhooks/domain/subscription-status.ts`. It pins down how a webhook subscription's three states are told apart: enabled, paused by hand, and auto-disabled by the server's failure guard. It also covers the conversion between a status and a filter object.

## Key elements
- **`describe('subscriptionStatusOf')`** checks the derivation of a status from the fields `enabled` and `autoDisabledAt`:
  - `{ enabled: true }` gives `'enabled'`.
  - `{ enabled: false }` gives `'paused'`.
  - `{ enabled: false, autoDisabledAt: <timestamp> }` gives `'auto-disabled'`.
  - `enabled: true` gives `'enabled'` even when `autoDisabledAt` is set, so `enabled` takes precedence.
- **`describe('the status filter')`** checks a round trip between `filterOfStatus` and `statusOfFilter`:
  - `undefined` ↔ `{}`
  - `'enabled'` ↔ `{ enabled: true }`
  - `'paused'` ↔ `{ enabled: false, autoDisabled: false }`
  - `'auto-disabled'` ↔ `{ enabled: false, autoDisabled: true }`
- **Edge cases for `statusOfFilter`:**
  - A filter that selects no single status, such as `{ autoDisabled: false }`, reads as `undefined` ("any").
  - `{ enabled: false }` with no `autoDisabled` reads as `'paused'`.

## Relationships
It imports `subscriptionStatusOf`, `filterOfStatus`, `statusOfFilter` and the `SubscriptionStatus` type from `src/modules/webhooks/domain/subscription-status.ts`. That file is the only module under test.

## Notes
- The header comment calls `subscriptionStatusOf` "the one place the three states are told apart".
- Paused is identified by `disabledAt` only, while auto-disabled also has `autoDisabledAt`, according to the header comment. The tests themselves drive the function with `enabled` and `autoDisabledAt`.
- The "URL-borne filter" test suggests filters can arrive from a URL, so partial filters must be handled.
