---
source: tests/cross-cutting/layer-order-pinned.spec.ts
source_sha256: 77ff6fe4d5270f24c51c92444e970a314886c979aaac78526d1cb8a8b0a1504a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:38:08.469964+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/layer-order-pinned.spec.ts

## Purpose
A Vitest spec that checks the CSS `@layer` order declared in `index.html` is identical to the one declared at the top of `src/styles/main.css`. A layer's place in the cascade is set by the first rule that names it. The bundler may load a component's chunk CSS before `main.css`, so the order must also be stated in the HTML. Without that, Vuetify's reset would outrank its own components, and a small button would render at 16px.

## Key elements
- `layerOrder(path)`: reads a file and finds the first `@layer a, b, c;` statement with a regex. It returns the comma-separated names, trimmed, in order. If no statement matches, it returns `['']`.
- `describe('the @layer order')` with one test, `is stated in index.html exactly as in main.css`:
  - It reads the order from `src/styles/main.css` and asserts that it has more than one layer.
  - It asserts that the order read from `index.html` equals it.

## Relationships
None. It has no graph neighbors and imports only `node:fs` and `vitest`.

## Notes
- Paths are relative, so the test assumes it runs from the project root.
- The regex only accepts word characters, commas, spaces, newlines and hyphens inside the statement, and it only looks at the first `@layer` list statement in each file. A block form such as `@layer name { ... }` doesn't match it.
- The `length > 1` assertion stops the test passing vacuously if `main.css` has no parsable statement. In that case `layerOrder` returns `['']`, which has length 1.
- A mismatch means one of the two declarations needs updating to match the other.
