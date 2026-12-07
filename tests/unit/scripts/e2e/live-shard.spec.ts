/**
 * The nightly live split: every slice together is the whole suite, once, and a bad slice is refused.
 */
import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { globSync } from 'node:fs';
import path from 'node:path';

import {
    liveShardFiles,
    liveShardSlices,
    parseSliceRequest
} from '../../../../scripts/e2e/live-shard';
import { FUNCTIONAL_SPEC_GLOBS } from '../../../../scripts/e2e/cypress-spec-globs';
import { SESSION_MODES } from '../../../../scripts/e2e/spec-durations';

/** Five spec files to slice. */
const FILES = ['a.cy.ts', 'b.cy.ts', 'c.cy.ts', 'd.cy.ts', 'e.cy.ts'];

/** Their measured durations, heaviest first. */
const DURATIONS = { 'a.cy.ts': 100, 'b.cy.ts': 60, 'c.cy.ts': 50, 'd.cy.ts': 10, 'e.cy.ts': 5 };

describe('liveShardFiles', () => {
    it('gives every spec to exactly one slice', () => {
        const slices = [1, 2, 3].map((index) => liveShardFiles(FILES, DURATIONS, index, 3));
        expect(slices.flat().toSorted()).toEqual(FILES);
    });

    it('puts the heaviest specs in different slices', () => {
        const [first, second] = [1, 2].map((index) => liveShardFiles(FILES, DURATIONS, index, 2));
        expect(first).toContain('a.cy.ts');
        expect(second).toContain('b.cy.ts');
    });

    it('is the same partition however the input is ordered', () => {
        expect(liveShardFiles(FILES.toReversed(), DURATIONS, 2, 3)).toEqual(
            liveShardFiles(FILES, DURATIONS, 2, 3)
        );
    });

    it('still splits a suite with no recorded durations', () => {
        const slices = [1, 2].map((index) => liveShardFiles(FILES, {}, index, 2));
        expect(slices.map((slice) => slice.length)).toEqual([3, 2]);
    });

    it.each([
        [0, 3],
        [4, 3],
        [1.5, 3],
        [1, 0]
    ])('refuses slice %s of %s', (index, total) => {
        expect(() => liveShardFiles(FILES, DURATIONS, index, total)).toThrow(RangeError);
    });
});

describe('liveShardSlices', () => {
    it('is the same partition liveShardFiles hands out one slice at a time', () => {
        expect(liveShardSlices(FILES, DURATIONS, 3)).toEqual(
            [1, 2, 3].map((index) => liveShardFiles(FILES, DURATIONS, index, 3))
        );
    });

    it('refuses a slice count that is not a positive integer', () => {
        expect(() => liveShardSlices(FILES, DURATIONS, 0)).toThrow(RangeError);
        expect(() => liveShardSlices(FILES, DURATIONS, 2.5)).toThrow(RangeError);
    });
});

describe('parseSliceRequest', () => {
    it.each([undefined, '', '   '])('means "no slicing" for %j', (value) => {
        expect(parseSliceRequest(value)).toBeUndefined();
    });

    it('reads the antibot run', () => {
        expect(parseSliceRequest('antibot')).toEqual({ kind: 'antibot' });
    });

    it('reads <index>/<total>', () => {
        expect(parseSliceRequest(' 3/5 ')).toEqual({ kind: 'slice', index: 3, total: 5 });
    });

    it.each(['0/5', '6/5', '1/0', '2', 'a/b', '1/2/3', '-1/5', 'Antibot'])(
        'refuses %j',
        (value) => {
            expect(() => parseSliceRequest(value)).toThrow(RangeError);
        }
    );
});

describe('print-live-shard.ts, through its entry point', () => {
    const root = path.resolve(import.meta.dirname, '..', '..', '..', '..');

    it.each(SESSION_MODES)(
        "prints the nightly's 8 slices in %s mode, covering every spec once",
        (mode) => {
            const result = spawnSync(
                path.join(root, 'node_modules/.bin/tsx'),
                [path.join(root, 'scripts/e2e/print-live-shard.ts'), 'all', '8'],
                { cwd: root, encoding: 'utf8', env: { ...process.env, E2E_SESSION_MODE: mode } }
            );
            const slices = result.stdout.trim().split('\n');
            const printed = slices.flatMap((slice) => slice.split(','));
            const existing = globSync(FUNCTIONAL_SPEC_GLOBS, { cwd: root }).map((entry) =>
                entry.split(path.sep).join('/')
            );

            expect(result.status).toBe(0);
            expect(slices).toHaveLength(8);
            expect(printed.toSorted()).toEqual(existing.toSorted());
        }
    );
});
