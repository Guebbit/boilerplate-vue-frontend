---
source: tests/cross-cutting/layer-order-pinned.spec.ts
source_sha256: 77ff6fe4d5270f24c51c92444e970a314886c979aaac78526d1cb8a8b0a1504a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:39:46.089493+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/layer-order-pinned.spec.ts

## Purpose
A Vitest test that pins the CSS `@layer` order so that the statement in `index.html` and the one at the top of `src/styles/main.css` stay identical. A layer's cascade position is set by the first rule that names it, and the bundler may load a component's chunk CSS before `main.css`. Without the statement in the HTML, Vuetify's reset would outrank its own components. The file's own example is a small button rendering at 16px.

## Key elements
- `layerOrder(path)`: reads a file and matches the first `@layer a, b, c;` statement with the regex `/@layer ([\w, \n-]+);/`. It returns the names as a trimmed array in listed order. If no statement matches, it returns `['']`, because `''.split(',')` yields one empty string.
- `describe('the @layer order')` with one test, "is stated in index.html exactly as in main.css":
  - It reads the order from `src/styles/main.css` and asserts that it has more than one layer.
  - It asserts that the order read from `index.html` equals it, including the order of the names.

## Relationships
No graph neighbors. The file is self-contained: it imports only `node:fs` and `vitest`, and nothing from the app.

## Notes
- The test reads `src/styles/main.css` and `index.html` from disk using paths relative to the working directory, so it assumes it runs from the project root.
- The `length > 1` assertion guards against the CSS statement being missing or malformed. In that case `layerOrder` returns `['']`, which has length 1. This stops the test from passing when both files lack a statement.
- Only the first `@layer` statement in each file is compared. The regex does not match block forms such as `@layer name { ... }`.
