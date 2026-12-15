---
source: scripts/eslint/stylesheet-classes.ts
source_sha256: f40b2d03e079a4f453533672a75b5b6623786464cbccdd91a37e5c9d95840ab9
context_sha256: efdffea724e225abc4f3c663a6462f1f53b279a9d1cf4ed05ca5fec59d217a3f
generated_at: 2026-12-14T09:41:05.773679+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/stylesheet-classes.ts

## Purpose
Discovers the app's own CSS classes by reading the stylesheets under `src/`, so the `no-unknown-classes` ESLint rule doesn't need a hand-maintained list. It separates classes by where their CSS actually reaches: global classes are valid in any file, while scoped classes are valid only in the SFC that defines them.

## Key elements
- `StylesheetClasses` (interface): `global` is a set of class names valid everywhere. `scopedByFile` maps an SFC path (relative to the repo root, forward slashes) to the set of classes valid only in that file.
- `classesOfCss(css)`: parses CSS with postcss and walks every rule, including nested ones. It extracts class names from selectors with the `CLASS_SELECTOR` regex, which also matches inside `:deep(.name)`. Returns each name once.
- `readStylesheetClasses(root)`: globs `src/**/*.css` and adds all their classes to `global`. It then globs `src/**/*.vue`, parses each SFC with `vue/compiler-sfc`'s `parse`, and files each `<style>` block's classes via `addBlockClasses`.
- `addBlockClasses` (internal): puts classes from an unscoped block into `global`. Classes from a `<style scoped>` block are merged into that file's `scopedByFile` entry, which is created only if the block has at least one class.
- `ignorePatterns(names)`: returns the names sorted and turned into anchored, regex-escaped patterns (`^name$`), in the form `no-unknown-classes` takes for its `ignore` option.

## Relationships
- `tests/unit/scripts/eslint/stylesheet-classes.spec.ts` is the unit test for this module.
- `scripts/eslint/design-config.ts` is a graph neighbor. Nothing in this file imports it or refers to it.

## Notes
- Scoped classes used in another file are intentionally not valid there, because their CSS doesn't apply.
- `readStylesheetClasses` normalizes only `.vue` paths to forward slashes. `.css` files only feed the global set, so their paths don't matter.
- Only `src/` is scanned. The path glob is relative to the `root` argument.
- Class names are found by regex over selector text. The regex requires a leading letter, `_`, or `-`, so a name like `.2col` is not matched.
