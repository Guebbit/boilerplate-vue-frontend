---
source: scripts/docs/code-citations.ts
source_sha256: a036748a996d1258c1cfe60c1c1e31889ea139a1d9457e946979d9b1fc849430
context_sha256: 250f22894e5a821dbc4a61d4487abbb093c91b3f3fab159f667800b7fe039465
generated_at: 2026-12-14T09:33:39.707345+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/docs/code-citations.ts

## Purpose
Finds dead `docs/…` links cited outside `docs/` — in source comments, scripts, contract YAML and `.env-example`. It resolves citations the way `check-references.ts` resolves a page's own citations: the cited page must be a tracked file, and any `#anchor` must be a heading of that page. It does not judge wording, coverage or citation count. It mirrors the same-named script in the paired backend, and neither is generated from the other.

## Key elements
- `headingSlugs(markdown)` — returns the set of anchors a page's headings provide. It uses VitePress's `slugify` from `@mdit-vue/shared` on the heading's plain text, with links, code ticks and emphasis stripped. Repeated headings get `-1`/`-2` suffixes, and an explicit `{#custom-id}` overrides the generated slug. Headings inside fenced code blocks (``` or ~~~) are ignored.
- `deadCodeCitations(root, files)` — the main export. It takes the repo root and the list of tracked files, scans each citing file and returns one `file: citation` string per dead link, in file order.
- `CITATION` (internal regex) — matches `docs/<path>.md` with an optional `#anchor`. The lookbehind skips URLs, `../`-relative paths and a peer repo's `<dir>/docs/…`.
- `isCitingFile` (internal) — selects which tracked files are scanned: `src/`, `scripts/`, `*.yaml`/`*.yml` and `.env-example`. It excludes the root `openapi*.yaml` and `asyncapi*.yaml`, `contracts/`, `shared/`, `docs/` and `.2brain/`.

## Relationships
- `scripts/docs/check-references.ts` — the sibling checker for a page's own citations. This file applies the same resolution rules to citations outside `docs/`.
- `tests/unit/scripts/code-citations.spec.ts` — the unit test for this module's exports.

## Notes
- The `openapi`/`asyncapi` bundles, `contracts/` and `shared/` are skipped because they are copies synced from the backend. Their `docs/` links name the backend's pages, which this repo cannot resolve.
- A file or page that `git ls-files` still lists but that is deleted from the working tree is handled. A deleted page is not a valid target, so citing it counts as dead, and a deleted citing file is skipped.
- Trailing `!.:?` characters are stripped from an anchor before lookup, so sentence punctuation doesn't cause false positives. The anchor is then `decodeURIComponent`-decoded.
- Each cited page's slugs are parsed once and cached.
- The function does no git or CLI work itself. The caller must supply the file list.
