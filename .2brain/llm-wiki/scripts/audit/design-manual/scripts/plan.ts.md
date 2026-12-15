---
source: scripts/audit/design-manual/scripts/plan.ts
generated_at: 2026-12-14T09:28:12.715382+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/plan.ts

## Purpose
CLI entry point (`npm run audit:design:plan -- [scope]`, run via `tsx`) that plans the review batches for the most recent design capture. It reads the capture's manifest file, filters the shots by an optional scope, delegates batching to `planBatches`, writes a batches file next to the manifest, and prints a summary line per batch.

## Key elements
- `scope`: `process.argv[2]`, or `''` if absent. An empty scope selects every shot.
- `manifestFile`: the `manifest.json` path inside `CAPTURE_DIR` (a capture output, not a source file).
- `manifest`: the parsed manifest, cast to `DesignCaptureManifest` with no runtime validation.
- Shot filter: keeps a shot when the scope is empty, when `shot.module === scope`, or when `shot.spec` contains the scope as a substring.
- `planBatches({ shots })`: returns `{ batches, problem }`. If `problem` is set, the script reports it and exits.
- Output:
  - The batches are written to `batches.json` in `CAPTURE_DIR` as JSON with 4-space indentation and a trailing newline. The directory is created first if needed.
  - Each batch is printed to stdout as `name: N shots, N tiles, ~N tokens`, using `shotIds.length`, `tileCount` and `estimatedTokens`.

## Relationships
- `./manifest`: supplies `CAPTURE_DIR` (the folder where the manifest is read and the batches file is written) and the `DesignCaptureManifest` type. The type is the contract with the capture step that writes the manifest.
- `./plan-batches`: supplies `planBatches`, which does the actual batching and reports a `problem` string when nothing can be planned.

## Notes
- The script exits with code 1 in two cases, so an empty capture cannot pass as a clean review:
  - The manifest file is missing. The message tells the user to run the capture first.
  - `planBatches` returns a `problem`. The message includes the scope when one was given.
- Error messages are prefixed `audit:design:plan:` and go to stderr. Batch summaries go to stdout.
- All the work runs at module top level, so importing the file executes it. It is meant to be run, not imported.
- The scope is matched against a module name exactly and against a spec path as a substring.
