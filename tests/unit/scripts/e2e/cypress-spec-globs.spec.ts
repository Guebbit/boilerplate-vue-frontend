/**
 * The five places that must agree about which Cypress specs exist.
 *
 * Three of them import `scripts/e2e/cypress-spec-globs.ts` and are true by construction. `package.json`
 * cannot import anything, so its six `--spec` arguments are checked here instead — by resolving
 * them against the real filesystem and comparing the file sets, not by comparing the strings.
 * Comparing strings would pass on two spellings that mean different things, which is the whole
 * failure being guarded: a one-level `tests/e2e` glob and its recursive form look alike and
 * schedule different suites the day a spec lands in a subdirectory.
 *
 * The direction that hurts is silent. Cypress INTERSECTS `--spec` with `specPattern`, so a spec
 * outside the pattern cannot run even when named — and a shallow glob simply schedules fewer
 * specs, with a green run to show for it.
 */

import { describe, expect, it } from 'vitest';
import { globSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

import {
    ALL_SPEC_GLOBS,
    ANTIBOT_SPEC_GLOBS,
    FUNCTIONAL_SPEC_GLOBS,
    VISUAL_SPEC_GLOBS
} from '../../../../scripts/e2e/cypress-spec-globs';

/** The repo root, four levels above this file. */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

/** The files a comma-separated `--spec` argument, or a glob list, actually resolves to. */
const resolve = (globs: string[]): string[] =>
    globSync(globs, { cwd: REPO_ROOT })
        .map((entry) => entry.split(path.sep).join('/'))
        .toSorted();

/** The npm scripts from `package.json`. */
const scripts = (): Record<string, string> => {
    // `JSON.parse` returns `any` unconditionally — cast to the one shape this file reads off it.
    const packageJson = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8')) as {
        scripts: Record<string, string>;
    };
    return packageJson.scripts;
};

/**
 * The `--spec` argument of an npm script, as the globs it names.
 *
 * `test:e2e:serial` wraps its default in `${E2E_SPEC:-...}`; the default is what is checked, since
 * the override is the caller's business.
 */
const specArgumentOf = (scriptName: string): string[] => {
    const command = scripts()[scriptName];
    const match = /--spec\s+["']?(?:\$\{E2E_SPEC:-)?([^"'}]+)/.exec(command);
    expect(match, `no --spec argument in ${scriptName}`).not.toBeNull();
    return match![1].split(',').map((glob) => glob.trim());
};

describe('every spelling of the spec set resolves to the same files', () => {
    it.each(['test:e2e:serial', 'test:e2e:live'])(
        '%s runs exactly the functional suite',
        (scriptName) => {
            expect(resolve(specArgumentOf(scriptName))).toEqual(resolve(FUNCTIONAL_SPEC_GLOBS));
        }
    );

    it.each(['test:e2e:visual', 'test:e2e:visual:update'])(
        '%s runs exactly the visual suite',
        (scriptName) => {
            expect(resolve(specArgumentOf(scriptName))).toEqual(resolve(VISUAL_SPEC_GLOBS));
        }
    );

    it('test:e2e:antibot runs exactly the antibot suite', () => {
        expect(resolve(specArgumentOf('test:e2e:antibot'))).toEqual(resolve(ANTIBOT_SPEC_GLOBS));
    });

    /**
     * The three suites partition the whole. A spec in none is a spec nothing runs; a spec in two
     * would be photographed by the gate that exists not to photograph anything, or run against a
     * backend without the provider it needs.
     */
    it('splits every spec into exactly one of the three suites', () => {
        const suites = [FUNCTIONAL_SPEC_GLOBS, VISUAL_SPEC_GLOBS, ANTIBOT_SPEC_GLOBS].map((globs) =>
            resolve(globs)
        );
        const everything = suites.flat();

        expect(new Set(everything).size).toBe(everything.length);
        expect(everything.toSorted()).toEqual(resolve(ALL_SPEC_GLOBS));
    });

    it('keeps an antibot spec out of the functional suite, and only it', () => {
        const antibot = resolve(ANTIBOT_SPEC_GLOBS);

        // The empty tier has no antibot spec (no human-challenge provider on its backend): the
        // suite may be empty here, and a tier that routes sign-up adds one.
        expect(antibot.every((file) => file.endsWith('.antibot.cy.ts'))).toBe(true);
        expect(resolve(FUNCTIONAL_SPEC_GLOBS).some((file) => file.includes('.antibot.'))).toBe(
            false
        );
    });

    /** The guard on the guard: an empty set would satisfy every assertion above. */
    it('is checking a real suite', () => {
        expect(resolve(FUNCTIONAL_SPEC_GLOBS).length).toBeGreaterThan(0);
        expect(resolve(VISUAL_SPEC_GLOBS).length).toBeGreaterThan(0);
    });
});

/**
 * A config file's code lines, comments dropped.
 *
 * `cypress.config.ts` and `eslint.config.ts` are read as text rather than imported: importing
 * either pulls its whole plugin graph into jsdom, the same reason
 * `mutate-scope.spec.ts` reads `vitest.config.ts` as text. Comments go because all
 * three files discuss these paths in prose at length — and should. What must not survive is a
 * glob in the CODE.
 */
const codeLinesOf = (file: string): string[] =>
    readFileSync(path.join(REPO_ROOT, file), 'utf8')
        .split('\n')
        .filter((line) => !/^\s*(?:\/\/|\/?\*)/.test(line));

describe('nothing spells the spec set by hand', () => {
    it.each(['cypress.config.ts', 'eslint.config.ts', 'scripts/e2e/run-shards.ts'])(
        '%s reads the constant instead of inlining a glob',
        (file) => {
            const lines = codeLinesOf(file);
            /**
             * A GLOB, not a mention: a `*` reaching a `.cy.ts`. `path.basename(file, '.cy.ts')`
             * is neither, and stripping an extension is not spelling the set.
             */
            const inlined = lines.filter((line) => /\*[^\s"']*\.cy\.ts|\{cy,spec\}/.test(line));

            expect(inlined, `${file} inlines a spec glob`).toEqual([]);
            expect(lines.join('\n')).toMatch(/SPEC_GLOBS/);
        }
    );
});
