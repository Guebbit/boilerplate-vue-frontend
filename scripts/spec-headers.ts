/**
 * @module
 * The `// requires-module: a, b` header of a cross-module spec, and the check that keeps it true.
 *
 * Why the header exists: it is a one-line fact imports cannot show — which modules' data a spec
 * borrows. Removing a module by hand starts from `git grep "requires-module:.*\bnotes\b"`.
 *
 * @see docs/understand/modules-adding-and-deleting.md
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * The header a cross-module spec carries. `none` is a valid value: the spec needs no module and
 * says so, which is what tells a header that was forgotten from one that was meant.
 */
// eslint-disable-next-line regexp/no-super-linear-backtracking -- one header line of a spec this repo authors, never untrusted input; `\s*` is the same-line-or-wrapped whitespace the header accepts
const REQUIRES_MODULE = /^\/\/ requires-module:\s*(.+)$/m;

/**
 * The module names a spec's header lists, or `undefined` when it has no header at all.
 * `none` yields an empty list.
 *
 * @param source - the spec's text
 */
const requiredModules = (source: string): string[] | undefined => {
    const match = REQUIRES_MODULE.exec(source);
    if (!match) return undefined;

    return match[1]
        .split(',')
        .map((name) => name.trim())
        .filter((name) => name !== 'none');
};

/** Every `.ts` file under a directory; an absent directory has none. */
const walkTypeScript = (directory: string): string[] =>
    existsSync(directory)
        ? readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
              const full = path.join(directory, entry.name);
              if (entry.isDirectory()) return walkTypeScript(full);
              return entry.name.endsWith('.ts') ? [full] : [];
          })
        : [];

/**
 * The files `headerProblems` reads: every `.ts` under `tests/e2e/specs/`. Exported so a spec can
 * count them against an independent glob and refuse a scan that found nothing.
 *
 * @param repoRoot - the checkout root
 */
export const scannedSpecFiles = (repoRoot: string): string[] =>
    walkTypeScript(path.join(repoRoot, 'tests', 'e2e', 'specs'));

/**
 * What is wrong with the `requires-module` headers under `tests/e2e/specs/`, one sentence each.
 *
 * Fail-closed in both directions: a spec in `journeys/` with no header would hide which modules
 * it needs, and a header naming a module that does not exist would never match a grep for it.
 *
 * @param repoRoot - the checkout root
 * @param knownModules - every module name that exists (the `module.yaml` folders)
 * @returns the problems; empty when every header is sound
 */
export const headerProblems = (repoRoot: string, knownModules: readonly string[]): string[] =>
    scannedSpecFiles(repoRoot).flatMap((file) => {
        const relative = path.relative(repoRoot, file).split(path.sep).join('/');
        const required = requiredModules(readFileSync(file, 'utf8'));

        if (required === undefined)
            return relative.includes('/journeys/')
                ? [`${relative} has no "// requires-module: a, b" (or "none") line.`]
                : [];

        return required
            .filter((name) => !knownModules.includes(name))
            .map((name) => `${relative} requires "${name}", which is not a module.`);
    });
