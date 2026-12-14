---
source: scripts/audit/run-check-clean.ts
source_sha256: 1440a67f548c8615ebe5ab12c187cc4f34d2a6ed720c150b49398a600850399f
context_sha256: a250385511721c3f3e77eff8d5ffbfb22f01005e85fafea176bfae419aab7834
generated_at: 2026-12-14T07:40:24.383681+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/run-check-clean.ts

## Purpose
Executable entry point (`#!/usr/bin/env tsx`) for the audit tripwire described in `scripts/audit/RULES.md`, rule 6. It is a thin wrapper that forwards command-line arguments to `main` in `check-clean.ts` and uses its return value as the process exit code.

## Key elements
- **Top-level statement**: `process.exitCode = main(process.argv.slice(2));` is the only logic in the file.
- **Commands** (via `npm run audit:check-clean -- ...`):
  - `snapshot <run-folder> [--repo <path>...]`
  - `compare <run-folder> [--repo <path>...]`
- **Exit codes**: 0 = clean, 1 = it lists what changed, 2 = bad usage.

## Relationships
- Imports `main` from `./check-clean` (`scripts/audit/check-clean.ts`), which holds the actual snapshot/compare implementation. This file only passes it the arguments and sets the exit code.

## Notes
- The tripwire reports a write after the fact. It does not prevent one.
- The current directory is always audited. `--repo` adds more repositories, such as the paired frontend.
- `main` is synchronous as written here: its return value is assigned directly to `process.exitCode` with no `await`.
