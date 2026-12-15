---
source: scripts/audit/tier-parity/tier-parity.ts
source_sha256: 7d870e08f32940c6a68456215e6cf2e7cf051ed37d29b23274b483f18b7ef081
context_sha256: 792eab5f7a8517f614c5cfa88bc746ba47242be65306a2bd229959af0830e06e
generated_at: 2026-12-14T09:28:53.793494+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/tier-parity.ts

## Purpose
Report-only audit that checks that the files outside `src/modules/` are identical across the fork tiers (branches), except for differences that a YAML config file names with a reason. It never edits a branch. It is run by `npm run audit:tier-parity` and cited by the ddd-drift audit. The paired frontend carries a byte-identical copy of this file.

## Key elements
- `configSchema` / `TierParityConfig`: a zod schema and its inferred type for the parity config YAML.
  - `tiers`: at least two entries, each with a `name` and a `ref` (branch), in merge-forward order.
  - `counted`: path prefixes that differ by design. They are counted but never listed.
  - `allowed`: entries with a `between` pair of tier names, a `path` (a file, or a folder ending in `/`) and a non-empty `reason`.
- `PairReport`: the result for one pair of neighbouring tiers. Fields are `from`, `to`, `counted`, `allowed` (path plus reason), `unexplained` (the findings) and `staleEntries`.
- `loadConfig(file)`: reads and parses the YAML and validates it with the schema. It throws a `ZodError` on a mismatch.
- `differingFiles(repo, from, to)`: runs `git diff --name-only -z --no-renames` between two refs, excluding `src/modules` with a pathspec. It returns sorted repo-relative paths. A rename shows up as a delete plus an add. It uses `gitEnvironment()` as the environment and a 256 MB `maxBuffer`.
- `covers(entry, file)`: internal helper. An entry ending in `/` matches any file under that prefix. Otherwise it needs an exact path match.
- `tierParity(repo, config)`: diffs each tier against the tier before it. It does the following:
  - removes files under `counted` prefixes and counts them;
  - matches the remaining files against the allow-list entries for that pair;
  - reports the rest as `unexplained`;
  - flags allow-list entries that match no differing file as `staleEntries`.
- `formatReport(reports)`: renders the reports as Markdown. It writes one `## from → to` section per pair, with the unexplained files, the allowed count, the counted count and any stale entries.

## Relationships
- `run-tier-parity.ts` is the runner for this module. It presumably loads the config, calls `tierParity` and prints `formatReport`.
- `scripts/git-base.ts` provides `gitEnvironment()`, which is passed as the environment of the `git diff` call.
- `tests/unit/scripts/audit/tier-parity.spec.ts` is the unit test for these exports.
- `src/modules/account/module.ts` falls under the `src/modules/` path that `differingFiles` excludes from the diff.
- `scripts/audit/ui-guidelines/register.yaml` and `shared/rules/browser-storage.yaml` are graph neighbors. Nothing in this file refers to them directly.

## Notes
- `tierParity` pairs `config.tiers.slice(1)` with the tier before it by index, so comparisons only run between neighbouring tiers in the order given in the config.
- Allow-list entries apply only to the exact `between: [from, to]` pair, in that order.
- Stale entries are computed against the files left after the `counted` prefixes are removed.
- Each pair is diffed with `git` directly, so every tier branch must be resolvable in the repo. Otherwise `differingFiles` throws.
