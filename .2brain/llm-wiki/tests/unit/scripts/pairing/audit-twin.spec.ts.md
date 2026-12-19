---
source: tests/unit/scripts/pairing/audit-twin.spec.ts
source_sha256: 52fac99fe88d75af73037e492e6a8586efea07b691f27292e77c2fe4f3f377fc
context_sha256: d0dfd9c180491783156035d9b4b6c90dbb59f46299f2e3662952b68a28fb8480
generated_at: 2026-12-19T04:47:49.521057+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/pairing/audit-twin.spec.ts

## Purpose
Vitest unit tests for `scripts/pairing/audit-twin.ts`. That module checks that the audit rules and tripwire files are identical in two sibling repos. The tests run against two throwaway temp roots, so no sibling checkout is needed.

## Key elements
- `roots` and `afterEach`: track every temp directory a case creates and delete them all after each test.
- `makeRoot(overrides)`: creates a temp dir containing every file in `AUDIT_TWIN_FILES`. Each file defaults to `# <file>\n- a rule\n`. An override replaces a file's content, and a `null` override leaves the file out. It returns the root's absolute path.
- `describe('compareAuditTwin')` cases:
  - Identical roots give `[]`.
  - A differing `scripts/audit/RULES.md` gives `{ file, status: 'drift' }`.
  - A differing `scripts/audit/check-clean.ts` gives the same `drift` result.
  - Lines in `RULES.md` that carry `PER_REPO_MARKER` are ignored when comparing, so they don't count as drift.
  - A file missing on one side gives `missing-there` when it's absent from the first argument (the sibling). It gives `missing-here` when it's absent from the second argument (this repo).
- `describe('formatAuditTwinProblems')` cases:
  - An empty problem list gives `''`.
  - Otherwise the message contains `<file>: <status>` for each problem.

## Relationships
- Imports `AUDIT_TWIN_FILES`, `PER_REPO_MARKER`, `compareAuditTwin` and `formatAuditTwinProblems` from `scripts/pairing/audit-twin.ts`, the only module under test.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a graph neighbor. This file doesn't import it or interact with it directly.

## Notes
- The argument order of `compareAuditTwin` matters. The first argument is the sibling repo and the second is this repo, and that order decides `missing-there` versus `missing-here`.
- `formatAuditTwinProblems` is called with a second argument, `'/x'`. The tests don't assert on how it's used.
