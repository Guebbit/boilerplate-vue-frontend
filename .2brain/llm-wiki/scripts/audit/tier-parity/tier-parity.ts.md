---
source: scripts/audit/tier-parity/tier-parity.ts
source_sha256: 7d870e08f32940c6a68456215e6cf2e7cf051ed37d29b23274b483f18b7ef081
context_sha256: 88ab28f4b9131917a0b85a612fa54006946d7c6806a2096ba6f0939f98a4912b
generated_at: 2026-12-19T04:21:30.461322+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/tier-parity.ts

## Purpose
Implements the "tier parity" audit. Outside `src/modules/`, the files should be identical on every fork tier, except for differences that `tier-parity.yaml` names with a reason. The audit only reports. It lists differences and never edits a branch. It is run by `npm run audit:tier-parity` and cited by the ddd-drift audit. The paired frontend carries a byte-identical copy of this file.

## Key elements
- `configSchema` / `TierParityConfig`: a zod schema and its inferred type for `tier-parity.yaml`.
  - `tiers`: at least two entries, each a `name` and a `ref` (the branch holding that tier), in merge-forward order.
  - `counted`: path prefixes that differ by design. They are counted but never listed.
  - `allowed`: entries with a `between` tier pair, a `path` (a file, or a folder ending in `/`) and a non-empty `reason`.
- `PairReport`: the result for one pair of neighbouring tiers. Its fields are `from`, `to`, `counted`, `allowed` (path plus reason), `unexplained` (the findings) and `staleEntries`.
- `loadConfig(file)`: reads the YAML and validates it against the schema. It throws a `ZodError` on a mismatch.
- `differingFiles(repo, from, to)`: runs `git diff --name-only -z --no-renames` between two refs, excluding `:!src/modules`. It returns sorted repo-relative paths. A rename shows up as a delete plus an add. It uses `gitEnvironment()` for the git environment and a 256 MB `maxBuffer`.
- `covers(entry, file)`: an internal helper. An entry ending in `/` matches by prefix. Any other entry must match the file path exactly.
- `tierParity(repo, config)`: compares each tier with the one before it. For each pair it:
  1. gets the differing files;
  2. drops those under a `counted` prefix and tallies them;
  3. matches the rest against the `allowed` entries for that exact pair, in `from`→`to` order;
  4. reports the remainder as `unexplained`;
  5. reports allow-list entries that match no differing file as `staleEntries`.
- `formatReport(reports)`: renders the reports as Markdown, with one `## from → to` section per pair. Each section gives the unexplained files, the allowed count, the counted count and any stale entries.

## Relationships
- `scripts/git-base.ts`: provides `gitEnvironment()`, which is passed as the environment for the `git diff` call.
- `scripts/audit/tier-parity/run-tier-parity.ts`: the neighbouring runner script. It most likely calls `loadConfig`, `tierParity` and `formatReport`, but the file itself doesn't show this.
- `tests/unit/scripts/audit/tier-parity.spec.ts`: the unit tests for this module.
- `tests/unit/scripts/mutation/ci/waves.spec.ts`: linked in the dependency graph. This file doesn't show how the two relate.

## Notes
- `tierParity` pairs `slice(1)` index `n` with the tier at index `n` of the original list, which is the tier before it. The comment in the code flags this.
- Allow-list entries are directional. `between` must match `[previous.name, tier.name]` exactly.
- `counted` files are excluded before allow-list matching. They can never be listed as unexplained, and they can't make an allow-list entry count as in use.
- The audit needs every tier's branch to resolve in the repo. An unresolvable ref makes `git diff` throw.
