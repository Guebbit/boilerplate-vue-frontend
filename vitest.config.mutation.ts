import { mergeConfig, defineConfig, configDefaults } from 'vitest/config';
import baseConfig from './vitest.config';

/**
 * Vitest config used only by Stryker (`npm run test:mutation`).
 *
 * Identical to `vitest.config.ts` except that `test.root` is dropped. Stryker copies the project
 * into `.stryker-tmp/sandbox-*` and runs vitest there. `vitest.config.ts` sets
 * `root: fileURLToPath(new URL('./', import.meta.url))`, which inside the sandbox resolves to the
 * sandbox directory itself; vitest then tries to load that DIRECTORY as a module and the dry run
 * dies with `ERR_LOAD_URL: Failed to load url .../.stryker-tmp/sandbox-XXXXXX` before a single
 * mutant is tested.
 *
 * ── WHY THIS IS `delete` AND NOT `root: undefined` ───────────────────────────────────────────────
 * Passing `root: undefined` through `mergeConfig` does NOTHING. Vite's merge walks the override
 * object and skips keys whose value is `undefined`, so the base `root` survives untouched and the
 * override reads as a fix while changing nothing. Removing the key AFTER the merge is what
 * actually drops it, and with it gone vitest falls back to its default — the current working
 * directory, which inside the sandbox is the sandbox. That is the correct answer rather than a
 * lucky one: the run should be rooted wherever the copy of the project is.
 *
 * ── THE EXCLUDED SPECS ───────────────────────────────────────────────────────────────────────────
 * `mutation-safe-imports.spec.ts` reads the files in the `mutate` scope as TEXT and checks each
 * unsafe import specifier carries a `Stryker disable` directive. Inside the sandbox those files are
 * Babel's instrumented OUTPUT, not the repo's source: a comment survives, but which node it is
 * printed above depends on where the mutation switch landed. The spec would therefore be asserting
 * on Babel's formatting, and a false failure there aborts the dry run — the exact failure mode it
 * exists to prevent. It kills no mutants, so dropping it costs no signal.
 *
 * Keep this file a thin override. Anything that belongs to the test setup belongs in
 * `vitest.config.ts`, so the mutation run and the normal run stay the same run.
 */
const mutationConfig = mergeConfig(
    baseConfig,
    defineConfig({
        test: {
            /*
             * ONE worker, and the parallelism belongs to Stryker.
             *
             * Vitest sizes its pool for a standalone run — a fork per core. Under Stryker that
             * number is MULTIPLIED, not reused: Stryker runs `concurrency` test runners at once
             * and each is a full vitest with a pool of its own, so on a 32-core box three runners
             * become ~90 forks. The machine then thrashes, and the run is killed for memory long
             * before it converges.
             *
             * There is nothing for a pool to do here anyway: `coverageAnalysis: "perTest"` narrows
             * each mutant to the handful of tests that reach it, and a pool cannot parallelise
             * below a file. The paired backend pins the same thing in `jest.config.mutation.js` —
             * see its docs/build/mutation-testing.md#the-worker-pool-multiplication.
             */
            maxWorkers: 1,
            fileParallelism: false,
            // On top of vitest's own defaults, which the base config also takes verbatim: the
            // build output, the HTML report and Stryker's scratch space are not test sources.
            exclude: [
                ...configDefaults.exclude,
                '**/dist/**',
                '**/.stryker-tmp/**',
                'reports/**',
                'tests/cross-cutting/mutation-safe-imports.spec.ts',
                // Reads every module's `<module>/routes.ts` as text, and inside the sandbox those are
                // Stryker's instrumented output: `path: '...'` no longer matches, so it finds no
                // routes and fails the dry run. It guards the a11y sweeps, and kills no mutants.
                'tests/cross-cutting/a11y-coverage.spec.ts',
                // Builds the app and weighs the entry chunk; the sandbox's sources carry Stryker's
                // mutation switches, so the bundle busts the byte budget. Guards the build, kills no mutants.
                'tests/cross-cutting/entry-chunk-budget.spec.ts',
                // Resolves a `See scripts/eslint/...` path against the repo, which the sandbox is
                // not (no .git, ignored paths not copied). Guards a lint rule, kills no mutants.
                'tests/unit/scripts/eslint/comment-links.spec.ts',
                // It also executes `<module>/routes.ts` and `static-pages.ts`, so this run loses it as a killer of
                // route-name mutants; excluded because its text scan cannot pass on instrumented sources.
                'tests/cross-cutting/route-name-coupling.spec.ts',
                // Reads form schemas as text; the sandbox's are instrumented output, so its
                // numeric-bound scan sees the mutation switches. Guards a style rule, kills no mutants.
                'tests/cross-cutting/module-file-shapes.spec.ts'
            ]
        }
    })
);

// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- `mergeConfig`'s own declared return type does not resolve `.test` narrowly enough to type-check this optional chain
delete mutationConfig.test?.root;

/** The config Stryker's Vitest runner reads. */
export default mutationConfig;
