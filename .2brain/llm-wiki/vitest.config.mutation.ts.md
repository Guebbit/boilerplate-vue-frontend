---
source: vitest.config.mutation.ts
source_sha256: 6becf3d6c436a3a767657ac5c79e07e550de232b9d48ff72d862d5f95c567f2e
context_sha256: 10a7de20b01d94790a4b67fab54e940e5bb4e7790210d3953d66cac24fe097d0
generated_at: 2026-12-14T09:33:26.433505+00:00
model: claude-code:claude-sonnet-5-5
---

# vitest.config.mutation.ts

## Purpose

Vitest config used only by Stryker (`npm run test:mutation`). It is the base `vitest.config.ts` with `test.root` removed and a few test-pool and exclusion overrides. Stryker runs vitest inside a copied `.stryker-tmp/sandbox-*` directory. There, the base config's `root` resolves to the sandbox directory itself, and the dry run fails with `ERR_LOAD_URL`.

## Key elements

- **`mutationConfig` (default export)**: `mergeConfig(baseConfig, defineConfig({ test: {...} }))`, followed by `delete mutationConfig.test?.root`. This is the config Stryker's Vitest runner reads.
- **`delete mutationConfig.test?.root`**: runs after the merge. Vite's `mergeConfig` skips `undefined` override values, so `root: undefined` would leave the base `root` in place. Without `root`, vitest defaults to the current working directory, which is the sandbox.
- **`maxWorkers: 1` and `fileParallelism: false`**: Stryker already runs several test runners in parallel, and each is a full vitest with its own pool. Default pools would multiply into dozens of forks and exhaust memory. With `coverageAnalysis: "perTest"`, a pool would have nothing to parallelise anyway.
- **`exclude`**: extends `configDefaults.exclude` with `**/dist/**`, `**/.stryker-tmp/**` and `reports/**`. It also excludes these specs:
  - `tests/cross-cutting/mutation-safe-imports.spec.ts`
  - `tests/cross-cutting/a11y-coverage.spec.ts`
  - `tests/cross-cutting/entry-chunk-budget.spec.ts`
  - `tests/unit/scripts/eslint/comment-links.spec.ts`
  - `tests/cross-cutting/route-name-coupling.spec.ts`
  - `tests/cross-cutting/module-file-shapes.spec.ts`

## Relationships

- **`vitest.config.ts`**: imported as `baseConfig` and merged. This file only overrides it, so the mutation run stays the same run as the normal one apart from the differences above.
- **`tsconfig.node.json`**: no interaction is visible in this file's content.

## Notes

- Every excluded spec either reads source files as text or depends on the repo layout, build output or bundle size. Inside the sandbox, the sources are Stryker's instrumented output and the layout differs (no `.git`, ignored paths not copied). The comments in the file say none of these specs kill mutants, with one exception. `route-name-coupling.spec.ts` also executes `routes.ts` and `static-pages.ts`, so the mutation run loses it as a killer of route-name mutants.
- Keep this file a thin override. Test setup belongs in `vitest.config.ts`.
- The `delete` line carries an `eslint-disable` for `@typescript-eslint/no-unsafe-member-access`. `mergeConfig`'s declared return type does not resolve `.test` narrowly enough for the optional chain to type-check.
- The comments describe `jest.config.mutation.js` as the paired backend config that pins the same worker setting.
