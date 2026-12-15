---
source: scripts/lighthouse/update-baseline.ts
source_sha256: eb06c5f6f29199b7af830af595851928b4dc06eb2f5cce2c73cc0f88a729f72d
context_sha256: 53b86bc25e7c2f6fe629cc8f91ebf1b39dfe946b16b3f1ca8f459c70be9bb6be
generated_at: 2026-12-14T09:44:16.626419+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/update-baseline.ts

## Purpose
A small CLI script (run via `npm run test:lighthouse:baseline`) that ratchets the Lighthouse baseline file (`LIGHTHOUSE_BASELINE_PATH`, defined in `scripts/lighthouse/baseline.ts`) using the proposed baseline written by the last Lighthouse run. It exists so baseline updates are an explicit, reviewable step: run it, review the diff, then commit.

## Key elements
- **Top-level script body**: it has no exports and runs on import. It reads the proposed baseline file if it exists and parses it as a `LighthouseBaseline`.
  - It calls `ratchet(readBaseline(), proposed.cases, proposed.environment, Object.keys(proposed.cases), proposed.generatedAt)`.
  - It writes the resulting `baseline` to `LIGHTHOUSE_BASELINE_PATH` as 4-space-indented JSON with a trailing newline.
  - It logs the counts of `added`, `improved` and `dropped` entries.
- **Missing proposal branch**: if `PROPOSED_BASELINE_PATH` doesn't exist, it prints an error telling the user to run `npm run test:lighthouse` first and sets `process.exitCode = 2`.

## Relationships
- Imports `LIGHTHOUSE_BASELINE_PATH`, `PROPOSED_BASELINE_PATH`, `ratchet`, `readBaseline` and the `LighthouseBaseline` type from `./baseline` (`scripts/lighthouse/baseline.ts`). That module holds the path constants, the file reader and the ratchet logic. This script only does the I/O and reporting around them.

## Notes
- Exit code 2 means "no proposed baseline", as opposed to a generic failure.
- The proposed file is not deleted after use.
- All of the ratchet policy (what counts as added, improved or dropped) lives in `baseline.ts`, not here.
- The proposed baseline's case keys are passed to `ratchet` as the fifth argument alongside `proposed.cases`. Its meaning is defined in `baseline.ts`.
