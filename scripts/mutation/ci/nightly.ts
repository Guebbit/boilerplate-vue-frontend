/**
 * @module
 * What a nightly run re-measures: the source files changed since the previous report, plus the
 * ones that report left incomplete. Like a PR diff run, it re-measures changed sources only; a
 * test-only change waits for the monthly sweep.
 *
 * Pure: `cli.ts select` runs `git` and reads the previous report's folder.
 * @see docs/build/mutation-testing.md#the-github-runs
 */
import { changedMutable } from '../mutate-scope';

/**
 * The files a nightly measures, sorted and unique.
 *
 * @param changed files changed since the previous report's commit
 * @param incomplete files the previous report could not finish, retried here
 * @param mutable every file in the mutate scope today; anything else (docs, specs, a deleted
 *   file) drops out
 */
export const toRemeasure = ({
    changed,
    incomplete,
    mutable
}: {
    changed: readonly string[];
    incomplete: readonly string[];
    mutable: readonly string[];
}): string[] => [...new Set(changedMutable([...changed, ...incomplete], [...mutable]))].toSorted();
