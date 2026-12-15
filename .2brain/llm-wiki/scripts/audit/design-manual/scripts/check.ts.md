---
source: scripts/audit/design-manual/scripts/check.ts
generated_at: 2026-12-14T09:27:34.873028+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/check.ts

## Purpose
A CLI script (run via `npm run audit:design:check -- <SCOPE>`) that validates the citations in a design review report. It prints every report row whose tile or `file:line` reference does not resolve, and exits 1 on any failure so the calling skill can drop those rows and count them.

## Key elements
- **`scope`**: taken from `process.argv[2]`. If it is missing, the script prints usage to stderr and exits 2.
- **Report file selection**: uses `<SCOPE>.verified.md` in `REPORT_DIR` if it exists. Otherwise it falls back to `<SCOPE>.findings.md`, which is what exists before the verifier has run.
- **Manifest loading**: reads and parses the capture's `manifest.json` (located in `CAPTURE_DIR`) as a `DesignCaptureManifest`.
- **`checkReport` call**: receives the report text plus three inputs:
  - `manifestTiles`: a `Set` of every tile `path` across all `manifest.shots`.
  - `fileExists`: wraps `existsSync`.
  - `lineCount`: returns the file's line count (split on `\n`), or `undefined` if the file is missing.
- **Output**: one stdout line per failure, formatted `row · column: reason`. A summary line follows: `<reportFile>: N rows checked, M problems`.

## Relationships
- **`check-report.ts`**: provides `checkReport`, which does the actual row and citation checking. This script only gathers inputs and prints the results.
- **`manifest.ts`**: provides `CAPTURE_DIR`, `REPORT_DIR` and the `DesignCaptureManifest` type, which locate and type the input files.

## Notes
- Exit codes: `0` means all citations resolved, `1` means at least one problem, and `2` means a usage error or a missing report or manifest file.
- The missing-file check reports only one path in its error. It names the manifest if the report exists, and the report otherwise.
- `lineCount` counts the `split('\n')` segments, so a trailing newline adds one to the count.
- Paths passed to `fileExists` and `lineCount` are used as given, so they resolve relative to the process's current working directory.
