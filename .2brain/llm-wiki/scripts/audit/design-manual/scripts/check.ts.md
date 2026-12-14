---
source: scripts/audit/design-manual/scripts/check.ts
source_sha256: 74dfc8b392e12b43aa77dfea78a229bd5646cd4ee387e74214c813bcec34865e
context_sha256: c1416d4f44cc95bc68ed1c35749a0dbea6d3a7517dbd8475a847d773c56225da
generated_at: 2026-12-14T07:39:40.036269+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/check.ts

## Purpose
A CLI script (`npm run audit:design:check -- <SCOPE>`) that validates the citations in a design-review report. It prints every row whose tile or `file:line` reference does not resolve and exits non-zero on any failure, so the calling skill can drop those rows and count them.

## Key elements
- **`scope`**: taken from `process.argv[2]`. If missing, it prints a usage message to stderr and exits 2.
- **Report file selection**: uses `<SCOPE>.verified.md` in `REPORT_DIR` if it exists. Otherwise it falls back to `<SCOPE>.findings.md`, which is what exists before the verifier has run.
- **Manifest file**: `manifest.json` in `CAPTURE_DIR`, parsed as `DesignCaptureManifest`.
- **Input check**: if the report or the manifest is missing, it prints which one is missing and exits 2.
- **`checkReport` call**: receives the report text and three inputs:
  - `manifestTiles`: a set of every `tile.path` across all `manifest.shots`.
  - `fileExists`: wraps `existsSync`.
  - `lineCount`: the file's line count (split on `\n`), or `undefined` if the file is missing.
- **Output**: one line per failure, in the form `row · column: reason`, followed by a summary line `<reportFile>: N rows checked, M problems`.

## Relationships
- `check-report.ts` provides `checkReport`, which does the actual row parsing and validation. This file only supplies the report text and the filesystem and manifest lookups.
- `manifest.ts` provides `CAPTURE_DIR`, `REPORT_DIR` and the `DesignCaptureManifest` type, which locate and type the input files.

## Notes
- Exit codes: 0 means no problems, 1 means citation failures, 2 means a usage or missing-input error.
- Any path passed to `fileExists` or `lineCount` is resolved by `existsSync` and `readFileSync` against the current working directory, since this file does no resolution of its own.
- A trailing newline in a checked file counts as an extra line, because the count is `split('\n').length`.
