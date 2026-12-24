---
source: scripts/audit/code-shape/large-by-design.yaml
source_sha256: 9d1a37c6bf7776c5f070fccfbcc136f1b237a394320a3d7bb5c8edab0cf098c9
context_sha256: a0cf745376b3f855a25c9664860311050c69fbad7f4e5201c604f948943b26a7
generated_at: 2026-12-24T23:14:00.868264+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/code-shape/large-by-design.yaml

## Purpose
An allowlist of files that are intentionally large. The code-shape audit's Large Class step skips every file listed here. Each entry is meant to record a repo-relative path and the reason one job needs that many lines.

## Key elements
- `files`: the only key. It is a list of entries (path plus reason). It is currently empty (`files: []`), so no files are exempt.

## Relationships
- `scripts/audit/code-shape/SKILL.md`: the audit skill in the same directory. The file's header comment says the audit's Large Class step reads this list and skips the files in it. The exact entry format is not defined in this file.

## Notes
- Add an entry only after the audit has named the file's jobs and found that the file has just one. A file that is large because it does several jobs does not belong here.
- Every entry should include its justification, not only the path.
