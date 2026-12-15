---
source: scripts/e2e/print-live-shard.ts
source_sha256: 7a3509d86291490eb8bfaa58387dc1a0a1ed93ebe95eea5e0683db5792d35bc1
context_sha256: bd0795056faa044434d8a2315154767f4ec91478a346b6d7e426b98bde05b557
generated_at: 2026-12-14T09:36:28.353632+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/print-live-shard.ts

## Purpose
A CLI script (run with `tsx`) that prints one nightly live-E2E slice as a comma-separated list of spec files, suitable for Cypress's `--spec` argument. It is used by the `e2e-live.yml` matrix, which passes the output to `npm run test:e2e:live`.

## Key elements
- **CLI forms** (read from `process.argv`):
  - `<index> <total>` prints that slice, e.g. `2 4` is the second of four.
  - `antibot` prints all antibot specs for the matrix entry whose backend runs with the human-challenge provider on.
  - `all <total>` prints every slice of `total`, one per line.
- **`REPO_ROOT`**: two directories above the file. Globs are resolved relative to it, and matched paths are normalized to posix separators.
- **Antibot branch**: globs `ANTIBOT_SPEC_GLOBS`, sorts the result, prints it joined by commas, and exits. It does no slicing.
- **Functional branch**: globs `FUNCTIONAL_SPEC_GLOBS`, then calls `resolveSpecSeconds(files)` to get durations and the list of unmeasured specs. It then builds slices with `liveShardFiles` (one slice) or `liveShardSlices` (all slices).
- **Output**: each slice is printed as `slice.join(',')` on its own line.

## Relationships
- `cypress-spec-globs.ts` supplies `ANTIBOT_SPEC_GLOBS` and `FUNCTIONAL_SPEC_GLOBS`.
- `live-shard.ts` supplies `liveShardFiles` (one slice, which also refuses an out-of-range index) and `liveShardSlices` (all slices).
- `spec-durations.ts` supplies `resolveSpecSeconds`. Per the file's comments, it uses recorded seconds if present, then committed medians, then a table guess by basename. A spec in none of these is weighed at the mean.

## Notes
- **Exit on empty output:** an empty slice, or an empty antibot list, prints an error to stderr and exits with code 2. An empty `--spec ""` value would make Cypress run the whole suite, against the wrong backend in the antibot case.
- **stdout vs stderr:** stdout carries only the value. The warning about specs with no recorded seconds goes to stderr.
- **`all` mode:** it uses a single read of the durations data, so a durations file that another run appends to mid-way cannot make two slices disagree.
- **`all` index:** in this mode the index is set to 1 internally and is not used for slicing.
- **Execution:** the logic runs at module top level with no exports, and it calls `process.exit`.
- **Input checks:** the script does not validate the CLI arguments itself. It converts them with `Number(...)`, and out-of-range handling is left to `liveShardFiles`.
