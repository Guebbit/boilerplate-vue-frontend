---
source: vitest.config.mutation.ts
source_sha256: 6becf3d6c436a3a767657ac5c79e07e550de232b9d48ff72d862d5f95c567f2e
context_sha256: 10a7de20b01d94790a4b67fab54e940e5bb4e7790210d3953d66cac24fe097d0
generated_at: 2026-12-14T12:49:55.812951+00:00
model: claude-code:claude-sonnet-5-5
---

# vitest.config.mutation.ts

## Purpose
Vitest config used only by Stryker (`npm run test:mutation`). It is the normal `vitest.config.ts` with a few overrides, so that vitest can run inside Stryker's `.stryker-tmp/sandbox-*` copy of the project. The mutation run and the normal run should otherwise stay the same run.

## Key elements
- **`mutationConfig` (default export)**: the config Stryker's Vitest runner reads. It is `mergeConfig(baseConfig, defineConfig({ test: {...} }))`.
- **`delete mutationConfig.test?.root`**: runs after the merge and removes the base config's `test.root`. In the sandbox, that root resolves to the sandbox directory itself. Vitest then tries to load the directory as a module, and the dry run fails with `ERR_LOAD_URL`. With the key gone, vitest uses the current working directory, which is the sandbox. An eslint-disable comment covers the `no-unsafe-member-access` rule on this line.
- **`maxWorkers: 1` and `fileParallelism: false`**: Stryker already runs several test runners in parallel (`concurrency`), and each one is a full vitest with its own pool. Without these settings, the forks multiply and the machine runs out of memory. `coverageAnalysis: "perTest"` leaves nothing for a pool to parallelise anyway.
- **`exclude`**: `configDefaults.exclude` plus `**/dist/**`, `**/.stryker-tmp/**` and `reports/**`. It also lists specs that cannot pass against instrumented or sandboxed sources. The comments in the file say none of them kill mutants:
  - `tests/cross-cutting/mutation-safe-imports.spec.ts`
  - `tests/cross-cutting/a11y-coverage.spec.ts`
  - `tests/cross-cutting/entry-chunk-budget.spec.ts`
  - `tests/unit/scripts/eslint/comment-links.spec.ts`
  - `tests/cross-cutting/route-name-coupling.spec.ts`
  - `tests/cross-cutting/module-file-shapes.spec.ts`

## Relationships
- **`vitest.config.ts`**: imported as `baseConfig` and merged with the overrides. Test setup changes belong there, not here.
- **`tsconfig.node.json`**: listed as a graph neighbor. The file does not reference it directly. It is presumably the TypeScript config that covers this config file.

## Notes
- `root: undefined` in the override would do nothing. Vite's `mergeConfig` skips keys whose value is `undefined`, so the base `root` would survive. That is why the key is deleted after the merge.
- Each excluded spec comes with a reason in the file. Most of them read source files as text, and in the sandbox those files are Stryker's instrumented output. When you add a new spec of that kind, it probably needs to be excluded here as well.
- The worker-pool pinning is mirrored in a paired backend config, `jest.config.mutation.js`, according to the file's comments.
- Keep this file a thin override.
