/**
 * `scripts/mutation/ci/nightly.ts` — which files a nightly run re-measures.
 */
import { describe, expect, it } from 'vitest';
import { toRemeasure } from '../../../../../scripts/mutation/ci/nightly';

const mutable = ['src/a.ts', 'src/b.ts', 'src/c.ts'];

describe('toRemeasure', () => {
    it('is the changed files plus the previous report’s incomplete ones', () => {
        expect(toRemeasure({ changed: ['src/b.ts'], incomplete: ['src/a.ts'], mutable })).toEqual([
            'src/a.ts',
            'src/b.ts'
        ]);
    });

    it('drops a changed file outside the mutate scope: docs, a spec, a deleted source', () => {
        expect(
            toRemeasure({
                changed: ['docs/build/x.md', 'tests/unit/a.spec.ts', 'src/deleted.ts', 'src/c.ts'],
                incomplete: [],
                mutable
            })
        ).toEqual(['src/c.ts']);
    });

    it('lists a file once, sorted, when it is both changed and incomplete', () => {
        expect(
            toRemeasure({
                changed: ['src/c.ts', 'src/a.ts'],
                incomplete: ['src/c.ts'],
                mutable
            })
        ).toEqual(['src/a.ts', 'src/c.ts']);
    });

    it('is empty when nothing changed and nothing was left incomplete', () => {
        expect(toRemeasure({ changed: [], incomplete: [], mutable })).toEqual([]);
    });
});
