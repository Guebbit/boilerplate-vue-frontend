---
source: scripts/audit/design-manual/scripts/plan-batches.ts
source_sha256: bac86b3202c0cd1366d209332df3f17d92d98a388dcb8580f283baf5966ff69c
context_sha256: 9303883886dfd82f67bb8fa2721ae52937aec51b50906486bbbd505630999183
generated_at: 2026-12-14T09:28:02.016663+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/plan-batches.ts

## Purpose
Pure planner that splits a design capture (a list of screenshot "shots", each with tiles) into batches small enough for one reviewer's context. The file-reading/writing CLI lives separately in `plan.ts`; this module does no I/O.

## Key elements
- `BATCH_IMAGE_TOKENS` (60,000): max estimated image tokens per batch. It is sized to leave room in a 200k context for source and reasoning, and the comment says the first full run may retune it.
- `BATCH_TILES` (20): max tiles per batch.
- `BatchBudget`: `{ imageTokens, tiles }` ceilings. A private `DEFAULT_BUDGET` is built from the two constants above.
- `Batch`: `name`, `module`, `shotIds` (in run order), `tileCount`, `estimatedTokens`.
- `BatchPlan`: `{ batches, problem? }`. `batches` is empty exactly when `problem` is set.
- `groupByCase` (internal): groups shots by `module`, `spec` and `caseName` (in run order) and sums tile counts and estimated tokens per group. One case is one spec case at every size and theme.
- `planBatches(manifest, budget?)`: the entry point. It takes anything with `shots` (`Pick<DesignCaptureManifest, 'shots'>`).

## Behavior of `planBatches`
- An empty `shots` array returns no batches and a `problem` message ("the manifest holds no shots: nothing was captured"), so an empty capture can't pass silently.
- Case groups are appended to the module's latest batch. A new batch opens when adding the group would exceed either the token budget or the tile budget.
- A single case over budget still gets its own batch and is never split, so a case's shots always stay together.
- A module that ends up with one batch keeps the name `<module>`. A module with several is renamed `<module>-<n>`, numbered from 1.

## Relationships
- `scripts/audit/design-manual/scripts/manifest.ts`: supplies the `DesignCaptureManifest` and `DesignShot` types (type-only import). The planner reads each shot's `module`, `spec`, `caseName`, `id` and `tiles[].estimatedTokens`.
- `scripts/audit/design-manual/scripts/plan.ts`: the CLI wrapper that, per the module doc, reads and writes the files around this pure function.
- `tests/unit/scripts/audit/plan-batches.spec.ts`: unit tests for this planner.
- `tests/unit/scripts/audit/design-stitch.spec.ts`: listed as a graph neighbor, but the file content shows no direct link to it.

## Notes
- Batches never mix modules. Modules appear in the order they first show up in the manifest.
- Oversized single cases can exceed the budget by design. The budget bounds where the planner starts a new batch; it is not a hard cap per batch.
