---
source: scripts/audit/design-manual/scripts/plan.ts
source_sha256: 4b4fee23aafb0475d86419fb597689316f52cae117009570d1b88049d1597e2f
context_sha256: 24fa16d37fec4bbc7ac7cadcfd81f2ca0c0c7f351437a6dcee4a6a849bf6c159
generated_at: 2026-12-19T05:59:52.592174+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/plan.ts

## Purpose
CLI entry point (`npm run audit:design:plan -- [scope]`, run via `tsx`) that plans the review batches for the most recent design capture. It reads the capture's manifest file, filters the shots by an optional scope, delegates batching to `planBatches`, writes the batches file next to the manifest and prints a summary line per batch.

## Key elements
- **`scope`**: the first CLI argument (`process.argv[2]`), or `''` when none is given. An empty scope selects every shot.
- **`manifestFile`**: the `manifest` JSON file inside `CAPTURE_DIR`. If it doesn't exist, the script writes an error to stderr ("run the capture first") and exits 1.
- **Shot filter**: keeps shots where the scope is empty, `shot.module === scope`, or `shot.spec` contains the scope as a substring.
- **Planning**: calls `planBatches({ shots })`, which returns `{ batches, problem }`. If `problem` is defined, the script writes it to stderr (with the scope appended when one was given) and exits 1.
- **Output**: creates `CAPTURE_DIR` if needed and writes the `batches` JSON file (4-space indent, trailing newline). It then prints `name: N shots, N tiles, ~N tokens` for each batch to stdout.

## Relationships
- Imports `CAPTURE_DIR` and the `DesignCaptureManifest` type from `./manifest`. The type is the contract for the manifest the capture lane writes.
- Imports `planBatches` from `./plan-batches`, which does the batching and reports `problem`. The batch fields this file prints are `name`, `shotIds`, `tileCount` and `estimatedTokens`.

## Notes
- The script runs at import time and has no exports.
- It exits 1 when nothing is planned (the `problem` case), so an empty capture can't look like a clean review.
- The manifest is parsed with a type cast and no runtime validation.
- The scope is matched either exactly against the module name or as a substring of the spec path.
