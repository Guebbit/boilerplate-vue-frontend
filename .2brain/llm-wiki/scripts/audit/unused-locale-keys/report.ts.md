---
source: scripts/audit/unused-locale-keys/report.ts
source_sha256: a910a2743a9e578f88496c84eb30031c6245fd48a49fab5a3d3ddd5ca8eed5b4
context_sha256: 390540eb6e160d1a2dcce04070fb46f0eb2ece56eefc76c471d5449116b03069
generated_at: 2026-12-14T09:29:06.631752+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/unused-locale-keys/report.ts

## Purpose
A small CLI entry point (run via `npm run audit:locale-keys`, using `tsx`) that prints every locale key that nothing reads. It is a report, not a gate: it always exits 0 and edits nothing.

## Key elements
- **Top-level script body** – calls `scanLocaleKeys()` and destructures `{ unused, files }` from the result.
- **Output loop** – prints each entry of `unused` with `console.info`, one per line.
- **Summary line** – prints `N unused key(s) across M file(s).` after a blank line, with both numbers converted via `String()`.

The file has no exports or functions of its own.

## Relationships
- Imports `scanLocaleKeys` from `./scan` (`scan.ts`), which does the actual scanning. This file only formats and prints the result.
- From its usage here, `scanLocaleKeys()` returns an object with `unused` (an iterable of printable lines, with a `.length`) and `files` (a count of files).

## Notes
- It never sets a non-zero exit code, so it can't fail CI on unused keys.
- Everything goes to `console.info`, including the summary line.
