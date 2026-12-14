---
source: scripts/audit/design-manual/scripts/plan.ts
source_sha256: 4b4fee23aafb0475d86419fb597689316f52cae117009570d1b88049d1597e2f
context_sha256: 24fa16d37fec4bbc7ac7cadcfd81f2ca0c0c7f351437a6dcee4a6a849bf6c159
generated_at: 2026-12-14T07:40:12.433825+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/plan.ts

## Purpose
CLI entry point (`npm run audit:design:plan -- [scope]`) that plans review batches for the most recent design capture. It reads the capture's `manifest.json`, filters shots by an optional scope, delegates batching to `planBatches`, writes the resulting batches as JSON beside the manifest, and prints one summary line per batch.

## Key elements
- `scope` — `process.argv[2]` or `''`. A shot matches when scope is empty, equals `shot.module`, or is a substring of `shot.spec`.
- `manifestFile` — `manifest.json` inside `CAPTURE_DIR`.
- `manifest` — parsed JSON cast to `DesignCaptureManifest`. There is no runtime validation.
- `planBatches({ shots })` — returns `{ batches, problem }`. A defined `problem` is treated as a failure.
- Output — the batches are written to a JSON file in `CAPTURE_DIR` as 4-space-indented JSON. Each stdout line has the form `<name>: N shots, N tiles, ~N tokens`, built from `shotIds.length`, `tileCount` and `estimatedTokens`.

## Relationships
- `./manifest` — supplies `CAPTURE_DIR` (where the manifest is read and the batches file is written) and the `DesignCaptureManifest` type, which is the contract with the capture step.
- `./plan-batches` — supplies `planBatches`, which holds the actual batching logic. This file only handles I/O, scope filtering and exit codes.

## Notes
- The script runs at module top level, with no exported functions.
- It exits 1 in two cases. The first is a missing manifest, with the message "run the capture first". The second is when `planBatches` reports a `problem`, for example nothing planned, so an empty capture cannot pass as a clean review. The scope is appended to the error message when one was given.
- `CAPTURE_DIR` is created with `mkdirSync({ recursive: true })` before writing.
- Scope filtering happens before planning, so an unmatched scope presumably surfaces through `planBatches`'s `problem` path. The exact behavior is defined in `plan-batches.ts`.
