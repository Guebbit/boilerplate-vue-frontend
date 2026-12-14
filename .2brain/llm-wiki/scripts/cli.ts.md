---
source: scripts/cli.ts
generated_at: 2026-12-14T07:41:35.842518+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/cli.ts

## Purpose
Small shared helper for reading a script's command line (`--flag value` and `--flag=value`) via `node:util`'s `parseArgs`, so individual scripts don't hand-roll `indexOf`/`startsWith` parsing. It is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, which matches how `npm run x -- --flag` passes through extra flags that npm adds itself.

## Key elements
- `scriptArguments()` (private): returns `process.argv.slice(2)`. It is read at call time so tests can set `process.argv`, and because `parseArgs`' own default behaves differently under `node -e`.
- `flagValue(flag)`: returns the string value of `--flag`, or `undefined` if the flag is absent or has no value.
- `hasFlag(flag)`: returns `true` if the bare switch `--flag` was given.
- `requiredPath(flag, root)`: reads a string flag and returns it as an absolute path via `path.resolve(root, value)`. If the flag is missing or empty, it prints `Missing required argument: --<flag> <path>` to stderr and calls `process.exit(1)`.

## Relationships
- The contract generators in `scripts/contracts/` (`generate-asyncapi-types.ts`, `generate-error-codes.ts`, `generate-operation-modules.ts`, `generate-permission-vocabulary.ts`, `generate-route-table.ts`, `generate-upload-types.ts`) are graph neighbors, as is `generated-file.ts`. They are the scripts this module's flag-reading helpers serve.
- `tests/unit/scripts/cli.spec.ts` tests this module. It can set `process.argv` because arguments are read at call time.

## Notes
- Flag names are passed without their leading dashes.
- `requiredPath` terminates the process instead of throwing, since a script has no caller to handle the error. This is why it carries an ESLint `unicorn/no-process-exit` suppression.
- Each call to `flagValue` or `hasFlag` re-parses the script's arguments with a single declared option. Nothing is cached, and no flags are registered in advance.
