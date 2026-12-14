---
source: tests/cross-cutting/sitemap-document.spec.ts
source_sha256: 3416526e8cb1fe5be88e8607859890c079ac9e32c77563ce02fdbe1ee8d5c67e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:42:24.412610+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/sitemap-document.spec.ts

## Purpose
A Vitest spec that both generates and guards the route table in `docs/understand/sitemap.md`. The page claims its rows "cannot disagree" with the routes; this spec makes that true by failing whenever the table drifts from the enabled modules' route records. It is a spec rather than a script because route records lazy-load `.vue` views through `@/` aliases, which only the Vitest/Vite pipeline resolves.

## Key elements
- `PAGE`, `START`, `END`: the path to `docs/understand/sitemap.md` and the `<!-- sitemap:start -->` / `<!-- sitemap:end -->` markers that delimit the generated block.
- `viewOf(route)`: extracts `views/<File>.vue` from the stringified lazy-loader source (Vite rewrites the import to a `__vite_ssr_dynamic_import__` call containing the resolved path). Returns `—` if there is no component function or no match.
- `pageLinkOf(moduleName)`: builds the link `../modules/<name>.md`.
- `cellsOf(moduleName, route)`: builds one row's six cells: module link, path, route name, access (`meta.access`, defaulting to `public`), permission (`meta.can` joined with a space, or `—`), and view.
- `expectedRows()`: all rows from `enabledModules`, in module order and then route order.
- `markdownRow(cells)`: formats cells as a Markdown table row.
- `expectedBlock()`: builds the header row, separator, data rows, and the sentence "N screens across M modules."
- `currentBlock(text)`: returns the trimmed text between the markers, or `undefined` if either marker is missing.
- `normalised(block)`: reduces a block to trimmed cell lists, with the separator row dropped, plus the count line.
- Tests:
  - `lists exactly the routes the enabled modules contribute`: compares the page's block with the expected block. With `UPDATE_SITEMAP=1` it rewrites the block between the markers instead.
  - `is checking a real population`: asserts there is at least one expected row.

## Relationships
- The file has no graph neighbors listed. Its one code dependency is `enabledModules` from `@/modules`, whose `name` and `routes` are the source of truth for the table.

## Notes
- To regenerate, run `UPDATE_SITEMAP=1 npx vitest run tests/cross-cutting/sitemap-document.spec.ts`, then `npx prettier --write docs/understand/sitemap.md` to align the columns.
- Comparison is by cell content, not raw text, so Prettier's padding does not cause failures.
- Update mode requires the markers to already exist in the page. The write path does not check for them, so missing markers would produce a malformed rewrite.
- Update mode returns before asserting anything, so it always passes.
- Routes without a lazy-loaded component function show `—` in the View column, as `` `—` `` in the generated row.
