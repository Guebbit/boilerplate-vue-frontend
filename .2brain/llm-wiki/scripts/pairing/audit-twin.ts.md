---
source: scripts/pairing/audit-twin.ts
source_sha256: c33c63b517933dfbeb0ee6409b6952ab9b9fef4a241e99af0c709cdf562d693d
context_sha256: 4a766ffaba3022dcbf0b384c3030401b3e60172997064965c8ca0600fdac3d5b
generated_at: 2026-12-19T06:06:10.971174+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/pairing/audit-twin.ts

## Purpose
Checks that the audit files both repos keep identical (`scripts/audit/RULES.md`, `scripts/audit/check-clean.ts` and the workflow parse step) have not silently diverged from the sibling checkout. It is kept separate from the `SHARED_FILES` list. That list covers files this repo produces and copies across, while these files are authored on either side. The frontend holds a byte-identical copy of this file.

## Key elements
- `AUDIT_TWIN_FILES`: the compared paths, which are `scripts/audit/RULES.md`, `scripts/audit/check-clean.ts` and `scripts/ci/check-workflows.mts`.
- `PER_REPO_MARKER`: the string `<!-- per-repo -->`. Lines containing it are excluded from comparison.
- `AuditTwinProblem`: an object `{ file, status }`, where `status` is `'drift'`, `'missing-here'` or `'missing-there'`.
- `comparableText(text)`: drops every line that contains the marker and returns the rest.
- `compareAuditTwin(siblingRoot, here = process.cwd())`: checks each twin file in both roots. It returns `missing-here` or `missing-there` if a copy is absent, and `drift` if the comparable text differs. It returns an empty array when the pair agrees.
- `formatAuditTwinProblems(problems, siblingRoot)`: builds the failure message, which lists each file with its status and tells the reader to make the change in both repos. It returns `''` when there are no problems.

## Relationships
- `tests/unit/scripts/pairing/audit-twin.spec.ts` is the unit test for this module.
- `scripts/pairing/check-spec-identity.ts` sits next to it in `scripts/pairing/` and is related through the dependency graph.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is related through the graph. The file content shows no direct interaction.

## Notes
- The marker filter applies to every file in the list, not only Markdown, so any line containing the marker is skipped in all three files.
- The check only reads files. A file missing on this side is reported before the sibling is checked.
- `comparableText` splits on `\n` only, so CRLF differences would count as drift.
