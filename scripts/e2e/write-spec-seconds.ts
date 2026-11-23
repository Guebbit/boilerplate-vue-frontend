#!/usr/bin/env tsx
/**
 * Refreshes one session mode's table in `spec-seconds.json` from a durations report: the worker
 * behind `npm run e2e:spec-seconds`.
 *
 * Usage: `npm run e2e:spec-seconds -- --mode <jwt|cookie> [<durations.jsonl>]`, by default this
 * checkout's `reports/e2e/durations.jsonl` (or the nightly's `e2e-durations-*-<mode>` artifacts
 * concatenated into one). The mode is required and the other mode's table is left alone: the two
 * are never pooled. Commit the result. Specs that no longer exist are dropped, so a deleted file
 * leaves no entry.
 */
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { failScript } from '../fail-script';
import { FUNCTIONAL_SPEC_GLOBS } from './cypress-spec-globs';
import {
    SESSION_MODES,
    SPEC_SECONDS_FILE,
    medianSpecSeconds,
    withModeSeconds,
    type SessionMode,
    type SpecSecondsFile
} from './spec-durations';

/**
 * Node's argument parser: `--mode` and an optional report path.
 * https://nodejs.org/api/util.html#utilparseargsconfig
 */
const { values, positionals } = parseArgs({
    options: { mode: { type: 'string' } },
    allowPositionals: true
});

/** The session mode the report was measured in, checked against {@link SESSION_MODES}. */
const mode = SESSION_MODES.find((known): known is SessionMode => known === values.mode);

if (mode === undefined) {
    failScript(new Error(`--mode must be one of ${SESSION_MODES.join(', ')}.`));
    process.exit(1);
}

/** Repo root, where the spec globs are relative to. */
const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

/** Every functional spec that exists now, as posix paths. */
const existing = new Set(
    globSync(FUNCTIONAL_SPEC_GLOBS, { cwd: REPO_ROOT }).map((entry) =>
        entry.split(path.sep).join('/')
    )
);

/** Median seconds per existing spec, from the report named on the command line or the default. */
const medians = medianSpecSeconds(positionals[0], existing);

// An empty result is a missing or empty report; writing `{}` would wipe the committed weights.
if (Object.keys(medians).length === 0)
    failScript(new Error('No recorded durations for any existing spec: nothing written.'));
else {
    // Our own writer's output: one table per session mode.
    const current = existsSync(SPEC_SECONDS_FILE)
        ? (JSON.parse(readFileSync(SPEC_SECONDS_FILE, 'utf8')) as SpecSecondsFile)
        : undefined;
    writeFileSync(
        SPEC_SECONDS_FILE,
        `${JSON.stringify(withModeSeconds(current, mode, medians), null, 4)}\n`
    );
}
