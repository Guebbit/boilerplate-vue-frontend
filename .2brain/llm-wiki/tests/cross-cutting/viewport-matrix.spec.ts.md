---
source: tests/cross-cutting/viewport-matrix.spec.ts
source_sha256: 478ffed2b26a610e4c396975d6509d81517cb49f9b98bb0a86dd90e753afd5cf
context_sha256: 3ba3808449f5035ab4023d423fad14ace037a41e609c22c51f1db3c499443ff6
generated_at: 2026-12-14T11:42:31.821840+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/viewport-matrix.spec.ts

## Purpose
A Vitest guard that keeps device sizes defined in one place. `scripts/e2e/viewports.ts` is the only module allowed to type a viewport size. This spec reads the source of browser-suite and report-tool files and fails if a size is typed anywhere else, or if `cy.viewport(` is called outside a single seam file. It also checks the `index.html` meta viewport tag for accessibility.

## Key elements
- `ROOT`, `MATRIX_FILE`, `SEAM_FILE`, `THIS_FILE`: the repo root (`process.cwd()`), the one module allowed to type sizes (`scripts/e2e/viewports.ts`), the one file allowed to call `cy.viewport` (`tests/support/e2e/apply-viewport.ts`), and this spec itself (excluded from scanning because it names the forbidden patterns).
- `SIZE_LITERAL`: regex for `width`/`height`/`viewportWidth`/`viewportHeight` followed by a 3–4 digit number.
- `SIZE_PAIR`: regex for a `[w, h]` pair of 3–4 digit numbers on a line whose text names a device (viewport, phone, tablet, desktop, screen, size). Bare pairs such as status codes `[403, 404]` don't match.
- `sources(directory)`: recursively lists `.ts` files as repo-relative paths, skipping `node_modules`.
- `SCANNED`: the files checked. It covers `tests/e2e`, `tests/support/e2e`, `tests/support/lighthouse`, `scripts/e2e`, `scripts/lighthouse`, the `/e2e/` files under each `src/modules/*/tests`, and `cypress.config.ts`. Unit specs are left out on purpose. The matrix file and this spec are filtered out.
- `filesMatching(pattern)`: returns the scanned files whose text matches a regex.
- Test group `the viewport matrix`:
  - Checks that more than 100 files are scanned and that a known support file is among them, so the other checks can't pass vacuously.
  - Checks that no scanned file matches `SIZE_LITERAL` or `SIZE_PAIR`.
  - Checks that `cy.viewport(` appears only in `SEAM_FILE`.
  - Checks that no name in `REPORT_VIEWPORTS` is also a key of `VIEWPORTS`.
- Test group `the meta viewport (index.html)`:
  - Parses the `<meta name="viewport">` content.
  - Expects `width=device-width` and `initial-scale=1`.
  - Rejects `user-scalable=no` or `user-scalable=0`.
  - Requires `maximum-scale` to be at least 5. A missing cap counts as `Infinity`, and a cap below 5 would block 200% text zoom (WCAG 1.4.4).

## Relationships
- Imports `VIEWPORTS` and `REPORT_VIEWPORTS` from `scripts/e2e/viewports.ts`. That file is also excluded from the scan, so it is the only place sizes may be typed.
- The only content check it makes on that module is that the report-only sizes (`REPORT_VIEWPORTS`) are not in the swept set (`VIEWPORTS`).

## Notes
- It is a static, text-based scan, not a runtime check. Sizes written in forms the two regexes don't match would not be caught.
- A new directory that can set viewport sizes has to be added to `SCANNED`, or it goes unchecked.
- The `index.html` meta tag is matched with a regex. If the tag is missing, `content` is an empty string and the `width=device-width` check fails.
