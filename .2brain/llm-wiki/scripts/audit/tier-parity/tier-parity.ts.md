---
source: scripts/audit/tier-parity/tier-parity.ts
source_sha256: 7d870e08f32940c6a68456215e6cf2e7cf051ed37d29b23274b483f18b7ef081
context_sha256: aa536d5a367a2b4317e23fe080b1c59cead77784394c417c45bdb18a0809e3b4
generated_at: 2026-12-15T05:13:20.294694+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/tier-parity.ts

## Purpose

Checks that the files outside `src/modules/` are identical across every fork tier, apart from differences that `tier-parity.yaml` names with a reason. It only reports. It never edits a branch. It runs through `npm run audit:tier-parity` and is cited by the ddd-drift audit. A byte-identical copy lives in the paired frontend.

## Key elements

- `configSchema` / `TierParityConfig`: a zod schema and the type inferred from it for `tier-parity.yaml`. It has these fields:
  - `tiers`: at least two entries, each with a `name` and a `ref` (branch), listed in merge-forward order.
  - `counted`: path prefixes that differ by design. They are counted but not listed.
  - `allowed`: entries with `between` (a pair of tier names), `path` (a file, or a folder ending in `/`) and a non-empty `reason`.
- `PairReport`: the result for one neighbouring pair. Its fields are `from`, `to`, `counted`, `allowed` (path plus reason), `unexplained` (the findings) and `staleEntries`.
- `loadConfig(file)`: reads and parses the YAML, then validates it against the schema. It throws a `ZodError` on a mismatch.
- `differingFiles(repo, from, to)`: runs `git diff --name-only -z --no-renames` between two refs, excluding `:!src/modules`. It returns sorted repo-relative paths. A rename shows up as a delete plus an add. It throws if git can't resolve a ref.
- `covers(entry, file)`: an internal helper. An entry ending in `/` matches by prefix. Any other entry must match the path exactly.
- `tierParity(repo, config)`: compares each tier with the one before it. For each pair it does the following:
  1. It diffs the two tier refs.
  2. It splits out files under `counted` prefixes.
  3. It matches the remaining files against the `allowed` entries for that exact `[from, to]` pair.
  4. It reports the files nothing explains as `unexplained`.
  5. It reports allow-list entries that match no differing file as `staleEntries`.
- `formatReport(reports)`: renders the reports as Markdown, one `## from → to` section per pair. Each section gives the unexplained files, the allowed count, the counted count and any stale entries.

## Relationships

- `run-tier-parity.ts` is the runner behind `npm run audit:tier-parity`. It calls these exports.
- `scripts/git-base.ts` provides `gitEnvironment()`, which `differingFiles` passes as the environment for its `git` subprocess.
- `scripts/audit/ddd-drift/SKILL.md` cites this audit.
- `tests/unit/scripts/audit/tier-parity.spec.ts` covers this module.

## Notes

- `allowed` entries only apply to the exact ordered pair in `between`, which must match neighbouring tiers' names. An entry for a non-adjacent pair never matches.
- Files under `counted` prefixes are excluded before allow-list matching, so an allow entry can't cover them. Such files also don't appear in `unexplained`.
- Stale-entry detection only looks at in-scope files, meaning those not under a `counted` prefix.
- The `index` in the `tierParity` map is used to look up the previous tier. `slice(1)` offsets the index by one.
- Comparisons use git refs from a single repo, so every tier's branch must be present locally. The `maxBuffer` is 256 MB.
