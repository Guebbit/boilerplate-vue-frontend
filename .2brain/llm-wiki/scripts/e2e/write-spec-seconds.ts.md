---
source: scripts/e2e/write-spec-seconds.ts
source_sha256: 9bf10bfeebc4d38949902cf16e0ec672b81278511f3880b8a9f04332db4d5379
context_sha256: 766cd960406285a473c41862eb0539868bcbdfc470e149ead1a898db94f98441
generated_at: 2026-12-14T09:39:32.756411+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/write-spec-seconds.ts

## Purpose
A `tsx` CLI script that refreshes one session mode's table in the spec-seconds JSON file (`SPEC_SECONDS_FILE`, exported by `spec-durations.ts`) from an E2E durations report. It is the worker behind `npm run e2e:spec-seconds`. Run it as `npm run e2e:spec-seconds -- --mode <jwt|cookie> [<durations.jsonl>]`. The report defaults to this checkout's `reports/e2e/durations.jsonl`, or can be the nightly's `e2e-durations-*-<mode>` artifacts concatenated into one file. The result is meant to be committed.

## Key elements
This file has no exports. It runs top to bottom on import.
- **Argument parsing**: uses `node:util` `parseArgs` with a `--mode` string option and one optional positional, the report path.
- **`mode`**: the `--mode` value, matched against `SESSION_MODES`. If it is missing or unknown, the script calls `failScript` with an error and then `process.exit(1)`.
- **`REPO_ROOT`**: the repo root, resolved two directories up from this file. The spec globs are relative to it.
- **`existing`**: a `Set` of the functional specs that exist now. It comes from `globSync(FUNCTIONAL_SPEC_GLOBS)` with paths normalized to posix separators.
- **`medians`**: `medianSpecSeconds(positionals[0], existing)`, the median seconds per existing spec.
- **Write step**: reads the current `SPEC_SECONDS_FILE` if it exists. It then writes `withModeSeconds(current, mode, medians)` back as JSON with 4-space indentation and a trailing newline.

## Relationships
- `scripts/e2e/cypress-spec-globs.ts`: provides `FUNCTIONAL_SPEC_GLOBS`, which defines which specs count as existing.
- `scripts/e2e/spec-durations.ts`: provides `SESSION_MODES`, `SPEC_SECONDS_FILE`, `medianSpecSeconds` and `withModeSeconds`, and the `SessionMode` and `SpecSecondsFile` types. It holds the median and merge logic and the file location. This script only handles the CLI and file I/O.
- `scripts/fail-script.ts`: `failScript` reports errors for a bad `--mode` and for an empty result.

## Notes
- Only the chosen mode's table is replaced. The other mode's table is left alone, and the two modes are never pooled.
- Specs that no longer exist are dropped, because medians are computed only for the currently existing specs.
- If no existing spec has a recorded duration, which happens with a missing or empty report, the script calls `failScript` and writes nothing. This stops `{}` from wiping the committed weights.
- The existing JSON file is parsed with a type cast and no validation. The code comment says it is this tool's own writer output.
