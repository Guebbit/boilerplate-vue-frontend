---
source: scripts/audit/css-invasive/report.ts
source_sha256: a3b58f029c553845a2aea2661efafd275c087e1dd796dccd1abbd2b916b2410a
context_sha256: e8e504b317f320954a00dff3beca66fc60d8adb9de0523e2c848ad9351ec2f71
generated_at: 2026-12-14T09:25:57.689805+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/css-invasive/report.ts

## Purpose
A `tsx` CLI (`npm run audit:css`) that runs the invasive-CSS scan and prints every hit. By default it prints a human-readable report. With `--json` it prints one JSON document, so an agent can plan fixes from it. It exits 0 after a completed scan, because the real gate is the css-invasiveness cross-cutting spec, not this script.

## Key elements
- `flags`: a `Set` of the command-line arguments (`process.argv.slice(2)`). Only `--json` is checked.
- `countsByCheck(findings)`: returns hits per `CheckId`. Every key of `CHECKS` is listed, including zeros.
- `humanHit(finding)`: formats one hit as a three-line block:
  - `file:line  [check]  anchor`
  - the snippet
  - `fix: ...`
- `print(findings)`: writes the report to stdout.
  - JSON mode emits `{ total, counts, hits }`, pretty-printed with 2-space indent.
  - Human mode emits the hit blocks, then a "Hits per check:" list of non-zero counts, then a total line.
- Top-level `scanApp().then(print)` call: runs the scan and prints the result. On error it writes `audit:css: <stack or message>` to stderr and exits with code 2.

## Relationships
- Imports `CHECKS`, `scanApp`, and the `CheckId` and `CssFinding` types from `./scan`. `scan.ts` does the detection and this file only formats and prints its results.
- `tests/unit/scripts/e2e/layout-findings.spec.ts` is a graph neighbor, but this file shows no direct interaction with it.

## Notes
- Exit codes: 0 means the scan completed, even when it found hits. 2 means the scan threw an error.
- Human mode prints only non-zero counts. The JSON `counts` object includes every check.
