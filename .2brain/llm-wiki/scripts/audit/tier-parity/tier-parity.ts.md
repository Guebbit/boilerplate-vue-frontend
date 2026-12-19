---
source: scripts/audit/tier-parity/tier-parity.ts
source_sha256: 7d870e08f32940c6a68456215e6cf2e7cf051ed37d29b23274b483f18b7ef081
context_sha256: b5ead46c5696318d83c3b9b613c672f3875b60fc9be8cec6c132557b34c859b8
generated_at: 2026-12-19T06:00:14.194949+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/tier-parity.ts

## Purpose
Checks that the files outside `src/modules/` are the same on every fork tier, except for differences that the tier-parity config names with a reason. It only reports. It never edits a branch. It runs through `npm run audit:tier-parity` and is cited by the ddd-drift audit. The paired frontend carries a byte-identical copy of this file.

## Key elements
- `configSchema` / `TierParityConfig`: the zod schema and inferred type for the tier-parity config file. It has these fields:
  - `tiers`: at least two entries, each with a `name` and a `ref` (branch), in merge-forward order.
  - `counted`: path prefixes that differ by design. They are counted but never listed.
  - `allowed`: entries with a `between` tier pair, a `path` (a file, or a folder ending in `/`) and a non-empty `reason`.
- `PairReport`: the result for one pair of neighbouring tiers. Its fields are `from`, `to`, `counted`, `allowed` (path plus reason), `unexplained` (the findings) and `staleEntries`.
- `loadConfig(file)`: reads and parses the YAML, then validates it with zod. It throws a `ZodError` if the file doesn't match the schema.
- `differingFiles(repo, from, to)`: runs `git diff --name-only -z --no-renames from to -- . :!src/modules`. It returns sorted repo-relative paths, and a rename shows up as a delete plus an add. It uses `gitEnvironment()` for the git environment and a 256 MB `maxBuffer`.
- `tierParity(repo, config)`: compares each tier with the one before it. For each pair it does the following:
  - Splits the differing files into counted (matching a `counted` prefix), allowed (covered by an entry for that pair) and unexplained.
  - Reports allow-list entries that match no differing file as stale.
- `formatReport(reports)`: renders the reports as Markdown, with one `## from → to` section per pair. Each section shows the unexplained files, the allowed count, the counted count and any stale entries.
- `covers` (private): a path matches an entry if it equals the entry, or if the entry ends in `/` and the path starts with it.

## Relationships
- `run-tier-parity.ts` is the runner for this module. It is probably the entry point behind `npm run audit:tier-parity`.
- `scripts/git-base.ts` provides `gitEnvironment()`, which is used for the `git diff` subprocess.
- `tests/unit/scripts/audit/tier-parity.spec.ts` is the unit test for these functions.
- `src/modules/account/module.ts` and `src/modules/` in general are excluded from the diff by the `:!src/modules` pathspec.
- `scripts/audit/ui-guidelines/register.yaml`, `shared/rules/browser-storage.yaml` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are graph neighbours. This file doesn't import or call them directly.

## Notes
- Only neighbouring tiers are compared, in the order given by `tiers`. An `allowed` entry applies only when its `between` pair equals `[previous.name, tier.name]` for that comparison.
- Counted files are excluded before allow-list matching. They can't be reported as unexplained, and they can't make an allow-list entry count as used.
- A stale entry is one with no differing in-scope file under it. This means the allow-list needs cleaning up.
- Each tier's `ref` must be resolvable as a branch in the repo being checked. `git diff` throws if it can't resolve a ref.
