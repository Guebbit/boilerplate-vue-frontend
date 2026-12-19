---
source: scripts/fail-script.ts
source_sha256: b156b5263aabfd5fac59c4742e6b01e30c9af5fa5cf2cfc14fc13edc143a04b6
context_sha256: f356d40bf92c0a8fd98db7e5b8f334e0f4eddc47d0100b4d2123120a8a23fb06
generated_at: 2026-12-19T04:25:07.572504+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/fail-script.ts

## Purpose
A last-resort handler for a script's top-level promise. It logs that the script failed and sets a non-zero exit code. It lives in its own file and has no imports. That lets a docs generator use it without loading the logger, the config or Mongoose, which `<paired-backend>/scripts/run-script.ts` does load.

## Key elements
- `failScript(error: unknown): void` is the only export. It calls `console.error('Script failed.', error)` and sets `process.exitCode = 1`. It does not call `process.exit()`.

## Relationships
The neighbor scripts are `scripts/contracts/generate-shared-rules.ts`, `scripts/e2e/run-shards.ts`, `scripts/e2e/write-spec-seconds.ts`, `scripts/mutation/ci/cli.ts`, `scripts/mutation/run-diff.ts` and `scripts/mutation/run-tests.ts`. They are related to this file through the dependency graph. The file's own content doesn't show how each one uses it. The documented usage is `main().catch(failScript)` in scripts that don't go through `runScript`.

## Notes
- Because it only sets `process.exitCode`, the process exits naturally once the event loop drains. Open handles can delay the exit.
- The error is logged as-is with `console.error`. No logger or formatting is applied.
