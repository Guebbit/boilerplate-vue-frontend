---
source: scripts/css-sources.ts
source_sha256: 698d710939fc2a8d68169d3e5e82dc92b05efc1c8785caef974fcaf51016cf5e
context_sha256: 2e2f41170a8fa4b1f4e58de6fd4cde3387298aca470d5a84febb86a70d393359
generated_at: 2026-12-19T06:00:44.314999+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/css-sources.ts

## Purpose
Collects all CSS the app ships with so the stylesheet specs and the CSS audit can analyze it. CSS lives in three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the inline splash `<style>` in `index.html`. Each source records the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.

## Key elements
- `ROOT` — the repo root (`process.cwd()`); specs and scripts are expected to run from it.
- `MAIN_CSS` — path of the Tailwind entry stylesheet, `src/styles/main.css`.
- `CssSource` — interface describing one piece of CSS: `file` (repo-relative), `css` (text), `firstLine` (file line of the CSS's first line), `scoped` (SFC `<style scoped>`), and `sfc` (any SFC `<style>`).
- `vueFiles(directory = 'src')` — recursively lists `.vue` files, skipping any directory named `tests`. Paths are relative to the repo root.
- `readRoot(file)` — reads a repo-relative file as UTF-8.
- `cssSources()` — returns `main.css` first, then every SFC style block. SFC blocks are parsed with `vue/compiler-sfc`, and `firstLine` comes from the style block's `loc.start.line`.
- `documentCssSources()` — extracts the inline `<style>` blocks of `index.html` with a regex. `firstLine` is computed by counting newlines before the match.
- `insideTheme(node)` — walks up the PostCSS parent chain and returns `true` if the node is inside an `@theme` at-rule (plain or `inline`).

## Relationships
This is a shared helper for the CSS-related checks. The neighbors below are the files in its dependency graph, so they are its consumers or related callers:
- `scripts/audit/css-invasive/scan.ts` — the CSS audit.
- `tests/cross-cutting/css-guidelines.spec.ts`, `css-invasiveness.spec.ts`, `design-tokens.spec.ts`, and `utility-collisions.spec.ts` — the cross-cutting stylesheet specs.
- `scripts/tailwind-build.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` — also linked in the graph. The file itself doesn't show how they use it.

## Notes
- `documentCssSources()` is separate from `cssSources()`, so callers that want the splash CSS must combine the two themselves.
- `firstLine` for `main.css` is always `1`, and `index.html` blocks use the line of the `<style>` tag match start.
- The `index.html` regex doesn't handle `<style>` tags inside comments or strings.
- `insideTheme` checks `'name' in node` because PostCSS types `parent` as a generic container, so `type` alone doesn't narrow it.
