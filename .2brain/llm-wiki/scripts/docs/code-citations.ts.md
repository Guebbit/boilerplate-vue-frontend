---
source: scripts/docs/code-citations.ts
source_sha256: a036748a996d1258c1cfe60c1c1e31889ea139a1d9457e946979d9b1fc849430
context_sha256: a9727039e3b8b8d77337651e3ab45a97a83be96850d7284d0b4573a7048369c0
generated_at: 2026-12-19T04:23:27.912375+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/code-citations.ts

## Purpose
Finds dead `docs/…` links cited outside `docs/`: in source comments, scripts, YAML (contracts) and `.env-example`. It resolves them the way `check-references.ts` resolves a page's own citations. It checks that the cited page is tracked and that any `#anchor` is a real heading of that page. It does not judge wording, coverage or citation counts. It mirrors a same-named script in the paired backend, but neither file is generated from the other.

## Key elements
- `headingSlugs(markdown)`: returns the set of anchors a page's headings produce.
  - It uses VitePress's `slugify` from `@mdit-vue/shared`.
  - It skips `#` lines inside fenced code blocks (``` or ~~~).
  - It strips link targets, backticks and `*` from the heading text before slugging.
  - It honors an explicit `{#custom-id}`.
  - It de-duplicates repeated headings with `-1`, `-2`, and so on.
- `CITATION` (private regex): matches `docs/<path>.md` with an optional `#anchor`.
  - A negative lookbehind rejects URLs, `../` paths and a peer repo's `<dir>/docs/…`.
- `isCitingFile(file)` (private): decides which tracked files are scanned.
  - It scans `src/`, `scripts/`, any `.yml`/`.yaml` file and `.env-example`.
  - It excludes the root `openapi*.yaml` and `asyncapi*.yaml` bundles, `contracts/`, `shared/`, `docs/` and `.2brain/`.
- `deadCodeCitations(root, files)`: the main export.
  - It takes the repo root and the list of tracked files.
  - It returns one `file: citation` string per dead link, in file order.

## Relationships
- `check-references.ts`: the module header says citations are resolved the way this script resolves a page's own citations. This file covers citations outside `docs/`.
- `tests/unit/scripts/code-citations.spec.ts`: the unit spec for this module.
- `tests/unit/scripts/mutation/ci/waves.spec.ts`: listed as a graph neighbor. Nothing in this file shows how the two interact.

## Notes
- The `contracts/`, `shared/` and root OpenAPI/AsyncAPI bundles are copies synced from the backend. Their `docs/` links name the backend's pages, so they are excluded.
- `git ls-files` can list files deleted from the tree but not yet committed. Such pages are dropped from the target set, so citing one counts as dead. Such citing files are skipped.
- Trailing sentence punctuation (`!.:?`) is trimmed from an anchor. The anchor is then URI-decoded before it is compared with the page's slugs.
- Slugs are cached per page, so each cited page is parsed once however many files cite it.
