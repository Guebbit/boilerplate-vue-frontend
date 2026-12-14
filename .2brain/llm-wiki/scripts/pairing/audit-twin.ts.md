---
source: scripts/pairing/audit-twin.ts
source_sha256: ff0c7f1025c77e0cc0d54fcf0bac588e3e9a53ef89f67ddb143978c551a06456
context_sha256: ee2b6f568933f52b36fb52a410ab674d5fac8d7f3bf423566ff2ee2be18934a4
generated_at: 2026-12-14T07:58:12.751676+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/audit-twin.ts

## Purpose
Checks that two audit files, `scripts/audit/RULES.md` and `scripts/audit/check-clean.ts`, are identical in this repo and its sibling (frontend) checkout. This stops an audit rule changed on one side from silently diverging. It is kept separate from the `SHARED_FILES` list because that list covers files this repo produces and copies across, whereas these two files are authored on either side. The frontend carries a byte-identical copy of this file.

## Key elements
- `AUDIT_TWIN_FILES`: the two audited paths (`scripts/audit/RULES.md`, `scripts/audit/check-clean.ts`).
- `PER_REPO_MARKER`: the string `<!-- per-repo -->`. Any line containing it is excluded from comparison. These lines are the only places the repos may differ (report root, mutation commands).
- `AuditTwinProblem`: result shape `{ file, status }`, where `status` is `'drift' | 'missing-here' | 'missing-there'`.
- `comparableText(text)`: splits on `\n`, drops lines containing the marker, and rejoins.
- `compareAuditTwin(siblingRoot, here = process.cwd())`: for each twin file, returns `missing-here` or `missing-there` if a copy is absent. Otherwise it compares the `comparableText` of both and returns `drift` if they differ. It returns an empty array when the pair agrees.
- `formatAuditTwinProblems(problems, siblingRoot)`: returns `''` for no problems. Otherwise it returns a message listing each `file: status` and telling the reader to make the change in both repos or mark an allowed difference with the marker.

## Relationships
- `tests/unit/scripts/pairing/audit-twin.spec.ts`: the unit spec for this module.
- `scripts/pairing/check-spec-identity.ts`: a sibling pairing check in the same directory. This file shows no direct import of it or from it.

## Notes
- `comparableText` is applied to both files, including `check-clean.ts`, so any line in the `.ts` file containing the marker is also ignored.
- The missing-here check runs before the missing-there check, so each file yields at most one problem.
- Comparison is on text read as UTF-8 with the marker lines removed. It is not a raw byte comparison.
