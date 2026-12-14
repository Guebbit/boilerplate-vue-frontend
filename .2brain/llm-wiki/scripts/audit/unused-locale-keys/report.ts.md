---
source: scripts/audit/unused-locale-keys/report.ts
source_sha256: a910a2743a9e578f88496c84eb30031c6245fd48a49fab5a3d3ddd5ca8eed5b4
context_sha256: 390540eb6e160d1a2dcce04070fb46f0eb2ece56eefc76c471d5449116b03069
generated_at: 2026-12-14T07:41:19.452599+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/unused-locale-keys/report.ts

## Purpose
A small CLI entry point (run via `npm run audit:locale-keys`, using `tsx`) that prints every locale key that nothing reads. It is a report only: it always exits 0 and edits nothing, so it is not a gate for CI or other checks.

## Key elements
- **Top-level script body** – the file exports nothing. It calls `scanLocaleKeys()` and destructures `{ unused, files }` from the result.
- **Output** – each entry in `unused` is printed on its own line with `console.info`. A summary follows: `N unused key(s) across M file(s).`

## Relationships
- Imports `scanLocaleKeys` from `./scan` (`scripts/audit/unused-locale-keys/scan.ts`). The scanning logic lives there. This file only formats and prints what `scan.ts` returns: `unused` (lines to print) and `files` (a count).

## Notes
- The report does not set a non-zero exit code when unused keys are found, so it cannot fail a build.
- `unused` entries are printed as-is. Their format is decided by `scan.ts`.
