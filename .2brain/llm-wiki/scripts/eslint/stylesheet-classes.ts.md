---
source: scripts/eslint/stylesheet-classes.ts
source_sha256: f40b2d03e079a4f453533672a75b5b6623786464cbccdd91a37e5c9d95840ab9
context_sha256: efdffea724e225abc4f3c663a6462f1f53b279a9d1cf4ed05ca5fec59d217a3f
generated_at: 2026-12-14T07:53:17.920470+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/stylesheet-classes.ts

## Purpose
Discovers the app's own CSS classes by reading the stylesheets under `src/`, so the `no-unknown-classes` ESLint rule doesn't need a hand-maintained class list. It separates classes that are valid everywhere from classes that are valid only in one SFC, because a class's CSS only applies where it reaches.

## Key elements
- `StylesheetClasses` (interface): `global` is a set of classes valid in any file. `scopedByFile` maps an SFC path (relative to the repo root, forward slashes) to the classes from its `<style scoped>` blocks.
- `classesOfCss(css)`: parses CSS with postcss and walks every rule, nested ones included. It extracts class names from selectors with the regex `CLASS_SELECTOR`, which also catches `:deep(.name)`. Returns each name once, as a `Set`.
- `readStylesheetClasses(root)`: globs `src/**/*.css` and adds all their classes to `global`. It then globs `src/**/*.vue`, parses each SFC with `vue/compiler-sfc`, and files each `<style>` block's classes through `addBlockClasses`. Returns a `StylesheetClasses`.
- `addBlockClasses` (internal): adds an unscoped block's classes to `global`. For a scoped block, it merges the classes into that file's entry in `scopedByFile`. It adds no entry when the block defines no classes.
- `ignorePatterns(names)`: converts class names into sorted, anchored, regex-escaped patterns (`^name$`) in the format `no-unknown-classes` accepts as its `ignore` option.

## Relationships
- `tests/unit/scripts/eslint/stylesheet-classes.spec.ts` is the unit test for this module.
- `scripts/eslint/design-config.ts` is a graph neighbor. This file does not import it, and the visible content shows no direct interaction.

## Notes
- A scoped class used in a file other than its defining SFC is treated as unknown, because it styles nothing there.
- Class detection is regex-based on selector text. It does not evaluate the CSS beyond what postcss parses.
- Only `src/**` is scanned. Backslashes in `.vue` paths are normalized to `/`, but `.css` files are read without that normalization (they are not keyed by path).
- The file uses Node's `globSync` from `node:fs`, which needs a Node version that provides it.
