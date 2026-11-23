/**
 * `scripts/e2e/spec-durations.ts` — the real per-file weights the shard balancer needs to
 * use instead of one shared-by-basename number. Driven against a temp path, never the real
 * `reports/` directory.
 */
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
    SESSION_MODES,
    SPEC_SECONDS_FILE,
    currentSessionMode,
    medianSpecSeconds,
    readCommittedSpecSeconds,
    readSpecDurations,
    recordSpecDuration,
    resolveSpecSeconds,
    withModeSeconds,
    type SpecSecondsFile
} from '../../../../scripts/e2e/spec-durations';
import { SECONDS } from '../../../../scripts/e2e/shard-balancer';
import { FUNCTIONAL_SPEC_GLOBS } from '../../../../scripts/e2e/cypress-spec-globs';

/** Scratch directories made by a case, removed after it. */
const scratch: string[] = [];

/** A report path inside a fresh temp directory. */
const reportFile = (): string => {
    const directory = mkdtempSync(path.join(tmpdir(), 'spec-durations-'));
    scratch.push(directory);
    return path.join(directory, 'nested', 'durations.jsonl');
};

afterEach(() => {
    vi.unstubAllEnvs();
    for (const directory of scratch.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe('readSpecDurations', () => {
    it('is empty for a report that was never written', () => {
        expect(readSpecDurations(reportFile())).toEqual({});
    });

    it('keys the result by spec path, distinguishing two files that share a basename', () => {
        const file = reportFile();

        recordSpecDuration({ spec: 'src/modules/orders/tests/e2e/a11y.cy.ts', seconds: 12 }, file);
        recordSpecDuration(
            { spec: 'src/modules/products/tests/e2e/a11y.cy.ts', seconds: 40 },
            file
        );

        expect(readSpecDurations(file)).toEqual({
            'src/modules/orders/tests/e2e/a11y.cy.ts': 12,
            'src/modules/products/tests/e2e/a11y.cy.ts': 40
        });
    });

    it('keeps the most recently recorded duration for a spec run more than once', () => {
        const file = reportFile();

        recordSpecDuration({ spec: 'a.cy.ts', seconds: 10 }, file);
        recordSpecDuration({ spec: 'a.cy.ts', seconds: 25 }, file);

        expect(readSpecDurations(file)).toEqual({ 'a.cy.ts': 25 });
    });

    it('skips a line it cannot parse instead of throwing', () => {
        const file = reportFile();
        recordSpecDuration({ spec: 'a.cy.ts', seconds: 10 }, file);
        writeFileSync(file, '{not json\n', { flag: 'a' });

        expect(readSpecDurations(file)).toEqual({ 'a.cy.ts': 10 });
    });
});

describe('medianSpecSeconds', () => {
    it('takes the median over runs, so one slow run does not move a spec', () => {
        const file = reportFile();
        for (const seconds of [10, 90, 12]) recordSpecDuration({ spec: 'a.cy.ts', seconds }, file);
        for (const seconds of [10, 20]) recordSpecDuration({ spec: 'b.cy.ts', seconds }, file);

        expect(medianSpecSeconds(file)).toEqual({ 'a.cy.ts': 12, 'b.cy.ts': 15 });
    });
});

describe('medianSpecSeconds with an `only` set', () => {
    it('leaves out a spec outside the set', () => {
        const file = reportFile();
        recordSpecDuration({ spec: 'kept.cy.ts', seconds: 10 }, file);
        recordSpecDuration({ spec: 'gone.cy.ts', seconds: 10 }, file);

        expect(medianSpecSeconds(file, new Set(['kept.cy.ts']))).toEqual({ 'kept.cy.ts': 10 });
    });
});

describe('resolveSpecSeconds', () => {
    it('treats a 0 s measurement as unmeasured, so it is weighed at the mean', () => {
        const { seconds, unmeasured } = resolveSpecSeconds(
            ['x/zero.cy.ts'],
            {},
            { 'x/zero.cy.ts': 0 }
        );

        expect(seconds).toEqual({});
        expect(unmeasured).toEqual(['x/zero.cy.ts']);
    });

    it('prefers local recordings, then committed medians, then the table by basename', () => {
        const { seconds, unmeasured } = resolveSpecSeconds(
            ['x/local.cy.ts', 'x/committed.cy.ts', 'x/uploads.cy.ts', 'x/new.cy.ts'],
            { 'x/local.cy.ts': 5 },
            { 'x/local.cy.ts': 99, 'x/committed.cy.ts': 7 }
        );

        expect(seconds).toEqual({
            'x/local.cy.ts': 5,
            'x/committed.cy.ts': 7,
            'x/uploads.cy.ts': SECONDS.uploads
        });
        expect(unmeasured).toEqual(['x/new.cy.ts']);
    });
});

describe('currentSessionMode', () => {
    it('is jwt when the job names no mode, and cookie only when it says cookie', () => {
        expect(currentSessionMode({})).toBe('jwt');
        expect(currentSessionMode({ E2E_SESSION_MODE: 'jwt' })).toBe('jwt');
        expect(currentSessionMode({ E2E_SESSION_MODE: 'cookie' })).toBe('cookie');
    });
});

/** A weights file holding a different number for the same spec in each mode. */
const keyedFile = (): string => {
    const file = reportFile();
    mkdirSync(path.dirname(file), { recursive: true });
    const weights: SpecSecondsFile = { jwt: { 'x/a.cy.ts': 90 }, cookie: { 'x/a.cy.ts': 40 } };
    writeFileSync(file, JSON.stringify(weights));
    return file;
};

describe('the weights are kept per session mode', () => {
    it('reads only the asked mode, never a pool of both', () => {
        const file = keyedFile();

        expect(readCommittedSpecSeconds('jwt', file)).toEqual({ 'x/a.cy.ts': 90 });
        expect(readCommittedSpecSeconds('cookie', file)).toEqual({ 'x/a.cy.ts': 40 });
    });

    it("reads the mode from the job's E2E_SESSION_MODE when none is given", () => {
        const file = keyedFile();

        vi.stubEnv('E2E_SESSION_MODE', 'cookie');
        expect(readCommittedSpecSeconds(undefined, file)).toEqual({ 'x/a.cy.ts': 40 });

        vi.stubEnv('E2E_SESSION_MODE', '');
        expect(readCommittedSpecSeconds(undefined, file)).toEqual({ 'x/a.cy.ts': 90 });
    });

    it('is empty for a weights file that was never written', () => {
        expect(readCommittedSpecSeconds('jwt', reportFile())).toEqual({});
    });

    it('weighs a spec by the mode it is resolved in', () => {
        const file = keyedFile();

        expect(
            resolveSpecSeconds(['x/a.cy.ts'], {}, readCommittedSpecSeconds('jwt', file)).seconds
        ).toEqual({ 'x/a.cy.ts': 90 });
        expect(
            resolveSpecSeconds(['x/a.cy.ts'], {}, readCommittedSpecSeconds('cookie', file)).seconds
        ).toEqual({ 'x/a.cy.ts': 40 });
    });

    it('replaces one mode in a refresh and leaves the other untouched', () => {
        const current: SpecSecondsFile = { jwt: { 'x/a.cy.ts': 90 }, cookie: { 'x/a.cy.ts': 40 } };

        expect(withModeSeconds(current, 'cookie', { 'x/a.cy.ts': 55, 'x/b.cy.ts': 3 })).toEqual({
            jwt: { 'x/a.cy.ts': 90 },
            cookie: { 'x/a.cy.ts': 55, 'x/b.cy.ts': 3 }
        });
    });

    it('starts the other mode empty when there was no file yet', () => {
        expect(withModeSeconds(undefined, 'jwt', { 'x/a.cy.ts': 1 })).toEqual({
            jwt: { 'x/a.cy.ts': 1 },
            cookie: {}
        });
    });
});

describe('the committed spec-seconds.json', () => {
    const root = path.resolve(import.meta.dirname, '..', '..', '..', '..');

    it.each(SESSION_MODES)(
        'names only specs that still exist in %s, so a deleted spec does not linger',
        (mode) => {
            const existing = new Set(
                globSync(FUNCTIONAL_SPEC_GLOBS, { cwd: root }).map((f) =>
                    f.split(path.sep).join('/')
                )
            );
            const committed = Object.keys(readCommittedSpecSeconds(mode));

            // The canary: an empty table would pass the filter below vacuously.
            expect(committed.length).toBeGreaterThan(0);
            expect(committed.filter((spec) => !existing.has(spec))).toEqual([]);
        }
    );

    it('has a table for exactly the session modes the live matrix runs', () => {
        const file = JSON.parse(readFileSync(SPEC_SECONDS_FILE, 'utf8')) as Record<string, unknown>;

        expect(Object.keys(file).toSorted()).toEqual([...SESSION_MODES].toSorted());
    });
});

describe('write-spec-seconds.ts, through its entry point', () => {
    const root = path.resolve(import.meta.dirname, '..', '..', '..', '..');

    it('refuses to run without --mode and leaves the committed weights as they were', () => {
        const before = readFileSync(SPEC_SECONDS_FILE, 'utf8');
        const result = spawnSync(
            path.join(root, 'node_modules/.bin/tsx'),
            [path.join(root, 'scripts/e2e/write-spec-seconds.ts')],
            { cwd: root, encoding: 'utf8' }
        );

        expect(result.status).toBe(1);
        expect(result.stderr).toContain('--mode must be one of');
        expect(readFileSync(SPEC_SECONDS_FILE, 'utf8')).toBe(before);
    });
});
