---
source: scripts/css-sources.ts
source_sha256: 698d710939fc2a8d68169d3e5e82dc92b05efc1c8785caef974fcaf51016cf5e
context_sha256: 2e2f41170a8fa4b1f4e58de6fd4cde3387298aca470d5a84febb86a70d393359
generated_at: 2026-12-19T04:23:00.683660+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/css-sources.ts

## Purpose
Collects all of the app's CSS in one place for the stylesheet specs and the CSS audit. It reads three places: `src/styles/main.css`, every SFC `<style>` block under `src/` (test folders excluded), and the splash `<style>` block in `index.html`. Each piece keeps the file line its CSS starts on, so a PostCSS node line maps back to a line in the real file.

## Key elements
- `ROOT` – the repo root (`process.cwd()`). Specs and scripts are expected to run from it.
- `MAIN_CSS` – the path `src/styles/main.css`, the Tailwind entry stylesheet and the app's one global stylesheet.
- `CssSource` – interface for one piece of CSS: `file` (relative to the repo root), `css`, `firstLine`, `scoped` (SFC `<style scoped>`) and `sfc` (any SFC `<style>`).
- `vueFiles(directory = 'src')` – recursively lists `.vue` files, skipping any directory named `tests`. Paths are relative to the repo root.
- `readRoot(file)` – reads a repo-root-relative file as UTF-8.
- `cssSources()` – returns `main.css` first, then one source per SFC `<style>` block. The blocks are parsed with `vue/compiler-sfc`, and `firstLine` comes from the block's `loc.start.line`.
- `documentCssSources()` – returns one source per inline `<style>` block in `index.html` (the pre-boot splash). It finds them with a regex and computes `firstLine` from the match offset.
- `insideTheme(node)` – returns `true` if a PostCSS node or any of its ancestors is an `@theme` at-rule (plain or `inline`).

## Relationships
The neighbor files are the consumers named in the module doc ("the stylesheet specs and the CSS audit"). The file imports none of them.
- `scripts/audit/css-invasive/scan.ts` – the CSS audit.
- `tests/cross-cutting/css-guidelines.spec.ts`, `css-invasiveness.spec.ts`, `design-tokens.spec.ts` and `utility-collisions.spec.ts` – the stylesheet specs.
- `scripts/tailwind-build.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are also linked in the dependency graph. The file itself doesn't show how they use it.

## Notes
- `main.css` is reported with `firstLine: 1`. An SFC block's `firstLine` is the line its content starts on, as reported by the SFC parser. Add it to a node's line offset to get the real file line.
- `documentCssSources` takes `firstLine` from the number of lines before the match start, which is the line of the `<style>` tag. A block's CSS can therefore start on the same line as that tag.
- `insideTheme` checks `'name' in node` because PostCSS types `parent` as a generic container, so `type` alone doesn't narrow the node to an at-rule.
