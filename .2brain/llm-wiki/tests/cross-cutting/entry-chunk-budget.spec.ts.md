---
source: tests/cross-cutting/entry-chunk-budget.spec.ts
source_sha256: 2e2b999866253e9c5c5545cce18f40e6df531b1714036a795ce725e433c53c04
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:37:33.982546+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/entry-chunk-budget.spec.ts

## Purpose
A Vitest spec that runs a real production `vite build` into a temp directory and checks that the JavaScript needed for first paint stays small. It measures the module entry script plus every `<link rel="modulepreload">` in `index.html`. It exists to stop heavy code from drifting back into the entry chunk. The main example is the generated Zod schema contract (`@api/schemas`), which is now loaded lazily. The file's comments give the pre-fix entry as 767 KB raw / 171 KB gzip and the post-fix entry as 407 KB raw / 132 KB gzip.

## Key elements
- `ENTRY_CHUNK_BUDGET_BYTES` — raw budget of 704 KiB for the first-paint JS.
- `GZIP_BUDGET_BYTES` — gzip budget of 307 KiB, taken from a published 2026 phone/3 s target.
- `ROOT` — repo root, resolved two levels above the file.
- `entryScriptPath(html)` — extracts the `src` of the `<script type="module">` tag. It throws if there is none.
- `firstPaintScripts(html)` — returns the entry script plus all modulepreload hrefs.
- `beforeAll` — creates a temp dir and runs the locally installed `vite` binary with `build --outDir <tmp>` and `NODE_ENV=production`. It then reads `index.html`. The timeout is 120 s.
- `afterAll` — removes the temp output directory.
- Tests:
  - **Raw budget** — sums file sizes of the first-paint scripts and asserts they are within the raw budget.
  - **Gzip budget** — sums per-file `gzipSync` sizes at level 1 and asserts they are within the gzip budget. It also logs derived stricter targets (about 175 KiB for 2 s on a phone, 110 KiB for 1 s on desktop, 50 KiB for 1 s on a phone) as a suggestion only.
  - **Schema chunk** — asserts a `schemas.zod-*.js` chunk exists, so the test fails if the split stops happening. It also asserts that `index.html` does not reference it.
  - **Development panel** — checks that the `DevelopmentPanel.vue` source still contains `dev-panel` (a canary). It then asserts no `DevelopmentPanel-*` asset exists and no built asset contains the string `dev-panel`.
  - **Module dev blocks** — collects text from each enabled module's `devBlocks`. It uses the first line's text plus any `detail()` output. It asserts none of that text appears in any built `.js` asset.

## Relationships
- Imports `enabledModules` from `@/modules` to get the development-block text it searches the build for.
- It has no graph neighbors. Other files named in its comments and logic are not imported by it. It interacts with them only through the Vite build and file reads.

## Notes
- The build is forced to `NODE_ENV=production` because Vitest sets `test`, which would produce a dev build and hide production-only imports.
- The local `vite` binary is invoked directly, not through `npx`, so the unit suite does not depend on npm resolving anything. The build's stdio is ignored.
- Both budgets sit well below the pre-fix size but leave some headroom for module manifests.
- Two tests are needed because the schema chunk is about 561 KiB raw but only about 42 KiB compressed. A gzip-only budget would let it in, so the raw budget catches large files.
- Gzip level 1 is used to match nginx's default, since the nginx config sets no `gzip_comp_level`.
- The dev-block test only reads `.js` files, because source maps would contain the original source text. It requires each text to be at least 12 characters so short strings do not cause false matches.
