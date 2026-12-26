---
source: tests/unit/scripts/code-citations.spec.ts
source_sha256: 86d746d4b57fa93668de8dc598cdb47fc949118e139824382c1c1383acc43c27
context_sha256: 82c857802b4848e8bf7392477022b878d7f76c2f413864c64c55b9a66699a59f
generated_at: 2026-12-24T23:59:11.782496+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/code-citations.spec.ts

## Purpose
Unit tests for `deadCodeCitations` from `scripts/docs/code-citations.ts`. That function finds `docs/…` links cited outside `docs/` (in source, config and similar files) that no longer resolve. The tests call it directly against a scratch directory tree and an explicit file list.

## Key elements
- `root` / `beforeEach` / `afterEach`: each test creates a temp directory with `mkdtemp` under the OS temp dir (`code-citations-` prefix) and removes it afterwards.
- `track(files)`: writes a `{ path: contents }` map under `root`, creating parent directories. It returns the paths as a list, standing in for `git ls-files` output.
- Test cases, all asserting on the return value of `deadCodeCitations(root, files)`:
  - **Valid citations**: a cited page, and a cited `#anchor` that matches one of the page's headings (`## Who sends which event` → `#who-sends-which-event`), give `[]`. Citations in `.env-example` are also checked.
  - **Deleted files**: a listed file that is missing from disk is skipped. A citation of a deleted page is reported in the form `'<citing file>: <cited link>'`.
  - **Dead anchor**: an anchor that no heading of the page matches is reported with the anchor included.
  - **Missing page**: a page that doesn't exist is reported with its anchor kept but trailing sentence punctuation stripped (`#x.` → `#x`).
  - **Ignored references**: URLs containing `/docs/…`, `boilerplate-node-backend/docs/…` paths, and a synced contract copy under `contracts/` are not reported.

## Relationships
- Tests `deadCodeCitations` in `scripts/docs/code-citations.ts`, the only module under test.
- The function takes the root directory and the list of tracked files. It returns strings of the form `<citing file>: <cited link>`.

## Notes
- The tests use real files in a temp directory instead of mocking `fs`, so the function reads from disk.
- Paths such as `docs/tools/umami.md` and `src/a.ts` in the tests are fixtures created in the scratch tree, not files in the repository.
- Only the exclusions covered here are confirmed (URLs, backend-repo paths, `contracts/`). The implementation may exclude more.
