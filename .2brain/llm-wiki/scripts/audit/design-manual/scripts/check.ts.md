---
source: scripts/audit/design-manual/scripts/check.ts
source_sha256: 74dfc8b392e12b43aa77dfea78a229bd5646cd4ee387e74214c813bcec34865e
context_sha256: c1416d4f44cc95bc68ed1c35749a0dbea6d3a7517dbd8475a847d773c56225da
generated_at: 2026-12-24T23:24:13.335338+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/check.ts

## Purpose
CLI script behind `npm run audit:design:check -- <SCOPE>`. It validates the citations in a design review report. It checks that each row's screenshot tile exists in the capture manifest and that each `file:line` reference points to a real file and line. It prints every row that fails. It exits 1 on any failure so the calling skill can drop those rows and count them.

## Key elements
- **`scope`**: read from `process.argv[2]`. It names the report files. If it's missing, the script writes usage to stderr and exits 2.
- **Report selection**: uses `<REPORT_DIR>/<scope>.verified.md` if it exists. Otherwise it falls back to `<scope>.findings.md`, which is what exists before the verifier has run.
- **Manifest loading**: parses `<CAPTURE_DIR>/manifest.json` as a `DesignCaptureManifest`.
- **`checkReport` call**: receives the report text plus three inputs:
  - `manifestTiles`: a `Set` of every `tile.path` across all `shots` in the manifest.
  - `fileExists`: wraps `existsSync`.
  - `lineCount`: the number of `\n`-split lines in a file, or `undefined` if the file is missing.
- **Output**: prints one line per failure as `row · column: reason`. It ends with a summary line, `<reportFile>: N rows checked, M problems`.

## Relationships
- **`check-report.ts`**: provides `checkReport`, which holds the validation logic and returns `{ checked, failures }`. This script supplies the file-system access and the manifest tile set, and it handles printing.
- **`manifest.ts`**: provides `CAPTURE_DIR`, `REPORT_DIR` and the `DesignCaptureManifest` type, which locate and type the inputs.

## Notes
- Exit codes: `0` means no problems, `1` means citation failures, and `2` means a usage or missing-input error. The missing-input cases are a missing scope, report file or manifest.
- The missing-file message names only one file. It reports the manifest if the report exists, and the report otherwise.
- Line counts come from splitting on `\n`, so a trailing newline adds one extra line.
- Failures go to stdout and usage errors go to stderr.
