---
source: tests/unit/scripts/audit/plan-batches.spec.ts
source_sha256: 42fd6687d0cccfdbe2a5e8b8dce6acc3c5eca5ec3cb7f11e3b9b2d4fd04c9f8b
context_sha256: 24fa16d37fec4bbc7ac7cadcfd81f2ca0c0c7f351437a6dcee4a6a849bf6c159
generated_at: 2026-12-14T09:14:21.993331+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/plan-batches.spec.ts

## Purpose
Vitest unit tests for `planBatches`, the function that splits a design-manual screenshot capture into reviewable batches. The tests pin down how shots are grouped by module, how token and tile budgets trigger splits, and what an empty manifest returns.

## Key elements
- `shotOf(module, caseName, id, tiles = 1, tokens = 1000)`: test factory that builds a `DesignShot`. It uses a fixed phone/light/en/first-paint profile and generates `tiles` tiles of `tokens` estimated tokens each.
- `budget`: shared budget of `{ imageTokens: 3000, tiles: 20 }`.
- `describe('planBatches')` cases:
  - **Module grouping**: shots of the same module land in one batch, in first-seen module order (`orders` with `a, c`, then `cart` with `b`).
  - **Token split**: when the next case would exceed `imageTokens`, the module is split into numbered batches (`orders-1`, `orders-2`).
  - **Tile split**: when the next case would exceed `tiles` (budget of 3 tiles, with 2 tiles per case), the module is split into 2 batches.
  - **Never split a case**: two shots of the same case (phone and desktop, 2500 tokens each) stay in one batch even though together they exceed the budget.
  - **Totals**: a batch reports `tileCount` and `estimatedTokens` as sums (3 tiles × 400 = 1200).
  - **Empty manifest**: `planBatches({ shots: [] })` with no budget argument returns `batches: []` and a `problem` message matching `/nothing was captured/`.

## Relationships
- Imports `planBatches` from `scripts/audit/design-manual/scripts/plan-batches.ts`, which is the unit under test.
- Imports the `DesignShot` type from `scripts/audit/design-manual/scripts/manifest.ts` so that the fixture shots match the manifest shape.

## Notes
- Batch names get a numeric suffix (`-1`, `-2`) only when a module is split. An unsplit module keeps its bare name.
- The budget argument appears to be optional, since the empty-manifest test omits it.
- Only `module`, `caseName`, `id`, `viewport` and the tile sizes vary in the tests. The other `DesignShot` fields are fixed placeholders.
