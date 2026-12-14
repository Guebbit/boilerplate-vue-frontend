---
source: scripts/audit/design-manual/scripts/plan-batches.ts
source_sha256: bac86b3202c0cd1366d209332df3f17d92d98a388dcb8580f283baf5966ff69c
context_sha256: 9303883886dfd82f67bb8fa2721ae52937aec51b50906486bbbd505630999183
generated_at: 2026-12-14T07:40:01.937295+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/plan-batches.ts

## Purpose
Pure planner that splits a design capture into batches small enough for one reviewer's context. It decides which shots go to which reviewer, bounded by an image-token budget and a tile-count budget. File I/O lives in the CLI `plan.ts`; this module does no reading or writing.

## Key elements
- `BATCH_IMAGE_TOKENS` (60,000): the most image tokens per batch. It is sized to leave room in a 200k context for source and reasoning. The comment says the first full run may retune it.
- `BATCH_TILES` (20): the most tiles per batch.
- `BatchBudget`: `{ imageTokens, tiles }`, the two ceilings.
- `Batch`: `name`, `module`, `shotIds` (in run order), `tileCount`, `estimatedTokens`.
- `BatchPlan`: `{ batches, problem? }`. `batches` is empty exactly when `problem` is set.
- `groupByCase` (internal): groups shots by module, spec and case name, keeping run order. It sums tile counts and estimated tokens per group, so one case's sizes and themes stay together.
- `planBatches(manifest, budget = DEFAULT_BUDGET)`: the entry point. It takes anything with a `shots` array (`Pick<DesignCaptureManifest, 'shots'>`).

## Relationships
- `manifest.ts`: supplies the types `DesignCaptureManifest` and `DesignShot`. These are type imports only.
- `plan.ts`: the CLI that reads the manifest and writes the plan files. It calls this module.
- `tests/unit/scripts/audit/plan-batches.spec.ts`: unit tests for the planner.
- `tests/unit/scripts/audit/design-stitch.spec.ts`: a neighbor in the dependency graph. The file content does not show how it relates.

## Notes
- An empty manifest returns `{ batches: [], problem: 'the manifest holds no shots: nothing was captured' }`. This is deliberate so an empty capture cannot pass quietly.
- Batches never mix modules. Within a module, a new batch opens when adding the next case would exceed either the token or the tile budget.
- A single case larger than a budget still gets its own batch and is never split.
- Naming: a module with one batch keeps the bare module name. A module with several is renamed `<module>-<n>`, numbered from 1 and assigned after packing.
- The group key joins module, spec and case name with `\0`.
- Output order follows the order in which modules first appear in the run.
