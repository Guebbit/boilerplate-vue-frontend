---
source: tests/unit/scripts/code-citations.spec.ts
source_sha256: 86d746d4b57fa93668de8dc598cdb47fc949118e139824382c1c1383acc43c27
context_sha256: 82c857802b4848e8bf7392477022b878d7f76c2f413864c64c55b9a66699a59f
generated_at: 2026-12-14T09:15:24.466631+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/code-citations.spec.ts

## Purpose
Vitest unit tests for `deadCodeCitations` from `scripts/docs/code-citations.ts`. That function finds `docs/…` links cited outside `docs/` (in source, scripts, config) that point at a missing page or a missing heading anchor. The tests run it against a throwaway scratch tree, so each case controls exactly which pages and citing files exist.

## Key elements
- `root` (set in `beforeEach` via `mkdtemp` under `os.tmpdir()`, removed in `afterEach`): the scratch directory for each test.
- `track(files)`: writes a `{ path: content }` map under `root`, creating parent directories. It returns the keys as the file list, standing in for `git ls-files` output.
- `deadCodeCitations(root, files)`: the function under test. It returns an array of strings in the form `"<citing file>: <citation>"`.

Test cases:
- **Valid citations**: a cited page, and a cited anchor that matches one of its headings (`#who-sends-which-event` for `## Who sends which event`), produce `[]`. `.env-example` is also scanned as a citing file.
- **Deleted files**: a listed citing file removed from disk is skipped. A citation of a deleted page is reported in the form `<citing file>: <cited page>`.
- **Dead anchor**: an anchor that no heading of the page answers to is reported with the anchor included.
- **Missing page**: a citation of a nonexistent page is reported. Trailing sentence punctuation is stripped (`#x.` becomes `#x`).
- **Ignored cases**: URLs (`https://example.com/docs/nope.md`), `boilerplate-node-backend/docs/...` backend paths, and a synced contract copy (an OpenAPI YAML under `contracts/`) are not reported.

## Relationships
- Imports `deadCodeCitations` from `scripts/docs/code-citations.ts`, the only module under test. The tests exercise that function directly.

## Notes
- The tests use real files in a temp directory, not mocks. Files are listed explicitly, so no git repository is needed.
- Anchor matching is against the page's headings, using GitHub-style slugs (lowercase, hyphenated), as the first test's example suggests.
