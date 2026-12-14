---
source: scripts/e2e/write-spec-seconds.ts
source_sha256: 9bf10bfeebc4d38949902cf16e0ec672b81278511f3880b8a9f04332db4d5379
context_sha256: 766cd960406285a473c41862eb0539868bcbdfc470e149ead1a898db94f98441
generated_at: 2026-12-14T07:51:47.809348+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/write-spec-seconds.ts

## Purpose
A CLI script (run via `npm run e2e:spec-seconds -- --mode <jwt|cookie> [<durations.jsonl>]`) that refreshes one session mode's table in the per-spec seconds file, whose path is `SPEC_SECONDS_FILE` from `./spec-durations`. It builds the table from an e2e durations report. It computes the median seconds per functional spec, drops specs that no longer exist, and writes the result back. The output is meant to be committed.

## Key elements
- **`parseArgs` call**: reads the required `--mode` option and an optional positional report path.
- **`mode`**: the `--mode` value matched against `SESSION_MODES`. If it is missing or invalid, the script calls `failScript` and then `process.exit(1)`.
- **`REPO_ROOT`**: the repo root, resolved two directories up from this file. Spec globs are relative to it.
- **`existing`**: a `Set` of every functional spec found by `globSync(FUNCTIONAL_SPEC_GLOBS)`, normalised to posix paths.
- **`medians`**: the result of `medianSpecSeconds(positionals[0], existing)`.
- **Write step**: reads the current `SPEC_SECONDS_FILE` if it exists, merges the new medians with `withModeSeconds(current, mode, medians)`, and writes it as 4-space-indented JSON with a trailing newline.

## Relationships
- `./cypress-spec-globs`: supplies `FUNCTIONAL_SPEC_GLOBS`, which defines which specs count as existing.
- `./spec-durations`: supplies `SESSION_MODES`, `SPEC_SECONDS_FILE`, `medianSpecSeconds`, `withModeSeconds` and the `SessionMode` and `SpecSecondsFile` types. It holds the median and merge logic, and this script only wires it up.
- `../fail-script`: `failScript` reports errors for an invalid mode and for an empty result.

## Notes
- The mode is required. Only that mode's table is replaced, and the other mode's table is left alone. The two modes are never pooled.
- If no existing spec has a recorded duration, which means the report is missing or empty, the script fails and writes nothing. This stops it from overwriting the committed weights with `{}`.
- The default report is `reports/e2e/durations.jsonl` in this checkout. The doc comment says nightly `e2e-durations-*-<mode>` artifacts can be concatenated into one file and passed instead.
- The existing JSON file is cast to `SpecSecondsFile` without validation, on the basis that this script's own writer produced it.
- The script is only a thin entry point. It has no exports, and its logic runs at module load.
