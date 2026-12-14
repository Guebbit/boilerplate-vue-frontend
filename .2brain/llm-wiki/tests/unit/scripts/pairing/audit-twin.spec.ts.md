---
source: tests/unit/scripts/pairing/audit-twin.spec.ts
source_sha256: 52fac99fe88d75af73037e492e6a8586efea07b691f27292e77c2fe4f3f377fc
context_sha256: 503f912374d9e7b7e14d0f448f01874c5c941c1bfc5dcec34321ab3b54cdc85f
generated_at: 2026-12-14T09:24:17.714066+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/pairing/audit-twin.spec.ts

## Purpose
Vitest unit tests for `scripts/pairing/audit-twin.ts`. That module checks that the audit rules and the tripwire are identical across two sibling repos. The tests build two temporary repo roots, so no real sibling checkout is needed.

## Key elements
- `roots` – module-level list of temp directories created during a case. `afterEach` removes each one and resets the list.
- `makeRoot(overrides)` – creates a temp dir (`audit-twin-` prefix) holding every file in `AUDIT_TWIN_FILES`. The default content is `# <file>\n- a rule\n`. An override replaces a file's content, and a `null` override omits the file.
- `describe('compareAuditTwin')` – covers these cases:
  - identical roots give `[]`;
  - differing `scripts/audit/RULES.md` or `scripts/audit/check-clean.ts` gives `{ file, status: 'drift' }`;
  - lines carrying `PER_REPO_MARKER` in `RULES.md` are ignored when the roots differ only on those lines;
  - a file absent on one side gives `missing-there` or `missing-here`.
- `describe('formatAuditTwinProblems')` – gives `''` for no problems. Otherwise the message contains `<file>: <status>` lines.

## Relationships
Imports `AUDIT_TWIN_FILES`, `PER_REPO_MARKER`, `compareAuditTwin` and `formatAuditTwinProblems` from `scripts/pairing/audit-twin.ts`, the only module under test. It exercises them against real files on disk.

## Notes
- Argument order matters. In `compareAuditTwin(a, b)` the first argument is the sibling repo and the second is this repo. A file missing from the first gives `missing-there`, and one missing from the second gives `missing-here`.
- Per-repo-marker handling is tested only for `RULES.md`.
- `formatAuditTwinProblems` takes a second argument (`'/x'`) whose effect these tests do not check.
