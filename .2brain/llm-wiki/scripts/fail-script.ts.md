---
source: scripts/fail-script.ts
generated_at: 2026-12-14T07:54:07.739447+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/fail-script.ts

## Purpose
A last-resort handler for a script's top-level promise. It logs that the script failed and sets a non-zero exit code. It is deliberately a separate file with no imports, so a docs generator can use it without loading the logger, the config or Mongoose, which the paired backend's `scripts/run-script.ts` pulls in.

## Key elements
- `failScript(error: unknown): void` is the only export. It calls `console.error('Script failed.', error)` and sets `process.exitCode = 1`. Intended usage is `main().catch(failScript)` for scripts that do not go through `runScript`.

## Relationships
The neighbor scripts (`scripts/contracts/generate-shared-rules.ts`, `scripts/e2e/run-shards.ts`, `scripts/e2e/write-spec-seconds.ts`, `scripts/mutation/run-tests.ts`) are linked to this file in the dependency graph. This file imports nothing, and the source doesn't show how each neighbor uses it beyond the documented `main().catch(failScript)` pattern.

## Notes
- It sets `process.exitCode` rather than calling `process.exit()`, so pending work and output flushing can finish before the process ends.
- It does not rethrow, and it does no cleanup or structured logging. It only uses `console.error`.
