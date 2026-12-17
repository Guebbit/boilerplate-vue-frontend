/**
 * `scripts/mutation/run-diff.ts` — which files a pull request's mutation run measures and how it
 * is judged. Git, Stryker and the ratchet are the injected boundaries; nothing here starts one.
 */
import { describe, expect, it, vi } from 'vitest';
import { mutableFiles } from '../../../../scripts/mutation/mutate-scope';
import { runDiff, type DiffBoundaries } from '../../../../scripts/mutation/run-diff';

const mutableFile = mutableFiles()[0] ?? 'src/kernel/registry.ts';

/** Boundaries that record what they were asked, with the answers the case needs. */
const boundaries = (changed: string[], overrides: Partial<DiffBoundaries> = {}) => {
    const changedSince = vi.fn((_base: string) => changed);
    const mutate = vi.fn((_files: string[]) => Promise.resolve(true));
    const io: DiffBoundaries = { changedSince, mutate, grade: () => 0, ...overrides };
    return { io, changedSince, mutate };
};

describe('runDiff', () => {
    it('mutates the changed files that are in the scope, and only those', async () => {
        const { io, mutate } = boundaries([mutableFile, 'README.md', 'tests/unit/some.spec.ts']);

        await runDiff('origin/main', io);

        expect(mutate).toHaveBeenCalledWith([mutableFile]);
    });

    it('passes the base ref to git', async () => {
        const { io, changedSince } = boundaries([mutableFile]);

        await runDiff('origin/core', io);

        expect(changedSince).toHaveBeenCalledWith('origin/core');
    });

    it('starts no Stryker and passes when nothing in the scope changed', async () => {
        const { io, mutate } = boundaries(['README.md']);

        await expect(runDiff('origin/main', io)).resolves.toBe(0);
        expect(mutate).not.toHaveBeenCalled();
    });

    it("answers with the ratchet's verdict", async () => {
        const { io } = boundaries([mutableFile], { grade: () => 1 });

        await expect(runDiff('origin/main', io)).resolves.toBe(1);
    });

    it('fails, without grading, when Stryker wrote no report', async () => {
        const grade = vi.fn(() => 0);
        const { io } = boundaries([mutableFile], { mutate: () => Promise.resolve(false), grade });

        await expect(runDiff('origin/main', io)).resolves.toBe(1);
        expect(grade).not.toHaveBeenCalled();
    });
});
