---
source: scripts/fail-script.ts
source_sha256: b156b5263aabfd5fac59c4742e6b01e30c9af5fa5cf2cfc14fc13edc143a04b6
context_sha256: e6b9f4c8f7f405cea06fdd37fca5e35a397b2923a0f72fb0bbc74ae56b30b0aa
generated_at: 2026-12-14T09:42:04.724282+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/fail-script.ts

## Purpose

A last-resort handler for a script's top-level promise. It reports that the script failed and sets a non-zero exit code. It has no imports, so a docs generator can use it without loading the logger, config, or Mongoose, which `<paired-backend>/scripts/run-script.ts` does load.

## Key elements

- `failScript(error: unknown): void`: logs `'Script failed.'` plus the error with `console.error`, then sets `process.exitCode = 1`. It does not call `process.exit()` and does not rethrow.

## Relationships

The neighbors listed in the graph are `scripts/contracts/generate-shared-rules.ts`, `scripts/e2e/run-shards.ts`, `scripts/e2e/write-spec-seconds.ts` and `scripts/mutation/run-tests.ts`. They are the scripts that fit its documented use, `main().catch(failScript)`, for scripts that don't go through `runScript`. The file itself imports nothing and only exports `failScript`.

## Notes

- Setting `process.exitCode` instead of calling `process.exit()` lets pending output flush and the process end on its own.
- It is meant for scripts that bypass `runScript`. Scripts using `runScript` get logging and config setup, which this file deliberately avoids.
