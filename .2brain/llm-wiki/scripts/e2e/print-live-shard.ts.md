---
source: scripts/e2e/print-live-shard.ts
source_sha256: 7a3509d86291490eb8bfaa58387dc1a0a1ed93ebe95eea5e0683db5792d35bc1
context_sha256: bd0795056faa044434d8a2315154767f4ec91478a346b6d7e426b98bde05b557
generated_at: 2026-12-14T07:48:50.145558+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/print-live-shard.ts

## Purpose
A CLI script (run with `tsx`) that prints one nightly live-E2E slice as a comma-separated list of spec files, suitable for Cypress's `--spec` argument. It exists so the `e2e-live.yml` matrix can feed each job its share of the functional specs (or the antibot spec set) to `npm run test:e2e:live`.

## Key elements
- **CLI modes** (from `process.argv`):
  - `<index> <total>`: prints that slice, e.g. `2 4` is the second of four.
  - `antibot`: prints every spec matching `ANTIBOT_SPEC_GLOBS` in one list, sorted, with no slicing. This is the run whose backend boots with the human-challenge provider on.
  - `all <total>`: prints every slice, one per line, from a single read of the durations file.
- `REPO_ROOT`: the repo root, resolved two levels up from the file. Globs are evaluated relative to it.
- `files`: all `FUNCTIONAL_SPEC_GLOBS` matches, normalized to posix-style paths.
- `resolveSpecSeconds(files)`: returns the per-spec durations and the list of unmeasured specs. A warning with the count of unmeasured specs goes to stderr, because stdout carries the value.
- `wanted`: the slices to print. In `all` mode it comes from `liveShardSlices`. Otherwise it is a single slice from `liveShardFiles`, which also rejects an out-of-range index.

## Relationships
- `cypress-spec-globs.ts`: supplies `ANTIBOT_SPEC_GLOBS` and `FUNCTIONAL_SPEC_GLOBS`, which define which specs are discovered.
- `live-shard.ts`: supplies `liveShardFiles` (one slice) and `liveShardSlices` (all slices), which do the duration-balanced partitioning.
- `spec-durations.ts`: supplies `resolveSpecSeconds`, which provides the weights used for balancing. Its fallback order is recorded seconds, then committed medians, then the table's guess by basename. A spec found in none of these is weighed at the mean.

## Notes
- The script runs at module top level, with no exported functions. It calls `process.exit` directly.
- Empty output is treated as an error and exits with code 2, for both the antibot list and any empty slice. An empty `--spec ""` would make Cypress run the whole suite, against the wrong backend in the antibot case.
- `all` mode exists so that a durations file appended to by another run between calls cannot make two slices disagree.
- Only stdout carries the value. Diagnostics use `console.error`.
- In `all` mode the `index` is set to `1` and is unused. `total` is `Number(second)`, and there is no explicit validation of the arguments beyond what `liveShardFiles` does for the index.
