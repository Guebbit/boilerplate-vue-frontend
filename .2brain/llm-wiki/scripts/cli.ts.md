---
source: scripts/cli.ts
source_sha256: a9e2e7b4a432de30ccc0bbc5032ddb7e4526a8998ab6acb4cd589c70b86ab46b
context_sha256: 94f7b92ecba9b29168069415003057b0ba34ea2248dc9067085f8a4c6309fd59
generated_at: 2026-12-15T05:13:42.183771+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/cli.ts

## Purpose
Small helper module for reading a script's command line (`--flag value` and `--flag=value`) using `node:util`'s `parseArgs`, so individual scripts don't hand-roll `indexOf`/`startsWith` parsing. Parsing is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, which matches how `npm run x -- --flag` already passes along extra flags.

## Key elements
- `flagValue(flag)` — returns the string value of `--flag`, or `undefined` if the flag is absent or has no value.
- `hasFlag(flag)` — returns `true` if the boolean switch `--flag` was given on its own.
- `requiredPath(flag, root)` — reads a string flag and returns it resolved against `root` with `path.resolve`. If the flag is missing, it prints `Missing required argument: --<flag> <path>` to stderr and calls `process.exit(1)`.
- `scriptArguments` (private) — returns `process.argv.slice(2)`.

## Relationships
- The generator scripts under `scripts/contracts/` are its neighbors: `generate-asyncapi-types.ts`, `generate-error-codes.ts`, `generate-operation-modules.ts`, `generate-permission-vocabulary.ts`, `generate-route-table.ts` and `generate-upload-types.ts`. `generated-file.ts` is in the same directory. They are the scripts this module serves, so they would use these helpers to read their flags. The file content doesn't show which helper each one calls.
- `tests/unit/scripts/cli.spec.ts` is the unit test for this module.

## Notes
- `process.argv` is read on each call, not cached at import time. Tests can therefore set `process.argv` before calling a helper. The code comment also says `parseArgs`' own default `args` changes shape under `node -e`.
- Each call to `flagValue` or `hasFlag` re-parses the arguments with a single option declared, so each flag is looked up independently.
- `requiredPath` exits the process rather than throwing (an ESLint `unicorn/no-process-exit` suppression explains this). A caller, or a test, that hits the missing-flag case therefore needs to stub `process.exit`.
