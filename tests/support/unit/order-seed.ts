/**
 * @module
 * The shuffle seed of the unit suite: the commit's, so one commit is one order and a red run can be
 * replayed (`npx vitest run --sequence.seed=<seed>`) by anyone on that commit. A new commit is a new
 * order, so a test that leans on its neighbour fails on the commit that makes it lean.
 *
 * The backend derives its seed the same way, in its own `order-seed.ts`.
 * @see docs/build/unit-testing.md#random-order
 */
import { execFileSync } from 'node:child_process';

/**
 * The seed a commit shuffles by: its first 28 bits, a non-negative integer well inside any 32-bit signed seed.
 *
 * @param sha - the commit's hex sha
 * @returns an integer vitest accepts as `sequence.seed`
 */
export const seedOf = (sha: string): number => Number.parseInt(sha.slice(0, 7), 16);

/** The seed of the commit under test: `GITHUB_SHA` in CI (the PR's merge commit there), `HEAD` locally. */
export const commitSeed = (): number =>
    seedOf(
        process.env.GITHUB_SHA ??
            execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
    );

/** Vitest global setup: print the seed before the first test can fail. */
export const setup = (): void => {
    // eslint-disable-next-line no-console -- the seed must reach the terminal before the first test can fail
    console.info(`order seed: ${String(commitSeed())}`);
};
