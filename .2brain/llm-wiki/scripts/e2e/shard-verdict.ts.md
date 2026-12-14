---
source: scripts/e2e/shard-verdict.ts
source_sha256: 7bdb530cff0519a7e54cf712383f8a299c460f2b18cc40be3b5a32298795cdac
context_sha256: b23116faee76201b0d3f20d35da760c1b1f53ad8c6640e6fd82fcc762fd374b1
generated_at: 2026-12-14T07:49:42.708242+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shard-verdict.ts

## Purpose
Pure logic that decides whether an E2E (Cypress) shard really passed. It combines exit code, terminating signal, watchdog "hung" status, and the number of specs Cypress reported finishing into a single verdict. It exists because a shard killed externally or hung until a wrapper gave up could exit 0 with most specs never run, which previously produced a false green gate.

## Key elements
- `ShardOutcome` (interface): what the runner knows about a finished shard: `code` (null if ended by signal), `signal`, `hung`, `quietMinutes` (used in the message), `assigned` specs, and `ran` specs.
- `ShardVerdict` (type): `{ ok: true }` or `{ ok: false; reason: string }`.
- `countFinishedSpecs(output)`: strips ANSI codes with `stripVTControlCharacters`, then counts spec rows in the last Cypress final summary table. Only text after the last `(Run Finished)` marker is considered.
- `judgeShard(outcome)`: returns a verdict. Checks run in this order, and the first match wins:
  1. `hung` → `HUNG: no output for N min, process group killed`
  2. non-null `signal` → `ended by signal X`
  3. `code !== 0` → `exit code X`
  4. `ran < assigned` → `only X of Y specs ran (exit code 0 is not enough)`
  5. otherwise `{ ok: true }`

## Relationships
- `scripts/e2e/run-shards.ts` is the runner that gathers the shard's outcome. It is the natural consumer of `judgeShard` and `countFinishedSpecs`, since `ShardOutcome` is described as "what the runner knows". This file only contains the pure verdict logic.
- `tests/unit/scripts/e2e/shard-verdict.spec.ts` is the unit test for this module.
- `tests/unit/scripts/e2e/shard-process.spec.ts` is a related unit test in the same directory.

## Notes
- Colour codes are stripped before matching because CI runners colour the status marks, which would otherwise make the row regex match nothing.
- Rows are not de-duplicated by name. Long names are truncated in the table, so two specs can print the same name and both should count.
- A wrapped name's second line has no status mark, so it is not counted as a row.
- `plain.slice(plain.lastIndexOf(RUN_FINISHED) + 1)` is used for the slice. If the marker is absent, `lastIndexOf` returns -1 and the whole output is scanned from index 0.
- `SUMMARY_ROW` is a global regex (`gmu`) used via `matchAll`, so there is no shared `lastIndex` state between calls.
