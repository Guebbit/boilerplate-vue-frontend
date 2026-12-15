---
source: scripts/audit/run-check-clean.ts
source_sha256: 1440a67f548c8615ebe5ab12c187cc4f34d2a6ed720c150b49398a600850399f
context_sha256: a250385511721c3f3e77eff8d5ffbfb22f01005e85fafea176bfae419aab7834
generated_at: 2026-12-14T09:28:27.091729+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/run-check-clean.ts

## Purpose
Executable entry point (`#!/usr/bin/env tsx`) for the audit tripwire described in `scripts/audit/RULES.md`, rule 6. It forwards command-line arguments to `main` in `check-clean.ts` and uses the return value as the process exit code. It reports a write after the fact; it does not prevent one.

## Key elements
- Top-level statement: `process.exitCode = main(process.argv.slice(2))`. This is the file's only logic.
- Usage (from the module doc):
  - `npm run audit:check-clean -- snapshot <run-folder> [--repo <path>...]`
  - `npm run audit:check-clean -- compare <run-folder> [--repo <path>...]`
- Exit codes: `0` = clean, `1` = it lists what changed, `2` = bad usage.
- Audited locations: the current directory is always audited. `--repo` adds more, such as the paired frontend.

## Relationships
- Imports `main` from `./check-clean` (`scripts/audit/check-clean.ts`). That module implements the `snapshot` and `compare` behavior and returns the exit code. This file only passes it the command-line arguments and uses its return value as the exit code.

## Notes
- It sets `process.exitCode` instead of calling `process.exit()`, so pending output can flush before the process ends. This assumes `main` returns the code synchronously, as the assignment shows.
