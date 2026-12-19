---
source: scripts/cli.ts
source_sha256: a9e2e7b4a432de30ccc0bbc5032ddb7e4526a8998ab6acb4cd589c70b86ab46b
context_sha256: 4381b5c0935b3b9e8306473d82f1962e9c286b7bbdd7f20ec6ea124631765656
generated_at: 2026-12-19T04:22:36.491803+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/cli.ts

## Purpose
Shared command-line argument helpers for scripts. It wraps `node:util`'s `parseArgs` so scripts read `--flag value` and `--flag=value` consistently, instead of each hand-rolling `indexOf`/`startsWith` parsing. Parsing is deliberately lenient (`strict: false`): unknown flags and positionals are ignored, which matters because `npm run x -- --flag` passes along flags npm itself adds.

## Key elements
- `flagValue(flag)`: returns the string value of `--flag`, or `undefined` if the flag is absent or has no value. The flag name is given without its dashes.
- `hasFlag(flag)`: returns `true` when the bare switch `--flag` was passed.
- `requiredPath(flag, root)`: reads a path flag and returns it resolved against `root` with `path.resolve`. If the flag is missing, it prints `Missing required argument: --<flag> <path>` to stderr and exits with status 1.
- `scriptArguments()`: private helper returning `process.argv.slice(2)`.

## Relationships
The listed neighbors are the scripts that import these helpers: the contract generators in `scripts/contracts/` (`generate-asyncapi-types.ts`, `generate-error-codes.ts`, `generate-operation-modules.ts`, `generate-permission-vocabulary.ts`, `generate-route-table.ts`, `generate-upload-types.ts`, `generated-file.ts`), `scripts/mutation/ci/cli.ts`, and `scripts/mutation/run-diff.ts`. `tests/unit/scripts/cli.spec.ts` is the unit test.

## Notes
- `process.argv` is read on every call, not at module load. A test can set it before calling a helper, and `parseArgs`' own default differs under `node -e`.
- Each call parses the arguments again, declaring only the one flag it was asked about.
- `requiredPath` calls `process.exit(1)` directly, with an ESLint `unicorn/no-process-exit` suppression. Treat it as a usage-error exit, not something to catch.
- A flag with no value is treated as absent by `requiredPath`, because it checks `!value`. An empty string also counts as missing.
