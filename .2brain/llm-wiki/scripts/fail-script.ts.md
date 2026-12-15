---
source: scripts/fail-script.ts
generated_at: 2026-12-15T05:16:00.559238+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/fail-script.ts

## Purpose
Last-resort handler for a script's top-level promise: it logs that the script failed and sets a non-zero exit code. It lives in its own import-free file so a docs generator can use it without loading the logger, config, or Mongoose that the paired backend's `scripts/run-script.ts` pulls in.

## Key elements
- `failScript(error: unknown): void` is the only export. It calls `console.error('Script failed.', error)` and sets `process.exitCode = 1`. Intended usage is `main().catch(failScript)`.

## Relationships
The neighbors (`scripts/contracts/generate-shared-rules.ts`, `scripts/e2e/run-shards.ts`, `scripts/e2e/write-spec-seconds.ts`, `scripts/mutation/run-tests.ts`) are related to this file through the dependency graph. They are presumably scripts that use it as their top-level `.catch` handler. The file's own content doesn't show which of them do. It has no imports of its own.

## Notes
- It sets `process.exitCode` and doesn't call `process.exit()`, so pending async work and stream flushing can finish before the process ends.
- It's meant for scripts that don't go through `runScript`, which is the heavier backend runner.
