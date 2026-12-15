---
source: tests/cross-cutting/sitemap-document.spec.ts
source_sha256: 3416526e8cb1fe5be88e8607859890c079ac9e32c77563ce02fdbe1ee8d5c67e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:41:19.571598+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/sitemap-document.spec.ts

## Purpose
This Vitest spec generates the route table on `docs/understand/sitemap.md` from the enabled modules' route records, and it fails when the page has drifted from those routes. That guard keeps the page's claim that its rows "cannot disagree" with the routes true. It is a spec and not a script because the route records lazy-load `.vue` views through `@/` aliases, which only the Vitest/Vite pipeline resolves.

## Key elements
- `PAGE`, `START`, `END`: the path to `docs/understand/sitemap.md` and the two HTML-comment markers (`<!-- sitemap:start -->` and `<!-- sitemap:end -->`) that delimit the generated block.
- `viewOf(route)`: returns the lazy-loaded view as `views/<File>.vue`, or `—` when there is none. It reads the view path out of the loader function's stringified source, where Vite has rewritten the dynamic import to a resolved path.
- `pageLinkOf(moduleName)`: returns the relative link `../modules/<name>.md`.
- `cellsOf(moduleName, route)`: builds one row's six cells: module link, path, route name, access (defaults to `public`), permission (`meta.can` joined by a space, or `—`), and view.
- `expectedRows()`: gives every route of every module in `enabledModules`, in module order and then route order.
- `markdownRow(cells)`: formats cells as a table row.
- `expectedBlock()`: builds the full block. It holds the header, a separator row, the rows, and a closing sentence of the form "N screens across M modules."
- `currentBlock(text)`: returns the trimmed text between the markers, or `undefined` if either marker is missing.
- `normalised(block)`: reduces a block to trimmed cell lists per row, with the separator row dropped, plus the count sentence.
- Tests, in `describe('docs/understand/sitemap.md')`:
  - "lists exactly the routes the enabled modules contribute": compares the normalised current block with the normalised expected block. With `UPDATE_SITEMAP=1` it rewrites the block between the markers and returns without asserting.
  - "is checking a real population": asserts that at least one row is expected.

## Relationships
- It imports `enabledModules` from `@/modules` and reads each module's `name` and `routes` (`RouteRecordRaw` from `vue-router`).
- The graph lists no other neighbors for this file.

## Notes
- To regenerate, run `UPDATE_SITEMAP=1 npx vitest run tests/cross-cutting/sitemap-document.spec.ts`, then `npx prettier --write docs/understand/sitemap.md` to align the columns.
- Rows are compared as cell lists, so Prettier's column padding never causes a failure.
- In update mode the write assumes both markers are already present in the page. Only the check path asserts that they exist.
- `viewOf` depends on Vite's SSR transform of dynamic imports. Routes whose `component` is not a function, or whose loader names no `views/*.vue` file, show `—`.
