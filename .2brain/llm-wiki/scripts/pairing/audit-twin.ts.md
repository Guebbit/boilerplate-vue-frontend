---
source: scripts/pairing/audit-twin.ts
source_sha256: ff0c7f1025c77e0cc0d54fcf0bac588e3e9a53ef89f67ddb143978c551a06456
context_sha256: ee2b6f568933f52b36fb52a410ab674d5fac8d7f3bf423566ff2ee2be18934a4
generated_at: 2026-12-14T09:46:06.793282+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/audit-twin.ts

## Purpose
Checks that the audit files `scripts/audit/RULES.md` and `scripts/audit/check-clean.ts` are identical in this repo and its sibling checkout (the frontend), so an audit rule changed on one side can't silently diverge. It is deliberately a separate file rather than a `SHARED_FILES` entry. That list covers files this repo produces and copies across, while these two are authored on either side. The frontend keeps a byte-identical copy of this file.

## Key elements
- `AUDIT_TWIN_FILES` – the two paths compared: `scripts/audit/RULES.md` and `scripts/audit/check-clean.ts`.
- `PER_REPO_MARKER` – the string `<!-- per-repo -->`. Lines containing it are excluded from the comparison.
- `AuditTwinProblem` – a result entry with `file` and `status`, where status is `'drift'`, `'missing-here'` or `'missing-there'`.
- `comparableText(text)` – splits on newlines, drops lines containing the marker, and rejoins.
- `compareAuditTwin(siblingRoot, here = process.cwd())` – for each twin file, returns `missing-here` or `missing-there` if a copy is absent. Otherwise it compares the `comparableText` of both and returns `drift` if they differ. It returns an empty array when the pair agrees.
- `formatAuditTwinProblems(problems, siblingRoot)` – builds the failure message listing each file and status, with instructions to make the change in both repos. It returns `''` when there are no problems.

## Relationships
- `tests/unit/scripts/pairing/audit-twin.spec.ts` – the unit test for these exports.
- `scripts/pairing/check-spec-identity.ts` – a sibling pairing check in the same directory. This file does not import it.

## Notes
- The marker filter is applied to both files, including `check-clean.ts`, despite the doc saying "a Markdown one". Any line containing the marker in either file is excluded.
- A missing local copy is reported before a missing sibling copy, so only one status is reported per file.
- The file only compares and formats. It does not exit, print, or locate the sibling checkout. The caller supplies `siblingRoot`.
