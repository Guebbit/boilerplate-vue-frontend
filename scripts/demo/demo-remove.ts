#!/usr/bin/env tsx
/**
 * `npm run demo:remove` — deletes every module
 * a `module.yaml` puts in the `shop` group (or only the ones `--modules a,b,c` names;
 * `example` goes only when listed), and their entry in `src/modules.ts`.
 * A module's `group` and `dependsOn` live in its own folder, so deleting the folder deletes them. Everything else that reaches a domain module — `src/app/router/index.ts`,
 * `src/infrastructure/http/response-schema-map.ts` — already reads `enabledModules` generically,
 * so a module's own folder is the only place its name is written down.
 *
 * The cross-module specs under `tests/e2e/` go too: each names the modules it walks on a
 * `// requires-module:` line (`./demo-remove-tests`), the way the backend's specs do.
 *
 * RUNS AGAINST THIS CHECKOUT, not a scratch copy. A module-owned spec under `src/modules/<name>/tests/` goes with its folder
 * automatically; the SYSTEM-level specs that walk the shop on purpose
 * (`boilerplate-node-backend/docs/build/module-lifecycle.md`) are deleted by their `requires-module` header.
 * What the report still lists is a grep for an import this script did not recognise — the residue
 * a human has to judge.
 *
 * @see boilerplate-node-backend/docs/build/new-project.md
 */

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveStripModules } from '../module-manifest';
import { removeModuleFolders, stripModuleRegistry } from './demo-remove-registry';
import { pruneEslintSuppressions, pruneSpecSeconds, removeResidueSpecs } from './demo-remove-tests';

/** The repo root. `import.meta.url` rather than `__dirname`: this script runs as ESM. */
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * Every file under `tests/` or a module's own `tests/` directory that still imports a deleted
 * module's path, via `git grep` — same technique, same reasoning, as the backend's own
 * `demo-remove.ts`.
 */
const findResidueTests = (names: readonly string[]): string[] => {
    const pattern = names.map((name) => `@/modules/${name}/|modules/${name}/`).join('|');
    try {
        /**
         * `git grep`: -l file names only, -E extended regex, -I skip binary. Exit 1 = no matches.
         * https://git-scm.com/docs/git-grep
         */
        const result = execFileSync(
            'git',
            ['grep', '-l', '-I', '-E', pattern, '--', 'tests/', 'src/modules/'],
            { cwd: REPO_ROOT, encoding: 'utf8' }
        );
        return result.split('\n').filter((line) => line.length > 0);
    } catch (error: unknown) {
        const status = error instanceof Error && 'status' in error ? error.status : undefined;
        if (status === 1) return [];
        throw error;
    }
};

/**
 * The modules to delete: the `--modules a,b,c` list, else the `shop` group of the
 * `module.yaml` files.
 */
const demoNames = resolveStripModules(process.argv.slice(2));

console.info(`[demo-remove] removing ${demoNames.length} demo module(s): ${demoNames.join(', ')}`);
console.info('\n[demo-remove] module folders:');
// Delete each demo module's folder.
for (const folder of removeModuleFolders(REPO_ROOT, demoNames))
    console.info(`  ${folder}/ — deleted`);

console.info('\n[demo-remove] the module registry:');
stripModuleRegistry(REPO_ROOT, demoNames);
/**
 * The line edit can leave a trailing comma behind the last entry, which this repo's Prettier config
 * refuses. Prettier CLI: `--write` formats the file in place, with the repo's own config.
 * https://prettier.io/docs/cli
 */
execFileSync('npx', ['prettier', '--write', 'src/modules.ts'], { cwd: REPO_ROOT, stdio: 'ignore' });
console.info(`  src/modules.ts — removed ${demoNames.join(', ')}`);

console.info('\n[demo-remove] cross-module specs:');
// Remove the cross-module specs that walk a deleted module, and say why for each.
for (const note of removeResidueSpecs(REPO_ROOT, demoNames))
    console.info(`  ${note.file} — ${note.detail}`);

console.info('\n[demo-remove] spec weights:');
// The committed median seconds name specs by path; the ones just deleted would linger.
for (const spec of pruneSpecSeconds(REPO_ROOT))
    console.info(`  scripts/e2e/spec-seconds.json — dropped ${spec}`);

console.info('\n[demo-remove] frozen lint hits:');
// eslint-suppressions.json names files by path; the ones just deleted would fail its spec.
console.info(
    `  eslint-suppressions.json — pruned ${pruneEslintSuppressions(REPO_ROOT).length} row(s)`
);

console.info('\n[demo-remove] done. Next:');
console.info('  1. npm run type-check-only   — the module-owned specs are already gone');
console.info('  2. npm run lint              — catches an import eslint-plugin-boundaries refused');
console.info('  3. UPDATE_SITEMAP=1 npx vitest run tests/cross-cutting/sitemap-document.spec.ts');
console.info(
    '                               — rewrites docs/understand/sitemap.md for the routes left'
);

/** Files that still import a deleted module, found by grep. */
const residue = findResidueTests(demoNames);

// Name each leftover importer; fixing it is a human's call, not this script's.
if (residue.length > 0) {
    console.info('\n[demo-remove] still importing a deleted module, from a grep:');
    for (const file of residue) console.info(`  ${file}`);
}
