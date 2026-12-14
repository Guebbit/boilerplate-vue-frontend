---
source: scripts/audit/tier-parity/tier-parity.ts
source_sha256: 7d870e08f32940c6a68456215e6cf2e7cf051ed37d29b23274b483f18b7ef081
context_sha256: aca905ddc5922538d9549461dae63e0fcaea4f4576fc7e2f4c1aca93f6f33e8a
generated_at: 2026-12-14T07:40:44.254063+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/tier-parity.ts

## Purpose
Report-only audit that checks the files outside `src/modules/` are identical across every fork tier, except for differences that `tier-parity.yaml` explicitly allows with a reason. It never edits a branch. It is run by `npm run audit:tier-parity` and cited by the ddd-drift audit. The paired frontend carries a byte-identical copy of this file.

## Key elements
- `configSchema` / `TierParityConfig`: the zod schema and inferred type for `tier-parity.yaml`. It has `tiers` (name plus branch `ref`, at least 2, in merge-forward order), `counted` (path prefixes that differ by design), and `allowed` (entries with a `between` tier pair, a `path`, and a non-empty `reason`).
- `PairReport`: the result for one pair of neighbouring tiers. Its fields are `from`, `to`, `counted`, `allowed` (path plus reason), `unexplained` (the findings), and `staleEntries`.
- `loadConfig(file)`: reads and parses the YAML, then validates it. It throws a `ZodError` if the file does not match the schema.
- `differingFiles(repo, from, to)`: runs `git diff --name-only -z --no-renames` between two refs, excluding `src/modules` with a pathspec. It returns sorted paths, and a rename counts as a delete plus an add.
- `covers(entry, file)` (internal): an entry ending in `/` matches by prefix. Otherwise it matches the exact file.
- `tierParity(repo, config)`: compares each tier with the one before it. For each pair it splits the differing files into counted (under a `counted` prefix), allowed (matched by an allow-list entry for that pair), unexplained, and stale allow-list entries (entries matching no differing file).
- `formatReport(reports)`: renders the reports as Markdown, one `## from → to` section per pair. Each section lists the unexplained files, the allowed count, the counted count and any stale entries.

## Relationships
- `tier-parity.yaml`: the config file that `loadConfig` reads.
- `run-tier-parity.ts`: the entry point for the audit. It presumably calls these exports, though its content is not shown here.
- `scripts/git-base.ts`: provides `gitEnvironment()`, the environment passed to the `git` child process.
- `tests/unit/scripts/audit/tier-parity.spec.ts`: the unit tests for this module.
- `scripts/audit/ddd-drift/SKILL.md`: the ddd-drift audit, which cites this audit.

## Notes
- The `slice(1)` plus index pairing in `tierParity` relies on `index` being the position of the previous tier in `config.tiers`.
- Only `allowed` entries whose `between` matches the exact (previous, current) tier names apply to a pair.
- Counted files are only tallied and never listed, even when they would otherwise be unexplained.
- Because the diff runs on branch refs, all tier branches must exist in the repo. An unresolvable ref makes git throw.
