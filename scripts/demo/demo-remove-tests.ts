/**
 * @module
 * The specs that go with a removed module — `demo-remove.ts`'s test step, the FE twin of the
 * backend's `<paired-backend>/scripts/ops/demo-remove-tests.ts`.
 *
 * A spec is deleted whole when it says it needs a removed module on a `// requires-module: a, b`
 * line (or `// requires-any-module`, once no module is left), or imports one. A module-owned spec under `src/modules/<name>/tests/` already went with its
 * folder; this is for the cross-module ones (`tests/e2e/specs/`), which no folder owns.
 *
 * Whole, not edited: a walk through the shop that lost the shop has nothing left to assert.
 */

import { existsSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** One deleted file, as the report prints it. */
export interface RemovalNote {
    /** Path relative to the repo root. */
    file: string;
    /** Why it went. */
    detail: string;
}

/**
 * The header a cross-module spec carries. `none` is a valid value: the spec needs no module and
 * says so, which is what tells a header that was forgotten from one that was meant.
 */
// eslint-disable-next-line regexp/no-super-linear-backtracking -- one header line of a spec this repo authors, never untrusted input; `\s*` is the same-line-or-wrapped whitespace the header accepts
const REQUIRES_MODULE = /^\/\/ requires-module:\s*(.+)$/m;

/**
 * The header of a sweep that walks every module. With none left it has nothing to walk and its
 * non-vacuity canary fails on purpose, so it is deleted when the strip leaves no module standing,
 * and kept in every other build.
 */
const REQUIRES_ANY_MODULE = /^\/\/ requires-any-module\s*$/m;

/**
 * The module names a spec's header lists, or `undefined` when it has no header at all.
 * `none` yields an empty list.
 *
 * @param source - the spec's text
 */
export const requiredModules = (source: string): string[] | undefined => {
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
 * Whether a spec's source imports a removed module: a statement-leading `import`/`export ... from`
 * whose specifier is under `@/modules/<name>/`. Anchored to the line start so a fixture that only
 * QUOTES an import is not mistaken for one.
 *
 * @param source - the spec's text
 * @param names - the removed module names
 */
const importsRemovedModule = (source: string, names: readonly string[]): boolean =>
    new RegExp(
        String.raw`^\s*(?:import|export)\b[^"';]*?\bfrom\s+["']@/modules/(?:${names.join('|')})/`,
        'm'
    ).test(source);

/**
 * Delete every cross-module spec that needs a removed module.
 *
 * @param repoRoot - the checkout root
 * @param names - the removed module names (their folders are already gone)
 * @returns one note per deleted file
 */
export const removeResidueSpecs = (repoRoot: string, names: readonly string[]): RemovalNote[] => {
    const deleted = walkTypeScript(path.join(repoRoot, 'tests', 'e2e')).filter((file) => {
        const source = readFileSync(file, 'utf8');
        const needs = (requiredModules(source) ?? []).find((name) => names.includes(name));
        if (needs === undefined && !importsRemovedModule(source, names)) return false;

        unlinkSync(file);
        return true;
    });

    // The unit and cross-cutting specs opt in with the same header; none is deleted for lacking one.
    const modulesDirectory = path.join(repoRoot, 'src', 'modules');
    const noModuleLeft =
        !existsSync(modulesDirectory) ||
        readdirSync(modulesDirectory, { withFileTypes: true }).every(
            (entry) => !entry.isDirectory()
        );
    const e2eRoot = path.join(repoRoot, 'tests', 'e2e') + path.sep;
    const headed = walkTypeScript(path.join(repoRoot, 'tests'))
        .filter((file) => !file.startsWith(e2eRoot))
        .filter((file) => {
            const source = readFileSync(file, 'utf8');
            const needsRemoved = (requiredModules(source) ?? []).some((name) =>
                names.includes(name)
            );
            if (!needsRemoved && !(noModuleLeft && REQUIRES_ANY_MODULE.test(source))) return false;

            unlinkSync(file);
            return true;
        });

    return [...deleted, ...headed].map((file) => ({
        file: path.relative(repoRoot, file),
        detail: 'deleted — requires or imports a removed module'
    }));
};

/** The committed median seconds per spec path, one table per session mode, under the repo root. */
const SPEC_SECONDS = path.join('scripts', 'e2e', 'spec-seconds.json');

/**
 * Drop every entry of the committed spec weights whose spec no longer exists, so the file names
 * only specs the stripped tree still has (`spec-durations.spec.ts` checks exactly that).
 *
 * Pruned inside each session mode's table: the file stays keyed, and a table is never emptied
 * out of the file.
 *
 * @param repoRoot - the checkout root
 * @returns the spec paths dropped, each once, in file order
 */
export const pruneSpecSeconds = (repoRoot: string): string[] => {
    const file = path.join(repoRoot, SPEC_SECONDS);
    if (!existsSync(file)) return [];

    // Our own writer's output (`write-spec-seconds.ts`): session mode to spec path to median seconds.
    const weights = JSON.parse(readFileSync(file, 'utf8')) as Record<
        string,
        Record<string, number>
    >;
    const gone = new Set<string>();
    const kept = Object.fromEntries(
        Object.entries(weights).map(([mode, table]) => [
            mode,
            Object.fromEntries(
                Object.entries(table).filter(([spec]) => {
                    const present = existsSync(path.join(repoRoot, spec));
                    if (!present) gone.add(spec);
                    return present;
                })
            )
        ])
    );
    if (gone.size === 0) return [];

    writeFileSync(file, `${JSON.stringify(kept, null, 4)}\n`);
    return [...gone];
};

/** ESLint's frozen-hit file, under the repo root. */
const ESLINT_SUPPRESSIONS = 'eslint-suppressions.json';

/**
 * Drop every row of `eslint-suppressions.json` whose file no longer exists, so the file names only
 * files the stripped tree still has (`eslint-suppressions.spec.ts` checks exactly that).
 *
 * Written the way ESLint writes it (two-space JSON, no trailing newline), so a later
 * `eslint --prune-suppressions` finds nothing to reformat.
 *
 * @param repoRoot - the checkout root
 * @returns the file paths dropped, in file order
 */
export const pruneEslintSuppressions = (repoRoot: string): string[] => {
    const file = path.join(repoRoot, ESLINT_SUPPRESSIONS);
    if (!existsSync(file)) return [];

    // ESLint's own writer output: file path to rule id to `{ count }`.
    const frozen = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
    const gone = Object.keys(frozen).filter((entry) => !existsSync(path.join(repoRoot, entry)));
    if (gone.length === 0) return [];

    const kept = Object.fromEntries(
        Object.entries(frozen).filter(([entry]) => !gone.includes(entry))
    );
    writeFileSync(file, JSON.stringify(kept, null, 2));
    return gone;
};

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
 * Fail-closed in both directions: a spec in `journeys/` with no header would survive
 * `demo:remove` and then fail on a module that is gone; a header naming a module that does not
 * exist would never match one and leave its spec behind the same way.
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
