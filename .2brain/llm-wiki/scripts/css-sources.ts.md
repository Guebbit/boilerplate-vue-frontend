---
source: scripts/css-sources.ts
source_sha256: 698d710939fc2a8d68169d3e5e82dc92b05efc1c8785caef974fcaf51016cf5e
context_sha256: d781165a9dc3f5a685cfb07fadc1aa0a1e46a2077195305a8fd57d6d6f2e97a8
generated_at: 2026-12-14T07:44:41.688796+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/css-sources.ts

## Purpose

Collects all of the app's CSS into one list of `CssSource` records for the stylesheet specs and the CSS audit. CSS lives in three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the splash `<style>` in `index.html`. Each source records the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.

## Key elements

- `ROOT` — the repo root (`process.cwd()`). Specs and scripts are expected to run from it.
- `MAIN_CSS` — path of the Tailwind entry stylesheet, `src/styles/main.css`.
- `CssSource` — interface with `file` (repo-relative), `css` (text), `firstLine` (file line of the CSS's first line), `scoped` (SFC `<style scoped>`) and `sfc` (any SFC `<style>`).
- `vueFiles(directory = 'src')` — recursively lists `.vue` files, skipping any directory named `tests`. Paths are relative to the repo root.
- `readRoot(file)` — reads a repo-relative file as UTF-8.
- `cssSources()` — returns `main.css` first, then every SFC style block. This is the CSS the app ships with.
- `documentCssSources()` — returns the inline `<style>` blocks of `index.html` (the pre-boot splash). Blocks are found with a regex, and `firstLine` is computed from the match offset.
- `insideTheme(node)` — walks up the PostCSS parents and returns `true` if the node is inside an `@theme` block (plain or `inline`).
- `sfcStyles` (not exported) — parses one SFC with `vue/compiler-sfc` and tags each style block with `style.loc.start.line`.

## Relationships

The six neighbors are the file's consumers. This page does not describe their internals; the lists below come from the neighbor names and this file's own doc comment.

- `scripts/audit/css-invasive/scan.ts` — the CSS audit named in the module doc.
- `tests/cross-cutting/css-guidelines.spec.ts`, `css-invasiveness.spec.ts`, `design-tokens.spec.ts` and `utility-collisions.spec.ts` — the stylesheet specs named in the module doc.
- `scripts/tailwind-build.ts` — a neighbor in the dependency graph. The file content does not show how the two interact.

## Notes

- `cssSources()` does not include the `index.html` splash styles. Callers that need them must also call `documentCssSources()`.
- `main.css` always has `firstLine` 1. An SFC block uses the line its content starts on, from the Vue compiler.
- `vueFiles` skips directories named exactly `tests` at any depth under the starting directory.
- `insideTheme` uses a `'name' in node` check because PostCSS types `parent` too loosely for `type` alone to narrow it.
