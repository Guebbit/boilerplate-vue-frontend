---
source: scripts/cli.ts
source_sha256: a9e2e7b4a432de30ccc0bbc5032ddb7e4526a8998ab6acb4cd589c70b86ab46b
context_sha256: 94f7b92ecba9b29168069415003057b0ba34ea2248dc9067085f8a4c6309fd59
generated_at: 2026-12-14T09:29:19.414370+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/cli.ts

## Purpose
Small helpers for reading a script's command line (`--flag value` and `--flag=value`) using `node:util`'s `parseArgs`, instead of hand-rolled `indexOf`/`startsWith` parsing in each script. Parsing is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, matching how `npm run x -- --flag` passes through extra flags.

## Key elements
- `flagValue(flag)` — returns the string value of `--flag`, or `undefined` if the flag is absent or has no value.
- `hasFlag(flag)` — returns `true` if the boolean switch `--flag` was given on its own.
- `requiredPath(flag, root)` — reads a required path flag and returns it resolved against `root` via `path.resolve`. If the flag is missing, it prints `Missing required argument: --<flag> <path>` to stderr and calls `process.exit(1)`.
- `scriptArguments()` (private) — returns `process.argv.slice(2)`.

## Relationships
- The contract generators in `scripts/contracts/` are neighbors in the dependency graph: `generate-asyncapi-types.ts`, `generate-error-codes.ts`, `generate-operation-modules.ts`, `generate-permission-vocabulary.ts`, `generate-route-table.ts`, `generate-upload-types.ts` and `generated-file.ts`. They are the scripts that need argument parsing. The file itself doesn't show which helpers each one uses.
- `tests/unit/scripts/cli.spec.ts` is the unit test for these helpers.

## Notes
- `process.argv` is read at call time on every call, not cached. Tests can therefore set `process.argv` before calling a helper, and it avoids `parseArgs`' default `args`, which changes shape under `node -e`.
- Each helper re-parses the arguments with a single-option config, so there is no shared parsed state.
- `requiredPath` exits the process instead of throwing, so the caller never sees a failure. An ESLint `unicorn/no-process-exit` suppression documents this.
- Because of `strict: false`, `flagValue` will not complain about a flag given without a value. It simply returns `undefined`, which `requiredPath` treats as missing, as it does an empty string.
