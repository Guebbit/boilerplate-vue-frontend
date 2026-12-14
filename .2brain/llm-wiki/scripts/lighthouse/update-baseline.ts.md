---
source: scripts/lighthouse/update-baseline.ts
source_sha256: eb06c5f6f29199b7af830af595851928b4dc06eb2f5cce2c73cc0f88a729f72d
context_sha256: 53b86bc25e7c2f6fe629cc8f91ebf1b39dfe946b16b3f1ca8f459c70be9bb6be
generated_at: 2026-12-14T07:56:33.004218+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/update-baseline.ts

## Purpose
A small CLI script (run via `npm run test:lighthouse:baseline`) that ratchets the Lighthouse baseline file (at `LIGHTHOUSE_BASELINE_PATH`, defined in `scripts/lighthouse/baseline.ts`) using the proposed baseline written by the last Lighthouse run. It does not commit anything; the diff is meant to be reviewed and committed manually.

## Key elements
- **Top-level script body** (no exports): checks whether `PROPOSED_BASELINE_PATH` exists.
  - If it does, the script parses it as a `LighthouseBaseline` and calls `ratchet(readBaseline(), proposed.cases, proposed.environment, Object.keys(proposed.cases), proposed.generatedAt)`.
  - It writes the resulting `baseline` to `LIGHTHOUSE_BASELINE_PATH` as 4-space-indented JSON with a trailing newline.
  - It logs counts of `added`, `improved` and `dropped` entries.
  - If it does not exist, the script prints an error telling the user to run `npm run test:lighthouse` first and sets `process.exitCode = 2`.

## Relationships
- Imports everything it needs from `./baseline` (`scripts/lighthouse/baseline.ts`): `LIGHTHOUSE_BASELINE_PATH`, `PROPOSED_BASELINE_PATH`, `ratchet`, `readBaseline`, and the `LighthouseBaseline` type. The ratchet logic and file locations live there, and this script only wires them together.

## Notes
- Exit code 2 means there is no proposed baseline.
- All case keys from the proposed baseline are passed to `ratchet` as the fourth argument.
- The file's header comment points to a "baseline-and-ratchet" section in the project's Lighthouse documentation.
