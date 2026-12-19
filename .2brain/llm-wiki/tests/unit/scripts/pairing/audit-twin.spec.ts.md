---
source: tests/unit/scripts/pairing/audit-twin.spec.ts
source_sha256: 52fac99fe88d75af73037e492e6a8586efea07b691f27292e77c2fe4f3f377fc
context_sha256: d0dfd9c180491783156035d9b4b6c90dbb59f46299f2e3662952b68a28fb8480
generated_at: 2026-12-19T06:45:54.530244+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/pairing/audit-twin.spec.ts

## Purpose
Vitest unit tests for `scripts/pairing/audit-twin.ts`. That module checks that the audit rules and the tripwire files are identical in two sibling repos. The tests run against two temporary repo roots, so they need no real sibling checkout.

## Key elements
- `roots` / `afterEach`: collects every temp root a case creates and deletes them all after each test.
- `makeRoot(overrides)`: creates a temp directory holding every file in `AUDIT_TWIN_FILES`. Each file defaults to `# <file>\n- a rule\n`. An override replaces a file's content, and a `null` override leaves the file out. It returns the root path.
- `describe('compareAuditTwin')` cases:
  - Identical roots give `[]`.
  - A differing `scripts/audit/RULES.md` gives `{ file, status: 'drift' }`.
  - A differing `scripts/audit/check-clean.ts` gives the same `drift` result.
  - `RULES.md` lines that carry `PER_REPO_MARKER` are ignored when they differ.
  - A file missing from either side is reported as `missing-there` or `missing-here`.
- `describe('formatAuditTwinProblems')` cases:
  - An empty problem list gives `''`.
  - Each problem is rendered with its file and status, for example `scripts/audit/RULES.md: drift`.

## Relationships
- Imports `AUDIT_TWIN_FILES`, `PER_REPO_MARKER`, `compareAuditTwin` and `formatAuditTwinProblems` from `scripts/pairing/audit-twin.ts`, which is the code under test.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor. This file doesn't import it or reference it in any visible way.

## Notes
- The argument order of `compareAuditTwin` matters. The first argument is the sibling repo and the second is this repo. If the file is missing from the first, the status is `missing-there`. If it is missing from the second, the status is `missing-here`.
- The marker-ignoring test only covers `RULES.md`. The `check-clean.ts` test only covers plain drift.
