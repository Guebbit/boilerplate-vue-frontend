#!/usr/bin/env tsx
/**
 * Runs Stryker — `npm run test:mutation`.
 *
 * A wrapper rather than a bare `stryker run`, for four jobs a JSON config cannot do.
 *
 * The backend has the same wrapper at `scripts/mutation/run-tests.ts` — same shape, not the same
 * bytes. It cleans a different scratch root, because its runner starts an in-memory MongoDB per
 * suite and this one starts nothing; it also carries its own OOM hint and CommonJS `__dirname`.
 *
 * ── 1. MACHINE SETTINGS COME FROM `.env` ─────────────────────────────────────────────────────────
 * `concurrency` and the per-worker heap are properties of the MACHINE, not of the project, and
 * `stryker.config.json` is committed and shared. Both are read here from `.env` — via Node's own
 * `process.loadEnvFile()`, since npm scripts do not otherwise see it — so a laptop and a 16-core
 * desktop can disagree without either editing a tracked file.
 *
 * An explicit CLI flag always wins over the environment. That is what keeps
 * `.github/workflows/mutation.yml`'s `--concurrency 3` authoritative on a runner that has no `.env`
 * at all.
 *
 * ── 2. THE SANDBOX ROOT IS CLEARED BEFORE THE RUN ────────────────────────────────────────────────
 * Stryker removes `.stryker-tmp/` when a run ENDS. A run that is killed — ^C, an OOM, a laptop
 * closing — leaves its sandbox behind, and the next run adds another beside it. One copy of the
 * project is cheap; the backend measured 88 GB of them after a run that could not finish. Clearing
 * before starting costs nothing when there is nothing to clear.
 *
 * ── 3. THE OOM LOOP FAILS FAST ───────────────────────────────────────────────────────────────────
 * A run that thrashes does not announce itself: it looks like a slow run, and the ETA it prints
 * grows rather than shrinks. The backend measured 36 hours remaining after 90 minutes at 3%.
 * Watching for repeated `ran out of memory` and stopping is the difference between losing three
 * minutes and losing an afternoon.
 *
 * This repo has not hit that loop — vitest transforms with esbuild, which type-checks nothing and
 * so caches nothing per mutant. The guard is here anyway because the property that keeps it true is
 * a configuration choice rather than a law: see
 * `docs/build/mutation-testing-speed.md#why-this-repo-does-not-hit-the-backend-s-oom-loop`.
 *
 * ── 4. A PARTIAL RUN KEEPS THE REPORT WHOLE ──────────────────────────────────────────────────────
 * Stryker writes `reports/mutation/mutation.json` from scratch, so `--mutate <file>` would leave a
 * report of one file. Instead the run is laid over the report that was there (`ci/merge.ts`): that
 * file takes the new result, the rest keep theirs — a pulled nightly stays whole.
 * @see docs/build/mutation-testing.md#which-file-is-what
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { MUTATION_REPORT_PATH } from './baseline';
import { overlayReport, renderHtml, type StrykerReport } from './ci/merge';
import { failScript } from '../fail-script';

/*
 * Two levels: this file is `scripts/mutation/run-tests.ts`, so one `..` reaches `scripts/` and
 * Stryker would be spawned against a directory holding neither the config nor the sources.
 */
const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

/** Stryker's own scratch space: one copy of the project per run, removed only on a clean exit. */
const SANDBOX_ROOT = path.join(REPO_ROOT, '.stryker-tmp');

/**
 * ESTIMATE, not a measurement — unlike the backend, no case study exists for this repo's own
 * worker RSS (docs/build/mutation-testing-speed.md#why-this-repo-does-not-hit-the-backend-s-oom-loop
 * documents why it hasn't needed one). Picked above `STRYKER_WORKER_HEAP_MB`'s own default
 * (2048 MB): that number bounds only V8's old-space, while a worker's actual RSS also carries
 * jsdom and Vitest's own overhead on top of it. Re-measure with
 * `npx stryker run --mutate <one file> --concurrency 1` (watching RSS) if OOM restarts ever show
 * up here, and replace this constant with the result.
 */
const STRYKER_WORKER_PEAK_MB_ESTIMATE = 2500;

/** Headroom left unclaimed for the OS and an editor. */
const OS_RESERVE_MB = 2048;

/**
 * How many restarts, inside how long, count as the loop rather than bad luck.
 *
 * A single restart is survivable — a genuinely heavy suite can trip the ceiling once. Six inside
 * ten minutes is not a heavy suite, it is a run that will not converge.
 */
const OOM_LIMIT = 6;

/** Restarts inside this window count toward {@link OOM_LIMIT}. */
const OOM_WINDOW_MS = 10 * 60 * 1000;

// Load `.env` into `process.env` (Node's own loader); CI has none, which is fine.
try {
    process.loadEnvFile();
} catch {
    /* no .env in this checkout — CI is the normal case */
}

/** Every CLI argument after the script name, forwarded to Stryker. */
const passthrough = process.argv.slice(2);

/** A positive integer from the environment, or undefined when unset, empty or nonsense. */
const positiveInteger = (value: string | undefined): number | undefined => {
    const parsed = Number(value?.trim());
    return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
};

/**
 * How many Stryker workers to run.
 *
 * `STRYKER_CONCURRENCY` always wins. Unset, the safe number is computed from this machine rather
 * than left to `stryker.config.json`'s committed `concurrency: 6` — a number sized for whichever
 * machine last edited that file, not necessarily this one.
 *
 * @returns `STRYKER_CONCURRENCY` when set, otherwise the lower of `logical CPUs - 1` and free RAM
 *   divided by `STRYKER_WORKER_PEAK_MB_ESTIMATE`
 */
const resolveConcurrency = (): number => {
    const configured = positiveInteger(process.env.STRYKER_CONCURRENCY);
    if (configured) return configured;

    const cpuCap = os.cpus().length - 1;
    const ramCap = Math.floor(
        (os.totalmem() / 1024 / 1024 - OS_RESERVE_MB) / STRYKER_WORKER_PEAK_MB_ESTIMATE
    );
    // At least one, or a single-core, low-memory machine would compute zero and run nothing.
    return Math.max(1, Math.min(cpuCap, ramCap));
};

/** Workers to run, resolved once. */
const concurrency = resolveConcurrency();

/** Per-worker heap ceiling in MB, from `STRYKER_WORKER_HEAP_MB`; unset leaves Node's default. */
const heapMb = positiveInteger(process.env.STRYKER_WORKER_HEAP_MB);

/** The Stryker command line: a computed `--concurrency` unless given, then the caller's flags. */
const strykerArguments = [
    'run',
    ...(passthrough.some((argument) => argument.startsWith('--concurrency'))
        ? []
        : ['--concurrency', String(concurrency)]),
    ...passthrough
];

/**
 * `--max-old-space-size` is containment, not a cure: it decides how quickly a leak announces itself
 * rather than whether one exists. Left unset, Node derives its own limit from total system RAM, so
 * the same code gets a longer runway on a bigger machine — which is how a leak stays invisible on
 * the box most able to survive it.
 */
const childEnvironment = {
    ...process.env,
    ...(heapMb
        ? {
              NODE_OPTIONS:
                  `${process.env.NODE_OPTIONS ?? ''} --max-old-space-size=${heapMb}`.trim()
          }
        : {})
};

/** The report Stryker writes. */
const reportFile = path.join(REPO_ROOT, MUTATION_REPORT_PATH);

/** Stryker's HTML page, beside the report. */
const pageFile = path.join(path.dirname(reportFile), 'index.html');

/** Reads a Stryker JSON report. */
const readStrykerReport = (): StrykerReport =>
    JSON.parse(readFileSync(reportFile, 'utf8')) as StrykerReport;

/** Whether this run mutates only some files — Stryker's `--mutate`, long or short. */
const partial = passthrough.some(
    (argument) => argument === '--mutate' || argument === '-m' || argument.startsWith('--mutate=')
);

/** The report on disk before a partial run, and when it was written; a full run replaces it. */
const previous =
    partial && existsSync(reportFile)
        ? { report: readStrykerReport(), writtenAt: statSync(reportFile).mtimeMs }
        : undefined;

/**
 * Lays a partial run's report over the one that was on disk, and redraws the page from the result.
 * Skipped when Stryker wrote no new report.
 */
const keepReportWhole = (): void => {
    if (!previous || statSync(reportFile).mtimeMs === previous.writtenAt) return;

    const merged = overlayReport(previous.report, readStrykerReport());
    writeFileSync(reportFile, JSON.stringify(merged));
    writeFileSync(pageFile, renderHtml(readFileSync(pageFile, 'utf8'), merged));
    console.log(
        `[mutation] ${MUTATION_REPORT_PATH}: this run laid over the report already there, ` +
            `${Object.keys(merged.files).length} files in it.`
    );
};

/** Runs Stryker, watches its output for the OOM restart loop and mirrors its exit code. */
const main = async () => {
    await rm(SANDBOX_ROOT, { recursive: true, force: true });

    console.log(
        `[mutation] concurrency=${concurrency} ` +
            `heap=${heapMb ? `${heapMb} MB` : 'node default (derived from total RAM)'}`
    );

    const startedAt = Date.now();
    let oomRestarts = 0;
    let abortedForOom = false;

    const stryker = spawn('npx', ['stryker', ...strykerArguments], {
        cwd: REPO_ROOT,
        env: childEnvironment,
        /**
         * `pipe` on stdout so the OOM line can be counted; every chunk is forwarded unchanged, so
         * the progress bar and the report still reach the terminal as they would unwrapped.
         */
        stdio: ['inherit', 'pipe', 'inherit']
    });

    stryker.stdout.on('data', (chunk: Buffer) => {
        process.stdout.write(chunk);
        if (abortedForOom) return;

        oomRestarts += chunk.toString().split('ran out of memory').length - 1;
        if (oomRestarts < OOM_LIMIT || Date.now() - startedAt > OOM_WINDOW_MS) return;

        abortedForOom = true;
        console.error(
            `\n[mutation] STOPPING: ${oomRestarts} worker restarts in the first ` +
                `${Math.round((Date.now() - startedAt) / 60_000)} minutes.\n\n` +
                `  This is the OOM/strand loop, not a slow run. Every restart discards that\n` +
                `  worker's in-progress mutants, so the run cannot converge — the remaining-time\n` +
                `  estimate will climb rather than fall if it is left alone.\n\n` +
                `  What to read: docs/build/mutation-testing.md.\n` +
                `  What it usually is: a transform that caches per-file state across mutants.\n` +
                `  What to check first: that nothing has enabled vitest's \`typecheck\` option,\n` +
                `  which is the one setting that would give this repo the backend's problem.\n`
        );
        stryker.kill('SIGTERM');
    });

    stryker.on('exit', (code) => {
        if (abortedForOom) process.exit(1);
        keepReportWhole();
        process.exit(code ?? 1);
    });
};

main().catch(failScript);
