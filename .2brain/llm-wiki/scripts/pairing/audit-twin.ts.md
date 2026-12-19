---
source: scripts/pairing/audit-twin.ts
source_sha256: c33c63b517933dfbeb0ee6409b6952ab9b9fef4a241e99af0c709cdf562d693d
context_sha256: 4a766ffaba3022dcbf0b384c3030401b3e60172997064965c8ca0600fdac3d5b
generated_at: 2026-12-19T04:28:37.155308+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/audit-twin.ts

## Purpose
Checks that the audit files shared by this repo and its sibling repo (the frontend) are identical, so a change made on one side can't silently diverge. It lives in its own file rather than in `SHARED_FILES`. That list holds files this repo produces and copies across, and these audit files are authored on either side. The frontend carries a byte-identical copy of this script.

## Key elements
- `AUDIT_TWIN_FILES`: the three compared paths: `scripts/audit/RULES.md`, `scripts/audit/check-clean.ts` and `scripts/ci/check-workflows.mts`.
- `PER_REPO_MARKER`: the string `<!-- per-repo -->`. A line containing it is dropped before comparison.
- `AuditTwinProblem`: `{ file, status }`, where `status` is `'drift' | 'missing-here' | 'missing-there'`.
- `comparableText(text)`: splits on newlines, removes lines containing the marker, and rejoins them.
- `compareAuditTwin(siblingRoot, here = process.cwd())`: checks each twin file in both checkouts. It returns a problem if a copy is missing or if the `comparableText` of the two copies differs. It returns an empty array when the pair agrees.
- `formatAuditTwinProblems(problems, siblingRoot)`: builds the failure message. It lists each file and status, then tells the reader to make the change in both repos or mark a line that may differ. It returns `''` when there are no problems.

## Relationships
- `tests/unit/scripts/pairing/audit-twin.spec.ts` is the unit test for this module.
- `scripts/pairing/check-spec-identity.ts` is a sibling pairing check in the same directory. This file doesn't import it.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is linked in the dependency graph. The file content shows no direct interaction.

## Notes
- The per-repo marker filter applies to every twin file, not only `RULES.md`, even though the header comment describes it as a `RULES.md` rule. The comment says those lines are the report root and the mutation commands.
- The marker matches anywhere in a line (`includes`), not only at the end.
- A missing local copy is reported before a missing sibling copy, so a file absent from both repos shows as `missing-here`.
- The comparison is exact text equality after filtering. Line endings are not normalized.
