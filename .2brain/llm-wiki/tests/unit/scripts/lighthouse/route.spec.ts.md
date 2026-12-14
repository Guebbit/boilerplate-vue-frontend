---
source: tests/unit/scripts/lighthouse/route.spec.ts
source_sha256: 01cb3d50ca3b7867ab5cd0848f90c28380a2e6326cca18d9ec551b21c4896fff
context_sha256: c765478ed6c138346868f261b53b9c590b40a2f397632d66f295aca398700e40
generated_at: 2026-12-14T09:23:17.029840+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/route.spec.ts

## Purpose
Vitest unit tests for `resolveRoute` from `scripts/lighthouse/route.ts`. They cover how `{subject:x}` placeholders in a Lighthouse case's route are replaced with published subject ids.

## Key elements
- `describe('resolveRoute')`: the single test suite, with three cases:
  - **Placeholder substitution:** `/en/products/{subject:product.rich}` with `{ 'product.rich': '42' }` resolves to `/en/products/42`.
  - **No placeholders:** `/en/cart` with `{}` is returned unchanged.
  - **Missing subject:** `/x/{subject:nope}` with `{ 'order.paid': '7' }` throws. The error message must match `/"nope".*published: order\.paid/`, so it names the missing subject and lists the subjects that were published.

## Relationships
- Imports `resolveRoute` from `scripts/lighthouse/route.ts`, the only module under test. It is imported by relative path (`../../../../scripts/lighthouse/route`).
- `resolveRoute` takes a route string and a map of subject key to published id.

## Notes
- The error-message test uses a regex, so the exact wording around the `"nope"` and `published:` fragments can change as long as that order is kept.
- Subject keys can contain dots (e.g. `product.rich`, `order.paid`).
