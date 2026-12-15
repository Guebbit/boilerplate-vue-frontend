---
source: tests/unit/scripts/lighthouse/route.spec.ts
source_sha256: 01cb3d50ca3b7867ab5cd0848f90c28380a2e6326cca18d9ec551b21c4896fff
context_sha256: c765478ed6c138346868f261b53b9c590b40a2f397632d66f295aca398700e40
generated_at: 2026-12-14T12:39:26.459404+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/route.spec.ts

## Purpose
Vitest unit tests for `resolveRoute` from `scripts/lighthouse/route.ts`. They cover how `{subject:x}` placeholders in a Lighthouse case's route are replaced with published subject ids.

## Key elements
- **`resolveRoute` describe block** with three tests:
  - Replaces `{subject:product.rich}` in `/en/products/{subject:product.rich}` with `42` when the map is `{ 'product.rich': '42' }`. The result is `/en/products/42`.
  - Returns a route with no placeholders unchanged. `/en/cart` with an empty map stays `/en/cart`.
  - Throws when a placeholder names a subject that isn't in the map. For `/x/{subject:nope}` with `{ 'order.paid': '7' }`, the error message matches `/"nope".*published: order\.paid/`. It names the missing subject and lists the subjects that were published.

## Relationships
- Imports `resolveRoute` from `scripts/lighthouse/route.ts`, the only module under test. The import path is relative: `../../../../scripts/lighthouse/route`.

## Notes
- The error-message test checks the format of the message, not only that an error is thrown. Changing the wording of the error in `route.ts` can break it.
- The tests pass the subject-id map as a plain object, with subject keys mapped to string ids.
