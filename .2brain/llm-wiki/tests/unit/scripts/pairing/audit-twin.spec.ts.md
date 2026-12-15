---
source: tests/unit/scripts/pairing/audit-twin.spec.ts
source_sha256: 52fac99fe88d75af73037e492e6a8586efea07b691f27292e77c2fe4f3f377fc
context_sha256: 503f912374d9e7b7e14d0f448f01874c5c941c1bfc5dcec34321ab3b54cdc85f
generated_at: 2026-12-14T12:40:27.465278+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/pairing/audit-twin.spec.ts

## Purpose
Vitest unit tests for `scripts/pairing/audit-twin.ts`. They check that the audit rules and tripwire files are kept identical across two paired repos. The tests build two temporary repo roots on disk, so no sibling checkout is needed.

## Key elements
- `roots` / `afterEach`: tracks every temp directory created in a test and deletes them all after each test.
- `makeRoot(overrides)`: creates a temp root holding every file in `AUDIT_TWIN_FILES`. Each file defaults to `# <file>\n- a rule\n`. An override replaces a file's content, and a `null` override leaves the file out. It returns the root path.
- `describe('compareAuditTwin')` cases:
  - Identical roots give `[]`.
  - A differing `scripts/audit/RULES.md` gives `{ file, status: 'drift' }`.
  - A differing `scripts/audit/check-clean.ts` gives `{ file, status: 'drift' }`.
  - Lines carrying `PER_REPO_MARKER` in `RULES.md` are ignored, so roots that differ only on those lines give `[]`.
  - A file missing on one side gives `missing-there` when it is absent from the first argument (the sibling) and `missing-here` when it is absent from the second argument (this repo).
- `describe('formatAuditTwinProblems')` cases:
  - An empty problem list gives `''`.
  - A problem list gives a message containing `<file>: <status>`, for example `scripts/audit/RULES.md: drift`.

## Relationships
Imports `AUDIT_TWIN_FILES`, `PER_REPO_MARKER`, `compareAuditTwin` and `formatAuditTwinProblems` from `scripts/pairing/audit-twin.ts`, and tests them directly. Only the real filesystem is used, through temp directories.

## Notes
- Argument order matters for `compareAuditTwin`: the first argument is the sibling repo and the second is "here". This decides whether a missing file is reported as `missing-there` or `missing-here`.
- The tests use the two roles of the twin set: `RULES.md` (the audit rules, where per-repo lines can be marked) and `check-clean.ts` (the tripwire, which has no marker exemption in these tests).
- The second argument of `formatAuditTwinProblems` (`'/x'`) is passed but not asserted on in these tests.
