---
source: scripts/css-sources.ts
source_sha256: 698d710939fc2a8d68169d3e5e82dc92b05efc1c8785caef974fcaf51016cf5e
context_sha256: d781165a9dc3f5a685cfb07fadc1aa0a1e46a2077195305a8fd57d6d6f2e97a8
generated_at: 2026-12-14T09:32:23.671831+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/css-sources.ts

## Purpose
Collects all of the app's CSS into a uniform list of `CssSource` records for the stylesheet specs and the CSS audit. CSS lives in three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the splash `<style>` in `index.html`. Each source records the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.

## Key elements
- `ROOT` — the repo root (`process.cwd()`); specs and scripts are expected to run from it.
- `MAIN_CSS` — path of the Tailwind entry stylesheet, `src/styles/main.css`.
- `CssSource` — interface with `file` (repo-relative), `css` (text), `firstLine` (file line of the CSS's first line), `scoped` (SFC `<style scoped>`), and `sfc` (any SFC `<style>`).
- `vueFiles(directory = 'src')` — recursively lists `.vue` files, skipping any directory named `tests`.
- `readRoot(file)` — reads a repo-relative file as UTF-8.
- `cssSources()` — returns `main.css` first, then every SFC style block (parsed with `vue/compiler-sfc`; `firstLine` comes from `style.loc.start.line`).
- `documentCssSources()` — extracts the inline `<style>` blocks of `index.html` with a regex. `firstLine` is computed from the match offset.
- `insideTheme(node)` — walks up the PostCSS parent chain and returns `true` if the node is inside an `@theme` at-rule (plain or `inline`).

## Relationships
This is the shared CSS-collection module for its neighbors:
- `scripts/audit/css-invasive/scan.ts` and `scripts/tailwind-build.ts` are scripts that sit in the same dependency graph.
- `tests/cross-cutting/css-guidelines.spec.ts`, `css-invasiveness.spec.ts`, `design-tokens.spec.ts` and `utility-collisions.spec.ts` are the stylesheet specs. They are linked in the graph, and the module header names the stylesheet specs and the CSS audit as its consumers.

## Notes
- `cssSources()` does not include `index.html`. Call `documentCssSources()` separately for the splash styles.
- `main.css` has `scoped: false` and `sfc: false`. Only SFC blocks have `sfc: true`.
- `vueFiles` excludes folders named exactly `tests` at any depth, not other test-like names.
- `insideTheme` checks `'name' in node` because PostCSS types `parent` as a generic container.
- The `index.html` regex matches `<style ...>` tags only, so it would also catch style tags inside HTML comments or scripts.
