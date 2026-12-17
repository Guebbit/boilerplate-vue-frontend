#!/usr/bin/env tsx
/**
 * Mutation testing scoped to the files a branch changed — `npm run test:mutation:diff`, and the
 * `mutation-diff` job on every pull request.
 *
 * The same Stryker run as `test:mutation`, narrowed to the changed files (whole files, not lines),
 * then the per-file ratchet with `--diff`. It never records: a partial report cannot erase the
 * baseline. A file the baseline has not seen passes; the next sweep records it.
 *
 * Stryker's own exit code is ignored on purpose: it is `thresholds.break` firing on the diff's
 * average, the number this script exists NOT to judge by. The ratchet is the verdict. A run that
 * wrote no report (an OOM abort, a crash) is a failure.
 *
 * The backend has the same job at `scripts/mutation/run-diff.ts`; this one is a port, not a copy:
 * it needs none of the backend's `stryker-run`, `git-base` or `modules-on-disk` helpers.
 *
 * Usage:
 *   npm run test:mutation:diff                    # against origin/main
 *   npm run test:mutation:diff -- --base=HEAD~3
 * @see docs/build/mutation-testing.md#the-pull-request-diff
 */
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { flagValue } from '../cli';
import { failScript } from '../fail-script';
import { MUTATION_REPORT_PATH } from './baseline';
import { changedMutable, mutableFiles } from './mutate-scope';

/** What a run touches outside the pure part: git, Stryker, the ratchet. */
export interface DiffBoundaries {
    /** The files added, copied, modified or renamed since the merge base with `base`. */
    changedSince: (base: string) => string[];
    /** Runs Stryker on these files; resolves to whether it wrote a new report. */
    mutate: (files: string[]) => Promise<boolean>;
    /** The ratchet's exit code for the report just written. */
    grade: () => number;
}

/**
 * The run: changed files inside the mutate scope, mutated, then graded.
 *
 * @param base - the git ref to diff against
 * @param boundaries - git, Stryker and the ratchet
 * @returns the exit code
 */
export const runDiff = (base: string, boundaries: DiffBoundaries): Promise<number> => {
    const files = changedMutable(boundaries.changedSince(base), mutableFiles());
    if (files.length === 0) {
        console.log('[mutation-diff] no mutable source files changed: nothing to measure.');
        return Promise.resolve(0);
    }
    console.log(`[mutation-diff] ${String(files.length)} changed file(s) against ${base}:`);
    for (const file of files) console.log(`  ${file}`);
    return boundaries.mutate(files).then((wroteReport) => {
        if (wroteReport) return boundaries.grade();
        console.error('[mutation-diff] Stryker wrote no report: it was aborted or crashed.');
        return 1;
    });
};

// Runs only as the entry point: a test imports `runDiff` and injects the boundaries.
if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
    const reportFile = path.resolve(import.meta.dirname, '..', '..', MUTATION_REPORT_PATH);
    const writtenAt = (): number | undefined =>
        existsSync(reportFile) ? statSync(reportFile).mtimeMs : undefined;

    runDiff(flagValue('base') ?? 'origin/main', {
        // `A...HEAD`: git takes the merge base itself. A base ref git cannot find fails the script: the job
        // checks out the whole history, so that is a real fault, not a reason to skip.
        changedSince: (base) =>
            execFileSync('git', ['diff', '--name-only', '--diff-filter=ACMR', `${base}...HEAD`], {
                encoding: 'utf8'
            })
                .split('\n')
                .filter((line) => line !== ''),
        mutate: (files) =>
            new Promise((resolve, reject) => {
                const before = writtenAt();
                // `run-tests.ts` carries the concurrency, heap cap and OOM guard of every Stryker run.
                spawn(
                    'npx',
                    [
                        'tsx',
                        'scripts/mutation/run-tests.ts',
                        '--mutate',
                        files.join(','),
                        '--force'
                    ],
                    { stdio: 'inherit' }
                )
                    .on('error', reject)
                    .on('exit', () => {
                        resolve(writtenAt() !== undefined && writtenAt() !== before);
                    });
            }),
        grade: () =>
            // A null status (killed by a signal) counts as 2.
            spawnSync('npx', ['tsx', 'scripts/mutation/check-baseline.ts', '--diff'], {
                stdio: 'inherit'
            }).status ?? 2
    })
        .then((code) => {
            process.exitCode = code;
        })
        .catch(failScript);
}
