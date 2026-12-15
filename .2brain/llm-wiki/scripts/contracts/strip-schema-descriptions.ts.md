---
source: scripts/contracts/strip-schema-descriptions.ts
source_sha256: 3e4d80b78d1f7c97a9d2f08e6aad2b3155fb4de10d01ad0cb9efdfdd6a493459
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:32:16.803040+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/strip-schema-descriptions.ts

## Purpose
A standalone `tsx` script that removes every generated `.describe(...)` call from the Zod schemas that orval emits, rewriting the target file in place. orval offers no option to suppress OpenAPI descriptions in its Zod output, and `override.zod.params` can only append validators, not filter ones already emitted. The ~1,700 description strings would otherwise end up in the runtime bundle, even though the schemas are only `.safeParse()`d and never read for `.description`.

## Key elements
- `ROOT`: the repo root, derived from `import.meta.url` because the script runs as ESM.
- `resolveTargetPath()`: reads the required `--target <path>` argument and resolves it against `ROOT`. It exits with code 1 if the flag or its value is missing.
- `TARGET`: the resolved path. The script exits with an error if the file does not exist, which means orval has not run yet (the message tells you to run `npm run gen:api`).
- `stripDescribeVisitor(context)`: a TypeScript transformer factory. Its visitor first recurses into the children with `ts.visitEachChild`. Then, if the node is a call to a property access named `describe`, it replaces the call with the inner `.expression`. The rest of the chain (`.regex(...)`, `.min(...)`, etc.) is kept. Because children are visited first, nested `.describe()` calls at any depth are removed in a single pass.
- Top-level flow: read the file, parse it with `ts.createSourceFile`, run `ts.transform`, print with `ts.createPrinter` (LF newlines), write back to `TARGET`, and log a success line.

## Relationships
No graph neighbors. It depends only on Node built-ins (`node:fs`, `node:path`, `node:url`) and the `typescript` package. According to its header comments, it is meant to run as the last step of the `gen:api` pipeline, right after orval.

## Notes
- It uses the AST rather than a regex because a `.describe(` can appear inside a description string itself.
- It matches any call whose method name is `describe`, with no check on the receiver.
- Comments are preserved. The printer does not remove them, so JSDoc on untouched statements stays.
- The output comes from `ts.createPrinter`, so formatting may differ from orval's original output.
- The file is overwritten in place, so run it only on generated files.
- It adds no new dependency, since it reuses the repo's existing `typescript` package.
