---
source: scripts/contracts/strip-schema-descriptions.ts
source_sha256: 3e4d80b78d1f7c97a9d2f08e6aad2b3155fb4de10d01ad0cb9efdfdd6a493459
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T07:44:34.352520+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/strip-schema-descriptions.ts

## Purpose
A CLI script that removes every `.describe(...)` call from the orval-generated Zod schemas, editing the target file in place. orval can't suppress OpenAPI descriptions in its Zod output, so about 1,700 description strings would otherwise ship in the runtime bundle. The schemas are only `.safeParse()`d and never read for `.description`. It runs as the last step of `gen:api`, right after orval, so the generated Zod schemas file is always written already stripped.

## Key elements
- `ROOT`: the repo root, derived from `import.meta.url` because the script runs as ESM.
- `resolveTargetPath()`: reads the required `--target <path>` argument and resolves it against `ROOT`. If the argument is missing, it prints an error and exits with code 1.
- `TARGET`: the resolved path. The script exits with code 1 if the file doesn't exist, with a hint to run `npm run gen:api` first.
- `stripDescribeVisitor`: a TypeScript transformer factory. It visits children first via `ts.visitEachChild`. It then replaces any `X.describe(args)` call expression with `X`, so the rest of the chain (`.regex()`, `.min()`, and so on) stays intact. Because children are visited first, nested `.describe()` calls at any depth are removed in a single pass.
- Main flow (top-level code):
  1. Read the file.
  2. Parse it with `ts.createSourceFile`.
  3. Run `ts.transform`.
  4. Print with `ts.createPrinter` (LF newlines).
  5. Overwrite the target file.
  6. Log a success line.

## Relationships
No graph neighbors. It uses only Node built-ins and the `typescript` package, which the repo already depends on. By its own comments it is invoked from `gen:api` after orval.

## Notes
- It uses the AST rather than a regex because a regex could match a `.describe(` inside one of the description strings.
- The output is re-printed by the TypeScript printer, so formatting may differ from orval's. JSDoc comments on untouched statements are kept (`removeComments` is not enabled).
- The file is modified in place with no backup. Re-running on an already stripped file is harmless, since no `.describe` calls remain.
- Any call of the form `<expr>.describe(...)` is stripped, not just calls on Zod schemas.
