---
source: tests/unit/scripts/code-citations.spec.ts
generated_at: 2026-12-14T12:31:06.084742+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/code-citations.spec.ts

## Purpose
Unit tests for `deadCodeCitations` from `scripts/docs/code-citations.ts`. That function finds `docs/…` links cited in files outside `docs/` that point to a missing page or a missing heading anchor. The tests run it against a throwaway scratch tree and a hand-built file list.

## Key elements
- **`root`**: a temp directory made with `mkdtemp` in `beforeEach` and removed in `afterEach`. Each case controls exactly which pages and citing files exist.
- **`track(files)`**: writes a `{path: contents}` map under `root`, creating parent directories. It returns the paths as an array, standing in for the `git ls-files` list.
- **Test cases**, each asserting on `deadCodeCitations(root, files)`:
  - A cited page, and a cited anchor that matches one of its headings (e.g. `#who-sends-which-event`), are accepted. A citation in `.env-example` is also accepted.
  - A listed file that was deleted from disk is skipped. A citation of a deleted page is reported in the form `<citing file>: <cited link>`.
  - An anchor that matches no heading is reported as `path: page#anchor`.
  - A citation of a non-existent page is reported. Trailing sentence punctuation is ignored, so a citation ending in `#x.` is reported as `…#x`.
  - Three kinds of citation are ignored: a full URL (`https://example.com/docs/...`), a `boilerplate-node-backend/docs/...` path, and a citation in a file under `contracts/`.

## Relationships
- Imports `deadCodeCitations` from `scripts/docs/code-citations.ts`, the only unit under test. The file header says the function is the same one `check-references.ts` calls.

## Notes
- The return value is a list of strings in the form `"<citing file>: <cited link>"`. An empty array means no dead citations.
- The tests use real files in the OS temp directory, not mocks.
- The test names describe the `contracts/` file as a "synced contract copy". The file itself doesn't say how the exclusion works.
