---
source: scripts/audit/code-shape/large-by-design.yaml
source_sha256: 9d1a37c6bf7776c5f070fccfbcc136f1b237a394320a3d7bb5c8edab0cf098c9
context_sha256: a0cf745376b3f855a25c9664860311050c69fbad7f4e5201c604f948943b26a7
generated_at: 2026-12-24T23:24:07.255999+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/code-shape/large-by-design.yaml

## Purpose
An allowlist of files that the code-shape audit's "Large Class" step should skip because their size is intentional. Each entry records a repo-relative path and the reason one job needs that many lines. It currently holds no entries.

## Key elements
- `files`: a list of entries, each a repo-relative path plus a justification. It is currently `[]`, so no file is exempt.

## Relationships
- `scripts/audit/code-shape/SKILL.md`: the code-shape audit skill. Its Large Class step skips the files listed here.

## Notes
- Add an entry only after the audit has named the file's jobs and found that it has just one. Size alone isn't a justification.
- The entry schema (field names for path and reason) isn't defined in this file. Check `SKILL.md` before adding one.
