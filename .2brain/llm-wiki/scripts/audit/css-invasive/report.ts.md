---
source: scripts/audit/css-invasive/report.ts
source_sha256: a3b58f029c553845a2aea2661efafd275c087e1dd796dccd1abbd2b916b2410a
context_sha256: e8e504b317f320954a00dff3beca66fc60d8adb9de0523e2c848ad9351ec2f71
generated_at: 2026-12-14T07:38:13.417396+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/css-invasive/report.ts

## Purpose
CLI entry point for `npm run audit:css`. It runs the invasive-CSS scan and prints every hit, either as a human-readable report or, with `--json`, as a single JSON document that an agent can use to plan fixes. It always exits 0 after a completed scan, because the actual gate is the css-invasiveness cross-cutting spec, not this script.

## Key elements
- `flags`: a `Set` of the command-line arguments (`process.argv.slice(2)`). Only `--json` is checked.
- `countsByCheck(findings)`: returns a `Record<CheckId, number>` with an entry for every check in `CHECKS`, including checks with zero hits.
- `humanHit(finding)`: formats one hit as three lines: `file:line  [check]  anchor`, then the snippet, then `fix: …`.
- `print(findings)`: writes the output.
  - JSON mode writes `{ total, counts, hits }`, pretty-printed with 2-space indentation.
  - Human mode writes the hit blocks separated by blank lines, then a "Hits per check:" list. Checks with a count of 0 are omitted from that list. A `total` line follows.
- Top-level `scanApp().then(print).catch(...)`: on an error, writes `audit:css: <stack or message>` to stderr and exits with code 2.

## Relationships
- Imports `CHECKS`, `scanApp`, and the types `CheckId` and `CssFinding` from `scan.ts`. That file does the scanning; this one only formats and prints the results.
- `tests/unit/scripts/e2e/layout-findings.spec.ts` is a graph neighbor, but this file contains no direct reference to it.

## Notes
- Exit codes: 0 when the scan completes (even with hits), 2 when the scan throws.
- Importing the module runs the scan immediately, since the scan call is at top level. It is meant to be run as a script (`#!/usr/bin/env tsx`).
- In human mode, the per-check list shows only non-zero counts. The JSON `counts` object includes every check.
