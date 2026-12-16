#!/usr/bin/env tsx
/**
 * The GitHub runs' command line. Every step in `mutation.yml` and `mutation-wave.yml` calls one
 * subcommand; the logic lives in the pure modules beside this file.
 *
 *   config                                          write reports/stryker.ci.json
 *   pull-previous --artifact=<name> --out=<dir>     the previous report, its sha and incomplete.json
 *   select --mode=nightly|sweep --previous=<dir> --out=<scope.json>
 *   wave --wave=1 --scope=<scope.json> --out=<plan.json>
 *   wave --wave=<n> --previous=<plan.json> --outcomes=<dir> --out=<plan.json>
 *   shard --plan=<plan.json> --name=<shard>         the shard's --mutate list and MUTATION_SLICE
 *   outcome --name=<shard> --exit=<code> --out=<dir>
 *   merge --reports=<dir> --plans=<dir> --previous=<dir> --scope=<scope.json> --out=<dir>
 *
 * `key=value` lines on stdout are for `>> "$GITHUB_OUTPUT"`; everything for a human goes to stderr.
 * `select` runs no Stryker and touches no GitHub, so it also lists what a run would measure.
 *
 * CI only: nothing here is used by `npm run test:mutation`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { MUTATION_REPORT_PATH, scoresFromReport } from '../baseline';
import { lineCount, mutableFiles } from '../mutate-scope';
import type { ShardReport, StrykerReport } from './merge';
import { carryOver, formatSummary, mergeReports, overlayReport, renderHtml } from './merge';
import { toRemeasure } from './nightly';
import type { ShardOutcome, WavePlan } from './waves';
import { firstWave, nextWave, outcomeOf, strykerArguments } from './waves';
import { flagValue } from '../../cli';
import { failScript } from '../../fail-script';
import { gitEnvironment } from '../../git-base';
import { pullArtifact } from '../../testing/pull-artifact';

/** Where `config` writes: under `reports/`, which is gitignored and in Stryker's `ignorePatterns`. */
const CI_CONFIG_PATH = 'reports/stryker.ci.json';

/** The slicing plugin, as `appendPlugins` wants it — relative to the repo root Stryker runs in. */
const SLICE_PLUGIN = './scripts/mutation/ci/slice-ignorer.ts';

/** How many of the lowest-scoring files the run summary lists. */
const WEAKEST_SHOWN = 15;

/**
 * A `--name=value` argument.
 *
 * @throws {Error} when it is missing — every subcommand's arguments are required
 */
const option = (name: string): string => {
    const value = flagValue(name);
    if (value === undefined) throw new Error(`missing --${name}=…`);
    return value;
};

/**
 * Reads a JSON file. Every caller casts the result: each file read here was written by this same
 * pipeline or by Stryker's JSON reporter, so its shape is ours to trust, not to re-validate.
 */
const readJson = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));

/** Writes a file, making its directory first. */
const writeOut = (file: string, content: string): void => {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
};

/** A `key=value` line for `$GITHUB_OUTPUT`. */
const output = (key: string, value: string | number): void => {
    console.log(`${key}=${value}`);
};

/**
 * `stryker.config.json` plus the slicing plugin — and nothing else, so the CI runs measure with the same
 * ruler as a local run. Written fresh each job: derived, never committed, so it cannot drift.
 */
const writeConfig = (): void => {
    const base = readJson('stryker.config.json') as {
        appendPlugins?: string[];
        ignorers?: string[];
    };
    writeOut(
        CI_CONFIG_PATH,
        JSON.stringify(
            {
                ...base,
                appendPlugins: [...(base.appendPlugins ?? []), SLICE_PLUGIN],
                ignorers: [...(base.ignorers ?? []), 'ci-slice']
            },
            undefined,
            4
        )
    );
    console.error(`[mutation-ci] wrote ${CI_CONFIG_PATH}`);
};

/** What `select` writes and the later steps read. */
interface Scope {
    /** The commit every wave tests. */
    sha: string;
    /** Every file in the mutate scope at that commit. */
    mutable: string[];
    /** The files this run measures: all of `mutable` in a sweep, the changed ones in a nightly. */
    selected: string[];
}

/** The files a run measures, with both line counts the planner needs. */
const scopeOf = ({ selected }: Scope) =>
    selected.map((file) => ({
        file,
        lines: lineCount(file),
        physicalLines: readFileSync(file, 'utf8').split('\n').length
    }));

/** The git command's output, one line per entry; `git` runs with a clean environment. */
const git = (...arguments_: string[]): string[] =>
    execFileSync('git', arguments_, { encoding: 'utf8', env: gitEnvironment() })
        .split('\n')
        .filter((line) => line !== '');

/**
 * Downloads the previous run's report, its commit and its incomplete files.
 * @throws {Error} when there is no such artifact, or an old one without the commit
 */
const pullPrevious = (): Promise<void> => {
    const out = option('out');
    return pullArtifact(
        {
            name: option('artifact'),
            files: ['mutation.json', 'index.html', 'sha', 'incomplete.json'].map((file) => ({
                inArtifact: file,
                target: path.join(out, file)
            }))
        },
        'mutation-previous'
    ).catch((error: unknown) => {
        throw new Error(
            `No usable previous report (${error instanceof Error ? error.message : String(error)}). ` +
                'Dispatch the sweep: Actions → Mutation → Run workflow, with "sweep" ticked.',
            { cause: error }
        );
    });
};

/**
 * Decides what this run measures and writes it to `--out`.
 * @throws {Error} on a nightly with no previous report, no commit in it, or a commit that is no
 *   longer in history — each says to dispatch the sweep
 */
const select = (): void => {
    const mode = option('mode');
    const mutable = mutableFiles().toSorted();
    const sha = git('rev-parse', 'HEAD')[0];
    const dispatch = 'Dispatch the sweep: Actions → Mutation → Run workflow, with "sweep" ticked.';

    let selected = mutable;
    if (mode === 'nightly') {
        const previous = option('previous');
        const shaFile = path.join(previous, 'sha');
        if (!existsSync(shaFile))
            throw new Error(`The previous report has no sha (${shaFile}). ${dispatch}`);
        const since = readFileSync(shaFile, 'utf8').trim();
        try {
            git('cat-file', '-e', `${since}^{commit}`);
        } catch (error) {
            throw new Error(
                `The previous report's commit ${since} is not in history. ${dispatch}`,
                {
                    cause: error
                }
            );
        }
        const incompleteFile = path.join(previous, 'incomplete.json');
        selected = toRemeasure({
            // Two dots: everything since that commit, not since a merge base.
            changed: git('diff', '--name-only', '--diff-filter=ACMR', since, 'HEAD'),
            // Written by `merge` below as a JSON array of paths.
            incomplete: existsSync(incompleteFile) ? (readJson(incompleteFile) as string[]) : [],
            mutable
        });
    } else if (mode !== 'sweep') throw new Error(`--mode must be nightly or sweep, not ${mode}`);

    writeOut(option('out'), JSON.stringify({ sha, mutable, selected } satisfies Scope));
    console.error(`[mutation-ci] ${mode}: ${selected.length} of ${mutable.length} files at ${sha}`);
    output('sha', sha);
    output('count', selected.length);
};

/** Every outcome file under a directory, by shard name. */
const readOutcomes = (directory: string): Map<string, ShardOutcome> =>
    new Map(
        existsSync(directory)
            ? readdirSync(directory)
                  .filter((file) => file.endsWith('.json'))
                  .map((file) => {
                      /**
                       * Outcome files are written by the shard job in this shape; `readJson`
                       * answers `unknown`.
                       */
                      const { name, status } = readJson(path.join(directory, file)) as {
                          name: string;
                          status: ShardOutcome;
                      };
                      return [name, status] as const;
                  })
            : []
    );

/** Plans one wave and prints its shard names for the matrix. */
const planWave = (): void => {
    const wave = Number(option('wave'));
    const plan =
        wave === 1
            ? // `select` wrote this file as a `Scope`.
              firstWave(scopeOf(readJson(option('scope')) as Scope))
            : // The previous wave's plan file, written by `firstWave`/`nextWave` as JSON of this
              // shape.
              nextWave(readJson(option('previous')) as WavePlan, readOutcomes(option('outcomes')));

    writeOut(option('out'), JSON.stringify(plan));
    console.error(
        `[mutation-ci] wave ${plan.wave}: ${plan.shards.length} shards, ` +
            `${plan.backlog.length} in backlog, ${plan.abandoned.length} given up on so far`
    );
    output('shards', JSON.stringify(plan.shards.map(({ name }) => name)));
    output('count', plan.shards.length);
};

/**
 * Prints one shard's Stryker arguments.
 * @throws {Error} when the named shard is not in this wave's plan
 */
const showShard = (): void => {
    const name = option('name');
    const shard = (readJson(option('plan')) as WavePlan).shards.find((each) => each.name === name);
    if (!shard) throw new Error(`no shard ${name} in this wave's plan`);

    const { mutate, slice } = strykerArguments(shard);
    console.error(`[mutation-ci] ${name}: ${mutate}${slice ? ` lines ${slice}` : ''}`);
    output('mutate', mutate);
    output('slice', slice);
};

/** Records how a shard's job ended, for the next wave's planner. */
const recordOutcome = (): void => {
    const name = option('name');
    const status = outcomeOf(Number(option('exit')), existsSync(MUTATION_REPORT_PATH));
    writeOut(path.join(option('out'), `${name}.json`), JSON.stringify({ name, status }));
    console.error(`[mutation-ci] ${name}: ${status}`);
    output('status', status);
};

/** Every finished shard's report, paired with its plan entry, in shard-name order. */
const readFinished = (reportsDirectory: string, plans: readonly WavePlan[]): ShardReport[] => {
    const shards = new Map(
        plans.flatMap(({ shards: each }) => each.map((shard) => [shard.name, shard]))
    );

    return (existsSync(reportsDirectory) ? readdirSync(reportsDirectory) : [])
        .toSorted()
        .flatMap((directory) => {
            const shard = shards.get(directory.replace(/^shard-/, ''));
            const file = path.join(reportsDirectory, directory, 'mutation.json');
            return shard && existsSync(file)
                ? // `mutation.json` is Stryker's own report; `readJson` answers `unknown`.
                  [{ shard, report: readJson(file) as StrykerReport }]
                : [];
        });
};

/**
 * Merges every finished shard, laid over the previous report, into one report, page, summary,
 * `sha` and `incomplete.json` under `--out`.
 * @throws {Error} when no wave plan exists to merge
 */
const merge = (): void => {
    const plansDirectory = option('plans');
    const plans = readdirSync(plansDirectory)
        .filter((file) => file.endsWith('.json'))
        // Plan files are written by `firstWave`/`nextWave`, one `WavePlan` each.
        .map((file) => readJson(path.join(plansDirectory, file)) as WavePlan)
        .toSorted((a, b) => a.wave - b.wave);
    const last = plans.at(-1);
    if (!last) throw new Error(`no wave plans under ${plansDirectory}`);

    const reportsDirectory = option('reports');
    const finished = readFinished(reportsDirectory, plans);
    const { report: measured, incomplete } = mergeReports(finished, last.scope);

    // Written by `select`.
    const { sha, mutable } = readJson(option('scope')) as Scope;
    const previousDirectory = option('previous');
    const previousReport = path.join(previousDirectory, 'mutation.json');
    const covered = last.scope.map(({ file }) => file).filter((file) => !incomplete.includes(file));
    const report = existsSync(previousReport)
        ? overlayReport(
              // `mutation.json` is this pipeline's own earlier merge.
              carryOver(readJson(previousReport) as StrykerReport, mutable, covered),
              measured
          )
        : measured;
    const out = option('out');

    writeOut(path.join(out, 'mutation.json'), JSON.stringify(report));
    const templates = [
        ...finished.map(({ shard }) => path.join(reportsDirectory, `shard-${shard.name}`)),
        previousDirectory
    ]
        .map((directory) => path.join(directory, 'index.html'))
        .filter((file) => existsSync(file));
    if (templates.length > 0)
        writeOut(
            path.join(out, 'index.html'),
            renderHtml(readFileSync(templates[0], 'utf8'), report)
        );
    writeOut(path.join(out, 'sha'), sha);
    writeOut(path.join(out, 'incomplete.json'), JSON.stringify(incomplete));

    const weakest = Object.entries(scoresFromReport(report))
        .toSorted(([, a], [, b]) => a - b)
        .slice(0, WEAKEST_SHOWN);
    writeOut(path.join(out, 'summary.md'), formatSummary({ report, incomplete, weakest }));

    console.error(
        `[mutation-ci] merged ${finished.length} shard reports: ` +
            `${Object.keys(report.files).length} files scored, ${incomplete.length} not measured`
    );
    output('incomplete', incomplete.length);
};

/** Subcommand name → handler. */
const commands: Partial<Record<string, () => void | Promise<void>>> = {
    config: writeConfig,
    'pull-previous': pullPrevious,
    select,
    wave: planWave,
    shard: showShard,
    outcome: recordOutcome,
    merge
};

/** The handler for the subcommand named on the command line, if there is one. */
const command = commands[process.argv[2] ?? ''];

// Exit 2 (usage error) on an unknown or missing subcommand.
if (!command) {
    console.error(`usage: cli.ts <${Object.keys(commands).join('|')}> [--options]`);
    process.exit(2);
}

// Run the chosen subcommand; a failure prints and exits 1.
Promise.resolve()
    .then(command)
    .catch((error: unknown) => {
        failScript(error);
    });
