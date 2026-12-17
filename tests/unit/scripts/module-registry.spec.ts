/**
 * `scripts/module-registry.ts` — the generated module registry: which folders it lists, in what
 * order, and what it refuses. Driven against a scratch `src/modules` tree; the real file's
 * freshness is `generate-module-registry.ts --check`, part of `npm run check:contracts`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { moduleRegistryFor, renderModuleRegistry } from '../../../scripts/module-registry';

/** The scratch `src/modules` root, fresh per case. */
let root: string;

/** Creates a module folder: with a `module.ts` unless told not to, and a `module.yaml` carrying its `dependsOn`. */
const addModule = (
    name: string,
    options: { moduleTs?: boolean; dependsOn?: string[] } = {}
): void => {
    mkdirSync(path.join(root, name), { recursive: true });
    if (options.moduleTs !== false)
        writeFileSync(path.join(root, name, 'module.ts'), 'export default {};\n');
    writeFileSync(
        path.join(root, name, 'module.yaml'),
        `tags: [tier:core]\ndependsOn: [${(options.dependsOn ?? []).join(', ')}]\n`
    );
};

beforeEach(() => {
    root = mkdtempSync(path.join(os.tmpdir(), 'module-registry-'));
});

afterEach(() => {
    rmSync(root, { recursive: true, force: true });
});

describe('renderModuleRegistry', () => {
    it('imports each module and lists it in order', () => {
        const text = renderModuleRegistry(['admin-key', 'notes']);

        expect(text).toContain("import adminKey from '@/modules/admin-key/module';");
        expect(text).toContain('[\n    adminKey,\n    notes\n]');
    });

    it('renders a build with no module as an empty list', () => {
        expect(renderModuleRegistry([])).toContain('enabledModules: AppModule[] = [];');
    });
});

describe('moduleRegistryFor', () => {
    it('lists a folder that has a module.ts', () => {
        addModule('notes');

        expect(moduleRegistryFor(root)).toContain("import notes from '@/modules/notes/module';");
    });

    it('leaves out a folder without a module.ts', () => {
        addModule('notes');
        addModule('helpers', { moduleTs: false });

        expect(moduleRegistryFor(root)).not.toContain('helpers');
    });

    it('lists the modules alphabetically, whatever their dependsOn say', () => {
        addModule('site', { dependsOn: ['api-keys'] });
        addModule('api-keys', { dependsOn: ['notes'] });
        addModule('notes');

        expect(moduleRegistryFor(root)).toContain('[\n    apiKeys,\n    notes,\n    site\n]');
    });
});
