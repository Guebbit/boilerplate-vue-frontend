---
source: scripts/docs/code-citations.ts
source_sha256: a036748a996d1258c1cfe60c1c1e31889ea139a1d9457e946979d9b1fc849430
context_sha256: 250f22894e5a821dbc4a61d4487abbb093c91b3f3fab159f667800b7fe039465
generated_at: 2026-12-14T07:45:57.845925+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/code-citations.ts

## Purpose
Finds dead `docs/…` links cited outside `docs/` (in `src/`, `scripts/`, YAML files and `.env-example`). It resolves them the way `check-references.ts` resolves a page's own citations. A citation is dead if the cited page isn't tracked or if its `#anchor` isn't a heading of that page. It doesn't judge wording, coverage or the number of citations. It mirrors a same-named script in the paired backend repo, and neither is generated from the other.

## Key elements
- **`headingSlugs(markdown)`** returns the set of anchors a page's headings offer.
  - It skips `#` lines inside ``` or ~~~ fences.
  - It strips link targets, backticks and `*` from the heading text.
  - It slugifies with `slugify` from `@mdit-vue/shared`, which is VitePress's own slugger.
  - A repeated heading gets `-1`, `-2`, … suffixes, as markdown-it-anchor does.
  - An explicit `{#custom-id}` replaces the generated slug.
- **`CITATION`** (internal regex) matches `docs/<path>.md` with an optional `#anchor`. The negative lookbehind `(?<![\w./:-])` rejects URLs, `../` paths and a peer repo's `<dir>/docs/…`.
- **`isCitingFile(file)`** (internal) decides which tracked files are scanned:
  - It accepts `src/`, `scripts/`, `*.yaml`/`*.yml` and `.env-example`.
  - It excludes the root `openapi*.yaml` and `asyncapi*.yaml` bundles, `contracts/`, `shared/`, `docs/` and `.2brain/`.
- **`deadCodeCitations(root, files)`** is the main export.
  - It builds the set of tracked `docs/**/*.md` pages that still exist on disk.
  - It scans each citing file that still exists on disk.
  - It returns one `file: page[#anchor]` string per dead citation, in file order.

## Relationships
- `scripts/docs/check-references.ts` is the sibling checker. The header says this file resolves citations "the way" it does. This file's code doesn't import it.
- `tests/unit/scripts/code-citations.spec.ts` is the unit test for this module.

## Notes
- `files` is expected to be the `git ls-files` list. Files deleted from the tree but still in the index are filtered out with `existsSync`. A page deleted that way counts as missing, so citing it is dead.
- Trailing sentence punctuation (`! . : ?`) is stripped from an anchor before lookup. The anchor is `decodeURIComponent`-ed before it is compared with the slugs.
- Copies synced from the backend (root OpenAPI/AsyncAPI bundles, `contracts/`, `shared/`) are skipped. Their `docs/` links name the backend's pages, which this repo can't resolve.
- Each cited page is parsed once. Results are cached in a `Map`.
