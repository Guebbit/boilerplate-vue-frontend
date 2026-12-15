---
source: tsconfig.json
source_sha256: c7b91fb93f8a68d09c11f7850ebfd78b09c1b422af3915d897fd1ef61ed5e6d2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:49:02.239765+00:00
model: claude-code:claude-sonnet-5-5
---

# tsconfig.json

## Purpose
Root TypeScript configuration that acts as a solution-style entry point. It compiles no files itself (`"files": []`) and delegates to separate project configs through TypeScript project references.

## Key elements
- `files: []`: The root config includes no source files.
- `references`: Points to four sub-configs:
  - `./tsconfig.node.json`
  - `./tsconfig.app.json`
  - `./tsconfig.vitest.json`
  - `./tsconfig.cypress.json`
- `compilerOptions.module: "NodeNext"`: The only compiler option set at this level.

## Relationships
- It has no dependency-graph neighbors. Its only links are the four referenced `tsconfig.*.json` files listed above.
- The names suggest the split is by environment: Node tooling, the app, Vitest and Cypress. The file content does not confirm this.

## Notes
- Because `files` is empty, running `tsc` against this file directly checks nothing. Each referenced project has to be built or checked on its own, or with `tsc --build`.
- Each referenced config defines its own `include` and options.
