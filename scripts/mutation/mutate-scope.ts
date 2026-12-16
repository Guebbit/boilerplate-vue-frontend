/**
 * @module
 * The mutate scope, read off `stryker.config.json`'s own `mutate` globs — every `.ts` file they
 * cover, with the line count a shard is sized by, plus {@link isMutable} for a caller that already
 * has its own file list and only needs to know which of them Stryker would actually touch.
 *
 * Read from the config rather than mirrored by hand: a hand-copied module list drifts the moment a
 * module is added, and the module goes unmeasured while sitting in the config's own list.
 *
 * @see docs/build/mutation-testing.md#the-github-runs
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

/** Two levels up: this file is `scripts/mutation/mutate-scope.ts`. */
const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

/** `stryker.config.json`'s own shape, narrowed to the one field this module reads. */
interface StrykerConfig {
    /** The globs and paths Stryker is allowed to mutate. */
    mutate: string[];
}

/** `stryker.config.json`'s `mutate` globs, read fresh each call — this is a short-lived CLI, not a server. */
const mutatePatterns = (): string[] =>
    (JSON.parse(readFileSync(path.join(REPO_ROOT, 'stryker.config.json'), 'utf8')) as StrykerConfig)
        .mutate;

/**
 * Whether a repo-root-relative, POSIX-separated path is inside Stryker's own mutate scope.
 *
 * Gitignore-style: a file counts if it matches any plain pattern and no `!`-prefixed one — the
 * same array Stryker itself resolves its scope with (its docs call the negated entries "exclude
 * patterns, applied after the include patterns"). Matched with Node's own `path.matchesGlob`;
 * Stryker uses its own matcher, and `stryker.config.json`'s patterns read the same under both.
 *
 * @param file - repo-root-relative, POSIX-separated
 * @param patterns - defaults to `stryker.config.json`'s own `mutate`; a test supplies its own
 */
export const isMutable = (file: string, patterns: string[] = mutatePatterns()): boolean => {
    const include = patterns.filter((pattern) => !pattern.startsWith('!'));
    const exclude = patterns
        .filter((pattern) => pattern.startsWith('!'))
        .map((pattern) => pattern.slice(1));

    // path.matchesGlob(path, glob): true when the path matches the glob.
    // https://nodejs.org/api/path.html#pathmatchesglobpath-pattern
    return (
        include.some((pattern) => path.matchesGlob(file, pattern)) &&
        exclude.every((pattern) => !path.matchesGlob(file, pattern))
    );
};

/** Every mutable `.ts` file in the scope, repo-root-relative, POSIX-separated. */
export const mutableFiles = (): string[] => {
    const files: string[] = [];
    const walk = (directory: string): void => {
        for (const entry of readdirSync(directory, { withFileTypes: true })) {
            const full = path.join(directory, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.isFile() && entry.name.endsWith('.ts')) files.push(full);
        }
    };
    walk(path.join(REPO_ROOT, 'src'));

    const patterns = mutatePatterns();
    return files
        .map((file) => path.relative(REPO_ROOT, file).split(path.sep).join('/'))
        .filter((file) => isMutable(file, patterns));
};

/** Non-blank source lines — close enough to Stryker's mutable-line notion to size a shard by. */
export const lineCount = (file: string): number =>
    readFileSync(path.join(REPO_ROOT, file), 'utf8')
        .split('\n')
        .filter((line) => line.trim() !== '').length;

/**
 * The files a diff touched that are also inside the mutate scope — a plain set intersection, kept
 * pure (no git, no filesystem) so `ci/nightly.ts` and `ci/cli.ts` can stay thin around it and
 * a test can drive it with two plain arrays.
 *
 * Not `stryker.config.json`'s globs re-applied to the diff: {@link mutableFiles} already IS that scope,
 * walked off the tree Stryker itself would see, so a file this intersection keeps is one Stryker
 * measures — no second glob evaluation to drift from the first. It also disposes of a file the
 * diff names but the branch later deleted: gone from the tree means absent from `mutableFiles()`,
 * so it drops out here without a separate existence check.
 */
export const changedMutable = (changed: string[], mutable: string[]): string[] => {
    const scope = new Set(mutable);
    return changed.filter((file) => scope.has(file));
};
