---
source: tsconfig.json
source_sha256: c7b91fb93f8a68d09c11f7850ebfd78b09c1b422af3915d897fd1ef61ed5e6d2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:32:34.449804+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.json

## Purpose
Root TypeScript configuration that acts as a solution-style entry point. It compiles no files itself and delegates to four project-specific configs via project references.

## Key elements
- `"files": []` — the root project includes no source files directly.
- `"references"` — points to four sub-configs:
  - `./tsconfig.node.json`
  - `./tsconfig.app.json`
  - `./tsconfig.vitest.json`
  - `./tsconfig.cypress.json`
- `"compilerOptions.module": "NodeNext"` — the only compiler option set at this level.

## Relationships
- Links to the four referenced tsconfig files by relative path. Their contents aren't shown here. Based on their names, they cover Node tooling, the app, Vitest, and Cypress.
- The dependency graph shows no other neighbors.

## Notes
- Because `files` is empty and there is no `include`, running `tsc` against this file alone checks nothing. Build mode (`tsc --build`) or `vue-tsc --build` is needed to process the referenced projects.
- Compiler options set here are not inherited by the referenced projects unless those configs `extend` this file. This page can't tell whether they do.
