/**
 * `scripts/mutation/mutate-scope.ts` — whether a path is inside Stryker's own `mutate` scope, and
 * the diff/scope intersection `run-diff.ts`'s CLI wrapper hands its files to `--mutate`. Pure
 * input/output, like `waves.spec.ts` next door: the CLI stays a thin, untested wrapper.
 */
import { describe, expect, it } from 'vitest';
import { changedMutable, isMutable } from '../../../../scripts/mutation/mutate-scope';

/** A stand-in for `stryker.config.json`'s own `mutate`, small enough to reason about by hand. */
const PATTERNS = [
    'src/infrastructure/**/*.ts',
    'src/ui/dialog.ts',
    'src/kernel/**/*.ts',
    'src/modules/*/**/*.ts',
    '!src/modules/*/index.ts',
    '!src/modules/*/tests/**'
];

describe('isMutable', () => {
    it('accepts a module file the include globs cover', () => {
        expect(isMutable('src/modules/x/service.ts', PATTERNS)).toBe(true);
    });

    it('accepts infrastructure and kernel files the same way', () => {
        expect(isMutable('src/infrastructure/http/request.ts', PATTERNS)).toBe(true);
        expect(isMutable('src/kernel/registry.ts', PATTERNS)).toBe(true);
    });

    it('excludes a module barrel, even though the include globs would otherwise match it', () => {
        expect(isMutable('src/modules/x/index.ts', PATTERNS)).toBe(false);
    });

    it('excludes a module test file the same way', () => {
        expect(isMutable('src/modules/x/tests/a.ts', PATTERNS)).toBe(false);
    });

    it('accepts one named file of a folder, and not its neighbour', () => {
        expect(isMutable('src/ui/dialog.ts', PATTERNS)).toBe(true);
        expect(isMutable('src/ui/other.ts', PATTERNS)).toBe(false);
    });

    it('rejects a file no include glob covers at all', () => {
        expect(isMutable('src/types/rate-limit-budget.ts', PATTERNS)).toBe(false);
        expect(isMutable('src/app.ts', PATTERNS)).toBe(false);
    });
});

describe('changedMutable', () => {
    it('keeps only what a diff and the mutate scope both name', () => {
        const changed = [
            'src/modules/x/service.ts',
            /**
             * Real in the diff, but not in scope — either deleted since (so `mutableFiles()`
             * never walked it) or excluded by Stryker's own globs, the two cases that must stay apart.
             */
            'src/modules/x/index.ts',
            'docs/modules/notes.md'
        ];
        const mutable = ['src/modules/x/service.ts', 'src/modules/products/service.ts'];

        expect(changedMutable(changed, mutable)).toEqual(['src/modules/x/service.ts']);
    });

    it('returns nothing when the diff and the scope share no file', () => {
        expect(changedMutable(['README.md'], ['src/modules/x/service.ts'])).toEqual([]);
    });
});
