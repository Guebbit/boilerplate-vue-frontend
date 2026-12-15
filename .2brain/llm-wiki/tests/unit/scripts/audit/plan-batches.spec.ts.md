---
source: tests/unit/scripts/audit/plan-batches.spec.ts
source_sha256: 42fd6687d0cccfdbe2a5e8b8dce6acc3c5eca5ec3cb7f11e3b9b2d4fd04c9f8b
context_sha256: 24fa16d37fec4bbc7ac7cadcfd81f2ca0c0c7f351437a6dcee4a6a849bf6c159
generated_at: 2026-12-14T12:30:02.235976+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/plan-batches.spec.ts

## Purpose
Vitest unit spec for `planBatches`, the function in `scripts/audit/design-manual/scripts/plan-batches.ts` that splits a design-manual capture (a manifest of screenshot shots) into reviewable batches. It pins down the grouping, splitting, and totals behavior.

## Key elements
- `shotOf(module, caseName, id, tiles = 1, tokens = 1000)`: test factory that builds a `DesignShot` fixture. It uses fixed phone, light, English, first-paint defaults. It generates `tiles` image tiles, each with `estimatedTokens = tokens`.
- `budget`: shared budget of `{ imageTokens: 3000, tiles: 20 }`.
- Test cases for `planBatches`:
  - **Module grouping:** shots of one module are batched together, in first-seen module order (`orders` with `a, c`, then `cart` with `b`).
  - **Token budget:** a module splits into numbered batches (`orders-1`, `orders-2`) when the next case would exceed the token budget.
  - **Tile budget:** a module splits when the next case would exceed the tile budget (tested with `{ imageTokens: 60_000, tiles: 3 }`).
  - **Case integrity:** a case is never split, even if it alone exceeds the budget. Two viewports of the same case stay in one batch.
  - **Totals:** `tileCount` and `estimatedTokens` are summed per batch (3 tiles × 400 tokens gives 3 and 1200).
  - **Empty manifest:** `planBatches({ shots: [] })` returns no batches and a `problem` message matching `/nothing was captured/`.

## Relationships
- Imports `planBatches` from `scripts/audit/design-manual/scripts/plan-batches.ts`, the unit under test.
- Imports the `DesignShot` type from `scripts/audit/design-manual/scripts/manifest.ts`, used to type the fixtures.

## Notes
- Batches are identified by `name`, `shotIds`, `tileCount`, and `estimatedTokens`. The plan result also has a `problem` field.
- The budget argument is optional: the empty-manifest test calls `planBatches` without one.
- Splitting is by case, not by shot. Shots sharing a module and `caseName` are kept together regardless of budget.
