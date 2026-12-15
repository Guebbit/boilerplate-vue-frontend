---
source: scripts/e2e/shard-verdict.ts
source_sha256: 7bdb530cff0519a7e54cf712383f8a299c460f2b18cc40be3b5a32298795cdac
context_sha256: b23116faee76201b0d3f20d35da760c1b1f53ad8c6640e6fd82fcc762fd374b1
generated_at: 2026-12-14T09:37:29.803295+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shard-verdict.ts

## Purpose
Pure logic that decides whether an E2E (Cypress) shard really passed. It combines exit code, terminating signal, watchdog "hung" flag, and the number of specs Cypress reported finishing into a single verdict. It exists because a shard killed externally, or hung until a wrapper gave up, can exit 0 with most specs never run, so trusting the exit code alone produced a green gate.

## Key elements
- `ShardOutcome` (interface): what the runner knows about a finished shard: `code` (null if ended by signal), `signal`, `hung`, `quietMinutes` (max allowed silence, used in the message), `assigned` specs and `ran` specs.
- `ShardVerdict` (type): `{ ok: true }` or `{ ok: false; reason: string }`.
- `countFinishedSpecs(output)`: counts spec rows in the last Cypress final summary table.
  - Strips ANSI/VT control codes first, since CI colours the status marks.
  - Only text after the last `(Run Finished)` marker is counted.
  - Rows are matched by a regex for a status mark (`✔ ✖ − -`), a name and a duration (`mm:ss` or a number of milliseconds followed by `ms`).
- `judgeShard(outcome)`: returns the verdict. Checks run in order, and the first failing one is reported:
  1. `hung`: `HUNG: no output for N min, process group killed`
  2. non-null `signal`: `ended by signal <signal>`
  3. non-zero `code`: `exit code <code>`
  4. `ran < assigned`: `only X of Y specs ran (exit code 0 is not enough)`
  5. otherwise `{ ok: true }`

## Relationships
- `scripts/e2e/run-shards.ts` is the runner that supplies the observed outcome. This file's comments say the runner knows the process facts, and the watchdog kills a silent shard.
- `tests/unit/scripts/e2e/shard-verdict.spec.ts` is the unit test for this module.
- `tests/unit/scripts/e2e/shard-process.spec.ts` is a related test in the same directory.

## Notes
- The module is pure: it does no I/O and spawns nothing. Its only import is `stripVTControlCharacters` from `node:util`.
- Rows are not de-duplicated by name. Long names are truncated in the table, so two specs can print the same name and both count.
- A wrapped name's second line has no status mark, so it is not counted as a row.
- Slicing starts at `lastIndexOf('(Run Finished)') + 1`. If the marker is absent, `lastIndexOf` returns -1 and the whole output is scanned.
- Order in `judgeShard` matters because the most specific cause is named first.
