---
source: tests/cross-cutting/entry-chunk-budget.spec.ts
source_sha256: a5ac1b14ca2909686b59250f84d769866a98f338bff0ec9db992e6ab9e2af45d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:39:13.587489+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/entry-chunk-budget.spec.ts

## Purpose
A Vitest spec that runs a real production `vite build` into a temporary directory and checks that the JavaScript downloaded on first paint stays small. It exists so that a large dependency, such as the generated `@api/schemas` Zod contract, cannot slip back into the entry chunk unnoticed. It also checks that development-only UI and text are absent from the production output.

## Key elements
- **`ENTRY_CHUNK_BUDGET_BYTES`**: raw-size budget of 700 KB. The measured size was 602 KB on Vite 8.
- **`GZIP_BUDGET_BYTES`**: gzip budget of 307 KiB, taken from the published "phone usable in 3 s" target.
- **`ROOT`**: the repo root, resolved two levels above this file.
- **`entryScriptPath(html)`**: extracts the `src` of the `<script type="module">` tag in `index.html`. It throws if there is no such tag.
- **`firstPaintScripts(html)`**: returns the entry script plus every `<link rel="modulepreload">` href. This is the set of JS every visitor fetches before the app runs.
- **`beforeAll`**: creates a temp directory, then runs the locally installed `vite` binary with `build --outDir <tmp>`, `NODE_ENV=production` and a 120 s timeout, and reads `index.html`. Vitest sets `NODE_ENV=test`, which would produce a dev build and hide production-only imports. `afterAll` removes the temp directory.
- **Tests:**
  - Raw first-paint size is at or below the raw budget.
  - Gzip first-paint size (level 1, summed per file) is at or below the gzip budget. It also logs a `console.info` with stricter derived targets that never fail the test.
  - A `schemas.zod-*.js` chunk must exist in the build, and `index.html` must not reference it. This fails if the lazy split silently disappears.
  - No `DevelopmentPanel-*` chunk exists, and no asset contains the `dev-panel` marker. A canary assertion checks that the development panel's source file really contains `dev-panel`.
  - No module's development block text appears in any built `.js` file. The texts come from `enabledModules[].devBlocks`: the first line's text plus every line's `detail()`.

## Relationships
- Imports `enabledModules` from `@/modules` to collect the dev-block strings to search for.
- Shells out to the project's local Vite binary and its build config.

## Notes
- The build takes several seconds. It runs once in `beforeAll` and is shared by all tests.
- The raw and gzip budgets are separate on purpose. The schema chunk is about 561 KiB raw but only about 42 KiB gzipped, so a gzip-only budget would let it through.
- Gzip level 1 is used because nginx's default `gzip_comp_level` is 1 and the project's nginx config does not override it.
- The dev-text check scans only `.js` files, because source maps carry original source text.
- Both canary assertions (the `dev-panel` marker and a non-empty `texts` list) stop the checks from passing vacuously after a rename or a change to the module data.
