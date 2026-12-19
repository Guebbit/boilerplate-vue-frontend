---
source: tests/unit/scripts/code-citations.spec.ts
generated_at: 2026-12-19T06:43:38.692924+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/code-citations.spec.ts

## Purpose
Unit tests for `deadCodeCitations` from `scripts/docs/code-citations.ts`. That function finds `docs/…` links cited from files outside `docs/` that point at a missing page or a missing heading anchor. The tests run it against a scratch directory tree so each case controls exactly which pages and citing files exist.

## Key elements
- `root`: a per-test temp directory, created in `beforeEach` with `mkdtemp` under `os.tmpdir()` and removed in `afterEach`.
- `track(files)`: a helper that writes a `{ path: content }` map under `root`, creating parent directories. It returns the keys as the file list, standing in for `git ls-files` output.
- Test cases for `deadCodeCitations(root, files)`, which returns an array of strings in the form `"<citing file>: <citation>"`:
  - **Valid citations:** a cited page, and a cited anchor that matches one of the page's headings (`#who-sends-which-event` against `## Who sends which event`), produce `[]`. The citation in `.env-example` is also accepted.
  - **Deleted files:** a listed file that no longer exists on disk is skipped. A citation of a deleted page is reported (for example, a `src/` file citing a removed `docs/` page yields `"<file>: docs/<page>.md"`).
  - **Dead anchor:** an anchor that no heading answers to is reported with the anchor included.
  - **Missing page:** a citation of a page that doesn't exist is reported. Trailing sentence punctuation is stripped, so a citation written as `docs/…/page.md#x.` is reported as `docs/…/page.md#x`.
  - **Ignored citations:** a URL (`https://example.com/docs/nope.md`), a `boilerplate-node-backend/docs/…` path, and a citation inside a file under `contracts/` (the "synced contract copy" case) all produce `[]`.

## Relationships
- Imports `deadCodeCitations` from `scripts/docs/code-citations.ts` and is its only caller here.
- It uses no mocks. It exercises the real function against real files on disk.

## Notes
- The file list is passed in explicitly, so the tests don't need git. A listed file that was removed from disk is expected to be skipped, not to throw.
- The `contracts/` exclusion is only exercised for one file under `contracts/` in a scratch tree; the test doesn't show the full rule.
