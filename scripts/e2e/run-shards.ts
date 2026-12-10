#!/usr/bin/env tsx
/**
 * Runs the Cypress e2e specs in parallel shards against ONE preview server — the worker behind
 * `npm run test:e2e`.
 *
 * A BUILT bundle, not a dev server. `vite dev` compiles a route the first time a browser asks for
 * it, so with four browsers on one server the compile queue lands inside Cypress' timeouts and the
 * suite fails on whichever spec reached its form first — reading as a random flake rather than as
 * the contention it is. `vite preview` serves static files, so shard count stops affecting timing.
 * Measured: 4/4 green in 153s against a build, where the same specs on a dev server took ~250s and
 * failed two shards in two runs out of three.
 *
 * ── WHY ──────────────────────────────────────────────────────────────────────────────────────────
 * Cypress runs specs one after another, on one core. Measured 2026-08-14 that is 12m54s of a ~10
 * minute gate, on a machine with sixteen. Cypress's own parallelisation is a Cloud feature, but
 * nothing stops several `cypress run` processes sharing one server — the balancing is the only
 * part Cloud actually adds, and seventeen specs with known durations do not need a service to
 * balance them.
 *
 * ── WHY THIS IS SAFE HERE, AND NOT SAFE FOR THE LIVE PROFILE ─────────────────────────────────────
 * Each shard gets its OWN demo backend (the paired repo's `npm run demo`: the real API against an
 * in-memory Mongo, seeded, booted below on `E2E_SHARD_BACKEND_PORT_BASE` + N). `cy.restore()` reseeds only that
 * shard's database, so shards cannot see each other. The built bundle is shared; each shard's
 * Cypress carries `CYPRESS_apiUrl`, which `cy.visit` injects into the page as the runtime
 * `__E2E_API_URL` override (see `src/infrastructure/http/client.ts`).
 *
 * Under the LIVE profile there is ONE real Mongo that every shard would reset out from under the
 * others, mid-test. So this refuses to run when the live profile is active rather than trusting
 * the caller to remember; `test:e2e:live` stays sequential on purpose.
 *
 * ── BALANCING ────────────────────────────────────────────────────────────────────────────────────
 * Longest-first onto the least-loaded shard (LPT), weighted by MEASURED durations rather than by
 * file size. Size is actively misleading here: a spec whose cases are all `cy.skipUnlessLive()`
 * costs a fraction of a second under the demo profile whatever its line count.
 *
 * Wall-clock cannot go below the longest single spec, so that is the floor no matter how many
 * shards are used.
 *
 * ── ONE SLICE PER RUNNER (CI) ────────────────────────────────────────────────────────────────────
 * A CI runner has 4 vCPUs, so the whole suite on one runner starves its own shards and overruns
 * the job limit. `E2E_SLICE=<i>/<N>` (or `antibot`) makes this process run only slice `i` of the
 * same balanced split the nightly live matrix uses, as one local shard; the workflow's matrix
 * supplies the other slices on other runners. See docs/build/live-e2e.md#ci-slices.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { globSync } from 'node:fs';
import path from 'node:path';
import {
    resolveBackendDemoCommand,
    resolveBackendDemoShardLimit
} from '../pairing/paired-backend-path';
import { createDemoScratchDirectory, removeDemoScratchDirectory } from '../demo/scratch-directory';
import { ANTIBOT_SPEC_GLOBS, FUNCTIONAL_SPEC_GLOBS } from './cypress-spec-globs';
import { ANTIBOT_BACKEND_ENV } from './antibot-backend';
import { appOriginEnvironment, shardBackendPortBase, shardSinkPortBase } from './ports';
import { sinkUrlForPort } from './webhook-sink';
import { weighSpecs, balanceShards } from './shard-balancer';
import { printFlakyReport, resetFlakyReport } from './flaky-report';
import { resolveSpecSeconds } from './spec-durations';
import { runWatched } from './shard-process';
import { failScript } from '../fail-script';
import { countFinishedSpecs, judgeShard } from './shard-verdict';
import { liveShardFiles, parseSliceRequest } from './live-shard';

/*
 * Two levels: this file is `scripts/e2e/run-shards.ts`, so one `..` reaches `scripts/`, where
 * every glob below matches nothing and the run reports success having scheduled no specs.
 */
const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

// Load `.env` into `process.env` (Node's own loader); CI has none, which is fine.
try {
    process.loadEnvFile();
} catch {
    /* no .env in this checkout — CI is the normal case */
}

// Sharding the live profile would reset one shared database under every shard: refuse.
if (process.env.CYPRESS_liveProfile === 'true') {
    console.error(
        '\n[e2e-shard] Refusing to shard the LIVE profile.\n\n' +
            '  cy.restore() re-seeds the paired backend’s ONE real database, which every\n' +
            '  shard would reset out from under the others. Run `npm run test:e2e:live`, which\n' +
            '  is sequential for exactly this reason. (The demo profile shards safely: each\n' +
            '  shard boots its own in-memory backend below.)\n'
    );
    process.exit(2);
}

/** A positive integer from the environment, or undefined when unset, empty or nonsense. */
const positiveInteger = (value: string | undefined): number | undefined => {
    const parsed = Number(value?.trim());
    return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
};

/** How many shards to run, from `E2E_SHARDS`; four when unset. */
const shardCount = positiveInteger(process.env.E2E_SHARDS) ?? 4;

/**
 * Globbed rather than listed: a new module's suite is sharded the day it appears, and a deleted
 * one stops being scheduled without anyone editing this file.
 *
 * Keyed by the full relative path, not the basename: every module ships its own
 * `a11y.cy.ts`, and a basename key would look up the SAME measured duration for all of them
 * regardless of how much that module's sweep actually costs.
 */
const specs = globSync(FUNCTIONAL_SPEC_GLOBS, { cwd: REPO_ROOT })
    /**
     * Cypress' `--spec` wants posix separators whatever the platform globbed with, and the sort
     * keeps a run's shard assignment stable rather than at the mercy of directory order.
     */
    .map((entry) => entry.split(path.sep).join('/'))
    .toSorted()
    .map((file) => ({ file, key: file }));

/*
 * One real number per spec, preferring what was actually measured over the hand-written table.
 * `cypress.config.ts`'s `after:spec` hook appends to `spec-durations.ts`'s report every run, so
 * these numbers improve on their own; a spec with no recording yet falls back to `SECONDS`' entry
 * for its basename (the hand-written table, a reasonable first guess), and a spec in neither —
 * new file, no runs recorded — is left out entirely so `weighSpecs` schedules it at the mean
 * instead of at a false zero.
 */
const { seconds: durations, unmeasured } = resolveSpecSeconds(specs.map(({ file }) => file));

if (unmeasured.length > 0)
    console.warn(
        `[e2e-shard] ${String(unmeasured.length)} spec(s) have no recorded seconds, weighed at the mean: ` +
            'run `npm run e2e:spec-seconds -- --mode <jwt|cookie> <file>` to refresh scripts/e2e/spec-seconds.json.'
    );

/*
 * An empty match is a broken runner, never an empty suite — this repo always has specs. Without
 * this the shards spawn no Cypress, every one of them "passes", and the gate goes green having
 * tested nothing. That is the silent direction `cypress-spec-globs.ts` warns about, so it fails
 * loudly here rather than being inferred from a suspiciously fast run.
 */
if (specs.length === 0) {
    console.error(
        `\n[e2e-shard] Found NO specs under ${REPO_ROOT}.\n\n` +
            `  Globs: ${FUNCTIONAL_SPEC_GLOBS.join(', ')}\n\n` +
            `  The suite is never legitimately empty, so this is a resolution fault, not a\n` +
            `  result: usually REPO_ROOT pointing somewhere that holds no tests/ directory.\n`
    );
    process.exit(2);
}

/** Each spec with its weight, mean-filled where no duration is known. */
const weighted = weighSpecs(specs, durations);

/** The specs split into `shardCount` groups of roughly equal predicted load. */
const shards = balanceShards(weighted, shardCount);

/** Shards that actually hold a spec. */
const functionalShards = shards.filter((shard) => shard.files.length > 0);

/*
 * The antibot run: its specs need a backend with the human-challenge provider on, so they form one
 * shard of their own, booted beside the others (see `ANTIBOT_SPEC_GLOBS`). Absent when no spec
 * carries the suffix, so a checkout without one pays nothing.
 */
const antibotSpecs = globSync(ANTIBOT_SPEC_GLOBS, { cwd: REPO_ROOT })
    .map((entry) => entry.split(path.sep).join('/'))
    .toSorted();

/**
 * `E2E_SLICE`: run ONE slice of the suite as the whole run, for a CI matrix job.
 *
 * `<index>/<total>` takes slice `index` of the same balanced split `print-live-shard.ts` prints
 * (the nightly's), and `antibot` takes the antibot run. Every job in a matrix computes the same
 * partition from the same inputs, so the slices cover the suite once between them. Unset is the
 * local run: all slices, in parallel, on this machine.
 */
const sliceRequest = parseSliceRequest(process.env.E2E_SLICE);

/**
 * The functional shard for slice `index` of `total`, with its predicted load.
 *
 * @param index - this job's slice, 1-based
 * @param total - how many slices the matrix has
 */
const sliceShard = (index: number, total: number) => {
    const files = liveShardFiles(
        specs.map(({ file }) => file),
        durations,
        index,
        total
    );
    const load = weighted
        .filter(({ file }) => files.includes(file))
        .reduce((sum, { weight }) => sum + weight, 0);
    return { files, load };
};

/** The functional shards this run owns: all of them locally, one slice (or none, for antibot) under `E2E_SLICE`. */
const ownedFunctionalShards =
    sliceRequest?.kind === 'slice'
        ? [sliceShard(sliceRequest.index, sliceRequest.total)]
        : sliceRequest?.kind === 'antibot'
          ? []
          : functionalShards;

/** Every shard to run: the functional ones, then the antibot run when it has specs. */
const active = [
    ...ownedFunctionalShards.map((shard) => ({ ...shard, antibot: false })),
    ...(antibotSpecs.length > 0 && (sliceRequest === undefined || sliceRequest.kind === 'antibot')
        ? [{ files: antibotSpecs, load: 0, antibot: true }]
        : [])
];

// An empty slice would "pass" having run nothing, the silent direction this runner guards against.
if (active.length === 0 || active.some((shard) => shard.files.length === 0)) {
    console.error(`\n[e2e-shard] E2E_SLICE=${process.env.E2E_SLICE ?? ''} selects no specs.\n`);
    process.exit(2);
}

console.log(
    `[e2e-shard] ${active.reduce((sum, shard) => sum + shard.files.length, 0)} specs across ${active.length} shard(s)` +
        (antibotSpecs.length > 0 && active.some((shard) => shard.antibot)
            ? ` (the last is the antibot run, ${antibotSpecs.length} spec(s))`
            : '') +
        (ownedFunctionalShards.length > 0
            ? `; predicted wall-clock ~${Math.round(Math.max(...ownedFunctionalShards.map((shard) => shard.load)))}s ` +
              `(sequential is ~${Math.round(weighted.reduce((sum, spec) => sum + spec.weight, 0))}s)`
            : '')
);

/**
 * How long each shard waits behind the one before it, before spawning Cypress.
 *
 * Cypress bundles the support file and each spec on first use, and concurrent processes with a
 * COLD cache race that work. Observed three times, always on the first sharded run after a support
 * file was edited, never on a warm run and never on a solo one: one shard gets a truncated bundle
 * and fails with `Unexpected end of input`, or loads a support file that never registered its
 * commands and fails with `cy.restore is not a function`. Both are load-time failures — no test
 * had run — which is how they are distinguishable from an ordinary flaky assertion.
 *
 * A stagger is the cheapest fix that addresses the cause: the first process populates the cache
 * while the others are still waiting, so the rest read a finished artefact instead of a partial
 * one. It costs the LAST shard `(n-1) × this`, and nothing at all on a warm cache — about 5% of a
 * run against a failure mode that costs a full re-run and looks like a real bug while you chase it.
 */
const SHARD_STAGGER_MS = 4000;

/** Where a failing shard's full output is kept, for CI to upload and a human to read later. */
const LOG_DIR = path.join(REPO_ROOT, 'reports', 'e2e');

/** First port of the per-shard demo backends: shard N listens on DEMO_PORT_BASE + N. */
const DEMO_PORT_BASE = shardBackendPortBase();

/** First port of the per-shard webhook sinks: shard N hosts on SINK_PORT_BASE + N. */
const SINK_PORT_BASE = shardSinkPortBase();

/**
 * What one shard's backend needs beyond the shared environment.
 *
 * The webhook sink URL is per shard because each Cypress process hosts its own listener
 * (`webhook-sink.ts`), on the port the backend is told about. The antibot shard adds the provider's
 * environment.
 *
 * @param index - the shard's index
 * @param antibot - whether this is the antibot shard
 */
const backendEnvironmentFor = (index: number, antibot: boolean): Record<string, string> => ({
    NODE_WEBHOOK_DEMO_SINK_URL: sinkUrlForPort(SINK_PORT_BASE + index),
    /**
     * The specs read the same name (`cypress.config.ts`'s `sessionMode`), so backend and journeys
     * always agree on how people stay signed in. Unset runs the backend's default, `jwt`.
     */
    ...(process.env.E2E_SESSION_MODE ? { NODE_SESSION_MODE: process.env.E2E_SESSION_MODE } : {}),
    ...(antibot ? ANTIBOT_BACKEND_ENV : {})
});

/**
 * One demo backend per shard, booted through `resolveBackendDemoCommand()` — `npm run demo`
 * against an in-memory Mongo for the Node twin, `composer demo` against MySQL for the PHP one.
 * Booted in parallel, readiness is a 200 from `GET /`, and every child is killed however the run
 * ends: an orphaned backend would hold its port and fail the NEXT run with EADDRINUSE, which reads
 * as a mystery.
 *
 * Isolation is the backend's business, and the two paired ones reach it differently: one gets it
 * free, per process, and one provisions a fixed set of databases ahead of time — `DB_DATABASE=
 * e2e_demo_shard_{n}` below picks the shard's own. A provisioned set has a ceiling, which arrives
 * as `BACKEND_DEMO_SHARD_LIMIT` and is enforced by the guard below; see
 * `resolveBackendDemoShardLimit`.
 */
const bootDemoBackends = async (count: number, antibotIndex: number): Promise<() => void> => {
    /**
     * BACKEND_DEMO_COMMAND unset: boot nothing, and treat the ports as somebody else's to serve.
     * The readiness wait below still runs, so a shard never starts against a port with nothing on
     * it — it fails there, saying why, instead of inside Cypress.
     */
    const demoCommand = resolveBackendDemoCommand();
    if (demoCommand === undefined)
        console.log(
            `[e2e-shard] BACKEND_DEMO_COMMAND is unset — booting nothing; expecting backends already on :${DEMO_PORT_BASE}–:${DEMO_PORT_BASE + count - 1}`
        );

    /**
     * A shard past the paired backend's provisioned ceiling would compute a `DB_DATABASE` that
     * backend never created, and fail deep inside its connection layer with no hint of the real
     * cause. Caught here instead, naming the knob rather than one pairing's SQL: which backend is
     * on the other end, and how it provisions, is that repo's business — this one only enforces
     * the number it was given.
     */
    const shardLimit = resolveBackendDemoShardLimit();
    if (demoCommand && shardLimit !== undefined && count > shardLimit)
        throw new Error(
            `[e2e-shard] E2E_SHARDS=${count} exceeds BACKEND_DEMO_SHARD_LIMIT=${shardLimit}, the ` +
                'number of demo databases the paired backend provisions. Provision more there and ' +
                'raise the limit, or lower E2E_SHARDS.'
        );

    /**
     * Every backend's in-memory Mongo writes under this, not under the machine's `/tmp` — see
     * `scratch-directory.ts` for the tmpfs it was filling. The PHP twin ignores it; nothing there reads
     * TMPDIR for its own state.
     */
    const scratchDirectory = demoCommand ? createDemoScratchDirectory() : undefined;
    const children = Array.from({ length: count }, (_, index) => {
        const port = DEMO_PORT_BASE + index;
        if (!demoCommand)
            return {
                child: undefined,
                port,
                log: () => '(BACKEND_DEMO_COMMAND is unset, so nothing was booted on this port)',
                // No child, so nothing can exit: never settles, and the race falls to `ready`.
                exited: new Promise<never>(() => undefined)
            };
        const [command, ...commandArguments] = demoCommand;
        /**
         * `detached` puts each backend in its own process GROUP, so the kill below can signal the
         * whole command chain (npm → tsx → node → mongod, or composer → php → artisan). Killing
         * only the wrapper orphans the grandchildren, and an orphan holding its port makes the
         * NEXT run's shard talk to a backend full of last run's state — a flake that reads as
         * anything but what it is.
         */
        const child = spawn(command, commandArguments, {
            stdio: ['ignore', 'pipe', 'pipe'],
            detached: true,
            env: {
                ...process.env,
                /**
                 * NODE_PORT: read by the Node twin's own `demo` script. SERVER_PORT: read by
                 * Laravel's `artisan serve` (honoured since the PHP twin's own toolchain started
                 * forwarding it). DB_DATABASE: read by Laravel's own config for which schema to
                 * migrate — the Node twin has no such variable, so it is simply unread there. Each
                 * backend reads what it recognises and ignores the rest.
                 */
                NODE_PORT: String(port),
                SERVER_PORT: String(port),
                DB_DATABASE: `e2e_demo_shard_${index + 1}`,
                NODE_DEMO: 'true',
                ...backendEnvironmentFor(index, index === antibotIndex),
                TMPDIR: scratchDirectory,
                /**
                 * All shards serve the SAME built bundle on `E2E_APP_PORT` (the preview server this
                 * file's own module doc names) — every shard's OAuth callback and emailed link must
                 * redirect there too, not at the Node twin's `.env` default of :8080, and its CORS
                 * answers for that origin alone.
                 */
                ...appOriginEnvironment()
            }
        });
        let output = '';
        child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()));
        child.stderr.on('data', (chunk: Buffer) => (output += chunk.toString()));
        /**
         * Rejects the moment the backend exits, so `ready` fails at once instead of polling a port
         * nothing listens on for 120 s. Only ever awaited inside `Promise.race`.
         */
        const exited = new Promise<never>((_resolve, reject) =>
            child.once('exit', (code) =>
                reject(
                    new Error(
                        `[e2e-shard] demo backend on :${port} exited with code ${String(code)} before becoming ready.\n${output}`
                    )
                )
            )
        );
        return { child, port, log: () => output, exited };
    });

    const kill = () => {
        for (const { child } of children)
            try {
                // Negative pid = the child's whole process group — see `detached` above.
                if (child?.pid !== undefined) process.kill(-child.pid, 'SIGTERM');
            } catch {
                /* already gone */
            }
        if (scratchDirectory) removeDemoScratchDirectory(scratchDirectory);
    };
    process.on('exit', kill);
    /**
     * `exit` does not fire for a signal that terminates by default, so both of the ways this
     * runner actually gets stopped need saying explicitly: a ^C at a terminal, and the SIGTERM
     * `start-server-and-test` sends when the suite above it finishes. Without the second one, a
     * CI run left its ~200 MB of Mongo behind every time. Exit codes are the 128+signal
     * convention, so a caller can still tell which signal ended the run.
     */
    for (const [signal, code] of [
        ['SIGINT', 130],
        ['SIGTERM', 143]
    ] as const)
        process.on(signal, () => {
            kill();
            process.exit(code);
        });

    const ready = async ({ port, log }: (typeof children)[number]) => {
        const startedAt = Date.now();
        for (;;) {
            try {
                const response = await fetch(`http://localhost:${port}/`);
                if (response.ok) return;
            } catch {
                /* not listening yet */
            }
            if (Date.now() - startedAt > 120_000)
                throw new Error(
                    `[e2e-shard] demo backend on :${port} never became ready.\n${log()}`
                );
            await new Promise((resolve) => setTimeout(resolve, 250));
        }
    };

    await Promise.all(children.map((backend) => Promise.race([ready(backend), backend.exited])));
    console.log(
        `[e2e-shard] ${count} demo backend(s) ready on :${DEMO_PORT_BASE}–:${DEMO_PORT_BASE + count - 1}`
    );
    return kill;
};

/**
 * The longest a shard may print nothing before it counts as hung, in minutes. A healthy Cypress
 * logs every few seconds; `E2E_SHARD_QUIET_MINUTES` exists so the watchdog can be proven fast.
 */
const QUIET_MINUTES = Number(process.env.E2E_SHARD_QUIET_MINUTES) || 10;

/**
 * One Cypress process for one shard, under the no-progress watchdog (`shard-process.ts`).
 *
 * Output is buffered rather than inherited: four interleaved Cypress reporters are unreadable, and
 * the only output anyone needs is that of a shard that failed. Successes collapse to one line.
 * The verdict is `judgeShard`'s: a hang, a signal or missing specs fail it whatever the exit code.
 */
const runShard = (files: string[], index: number) =>
    new Promise<{ index: number; reason?: string; output: string; seconds: number }>((resolve) => {
        const startedAt = Date.now();

        /**
         * Staggered, not concurrent-from-zero — see SHARD_STAGGER_MS. The clock starts before the
         * wait so a shard's reported seconds stay comparable with the weights in SECONDS.
         */
        setTimeout(() => {
            runWatched('npx', ['cypress', 'run', '--e2e', '--spec', files.join(',')], {
                cwd: REPO_ROOT,
                quietMs: QUIET_MINUTES * 60_000,
                env: {
                    ...process.env,
                    /**
                     * This shard's own backend — see `bootDemoBackends` below.
                     */
                    // eslint-disable-next-line @typescript-eslint/naming-convention -- the CYPRESS_ prefix is Cypress' env-mapping contract, and the suffix names Cypress.env('apiUrl')
                    CYPRESS_apiUrl: `http://localhost:${DEMO_PORT_BASE + index}`,
                    /**
                     * Tells `cypress.config.ts` not to reset the shared flaky report: `main`
                     * already did, once, and a shard resetting it would erase the others'.
                     */
                    E2E_SHARDED: 'true',
                    // Where this process hosts the webhook sink its backend was told about.
                    E2E_WEBHOOK_SINK_PORT: String(SINK_PORT_BASE + index)
                }
            })
                .then(({ code, signal, hung, output }) => {
                    const verdict = judgeShard({
                        code,
                        signal,
                        hung,
                        quietMinutes: QUIET_MINUTES,
                        assigned: files.length,
                        ran: countFinishedSpecs(output)
                    });
                    resolve({
                        index,
                        reason: verdict.ok ? undefined : verdict.reason,
                        output,
                        seconds: Math.round((Date.now() - startedAt) / 1000)
                    });
                })
                .catch((error: unknown) => {
                    /**
                     * `runWatched` never rejects; this is the verdict code above throwing. Fail the
                     * shard with the reason rather than leave its promise pending forever.
                     */
                    resolve({
                        index,
                        reason: `shard verdict could not be judged: ${String(error)}`,
                        output: '',
                        seconds: Math.round((Date.now() - startedAt) / 1000)
                    });
                });
        }, index * SHARD_STAGGER_MS);
    });

/** Boots the backends, runs every shard in parallel, reports each and exits 1 if any failed. */
const main = async () => {
    const startedAt = Date.now();
    resetFlakyReport();
    const antibotIndex = active.findIndex((shard) => shard.antibot);
    const killBackends = await bootDemoBackends(active.length, antibotIndex);
    const results = await Promise.all(active.map((shard, index) => runShard(shard.files, index)));
    killBackends();

    for (const { index, reason, output, seconds } of results) {
        const specCount = active[index].files.length;
        if (reason === undefined) {
            console.log(`[e2e-shard] shard ${index + 1}: ${specCount} specs OK in ${seconds}s`);
            continue;
        }
        /*
         * To a FILE as well as to stderr. A failing shard's output is the only record of why a
         * run went red, and stderr is the one place it can be lost — piped through `tail`,
         * truncated by a CI log limit, scrolled past. That has happened, and the failure it hid
         * was never diagnosed. The file is what CI uploads.
         */
        const logFile = path.join(LOG_DIR, `shard-${index + 1}.log`);
        mkdirSync(LOG_DIR, { recursive: true });
        writeFileSync(logFile, output);

        console.error(`\n[e2e-shard] shard ${index + 1} FAILED (${seconds}s): ${reason} —\n`);
        console.error(output);
        console.error(`[e2e-shard] the above is also at ${path.relative(REPO_ROOT, logFile)}\n`);
    }

    // Retry-passes: printed (and annotated in CI) whatever the verdict, never counted against it.
    printFlakyReport();

    const failed = results.filter(({ reason }) => reason !== undefined).length;
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    console.log(
        `\n[e2e-shard] ${results.length - failed}/${results.length} shards passed in ${elapsed}s`
    );
    process.exit(failed > 0 ? 1 : 0);
};

/**
 * `failScript` only sets the exit code. Exiting here runs the `exit` hook that kills the detached
 * backends, whose open pipes would otherwise keep this process alive.
 */
main().catch((error: unknown) => {
    failScript(error);
    process.exit();
});
