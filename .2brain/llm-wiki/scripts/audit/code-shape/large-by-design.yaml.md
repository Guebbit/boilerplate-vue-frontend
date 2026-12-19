---
source: scripts/audit/code-shape/large-by-design.yaml
source_sha256: 9d1a37c6bf7776c5f070fccfbcc136f1b237a394320a3d7bb5c8edab0cf098c9
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T05:58:26.056098+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/code-shape/large-by-design.yaml

## Purpose
An allowlist of files that are intentionally large. The code-shape audit's Large Class step skips every file listed here. Each entry is meant to pair a repo-relative path with the reason one job needs that many lines.

## Key elements
- `files`: a list of entries to exempt from the Large Class check. It is currently empty (`files: []`), so nothing is exempted.

## Relationships
No graph neighbors are recorded. The header comment says the code-shape audit's Large Class step reads this file. The reading code is not part of this file.

## Notes
- The header comment sets a rule for additions. Add an entry only after the audit has named the file's jobs and found exactly one.
- Each entry should give a repo-relative path and a justification. The file does not define an exact entry schema, because the list is empty.
