#!/usr/bin/env tsx
/**
 * Prints, as a comma-separated `--spec` value, the live specs a pull request has reason to run:
 * `tsx scripts/e2e/touched-specs.ts --base=origin/main`. Prints nothing when none applies.
 * `e2e-live.yml` feeds it to `npm run test:e2e:live` when ci.yml passes `touched-base`.
 *
 * What counts: a changed spec itself; every spec of a module whose files changed
 * (`src/modules/<m>/**`); every spec when the Cypress support code changed (`tests/support/e2e/**`).
 * The full run stays scheduled (`e2e-live.yml`'s cron); a push keeps the `@smoke` tier.
 */
import { execFileSync } from 'node:child_process';
import { globSync } from 'node:fs';
import path from 'node:path';
import { FUNCTIONAL_SPEC_GLOBS } from './cypress-spec-globs';

/**
 * The specs to run for a set of changed files.
 *
 * @param changed - repo-relative paths with posix separators
 * @param specs - every functional spec, in the same form
 * @returns the specs to run, sorted, each once
 */
export const touchedSpecs = (changed: string[], specs: string[]): string[] => {
    if (changed.some((file) => file.startsWith('tests/support/e2e/'))) return specs.toSorted();
    const modules = new Set(
        changed.flatMap((file) => /^src\/modules\/([^/]+)\//.exec(file)?.[1] ?? [])
    );
    return specs
        .filter(
            (spec) =>
                changed.includes(spec) ||
                modules.has(/^src\/modules\/([^/]+)\//.exec(spec)?.[1] ?? '')
        )
        .toSorted();
};

if (path.basename(process.argv[1] ?? '') === 'touched-specs.ts') {
    const base = process.argv
        .find((argument) => argument.startsWith('--base='))
        ?.slice('--base='.length);
    if (base === undefined) {
        console.error('usage: touched-specs.ts --base=<ref>');
        process.exit(2);
    }
    // Three dots: the changes of this branch since it left `base`, not what `base` gained since.
    const changed = execFileSync(
        'git',
        ['diff', '--name-only', '--diff-filter=ACMR', `${base}...HEAD`],
        {
            encoding: 'utf8'
        }
    )
        .split('\n')
        .filter(Boolean);
    const specs = globSync(FUNCTIONAL_SPEC_GLOBS).map((entry) => entry.split(path.sep).join('/'));
    console.log(touchedSpecs(changed, specs).join(','));
}
