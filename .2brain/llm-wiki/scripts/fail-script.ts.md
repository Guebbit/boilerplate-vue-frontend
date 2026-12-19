---
source: scripts/fail-script.ts
source_sha256: b156b5263aabfd5fac59c4742e6b01e30c9af5fa5cf2cfc14fc13edc143a04b6
context_sha256: f356d40bf92c0a8fd98db7e5b8f334e0f4eddc47d0100b4d2123120a8a23fb06
generated_at: 2026-12-19T06:03:12.898547+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/fail-script.ts

## Purpose
A last-resort handler for a script's top-level promise. It reports what failed and sets a non-zero exit code. It has no imports, so a docs generator can use it without loading the logger, config or Mongoose, which `<paired-backend>/scripts/run-script.ts` does load.

## Key elements
- `failScript(error: unknown): void`: logs `'Script failed.'` and the error with `console.error`, then sets `process.exitCode = 1`. It doesn't call `process.exit`, so the process ends naturally.

## Relationships
The neighbor files are `scripts/contracts/generate-shared-rules.ts`, `scripts/e2e/run-shards.ts`, `scripts/e2e/write-spec-seconds.ts`, `scripts/mutation/ci/cli.ts`, `scripts/mutation/run-diff.ts` and `scripts/mutation/run-tests.ts`. They are linked to this file in the dependency graph, which suggests they are its consumers. The file content doesn't show how each one uses it. The intended call pattern is `main().catch(failScript)` in scripts that don't go through `runScript`.

## Notes
- It's meant for scripts that don't use `runScript`. The module comment names `<paired-backend>/scripts/run-script.ts` as the heavier alternative.
- Keep this file free of imports. That is the reason it's a separate file.
