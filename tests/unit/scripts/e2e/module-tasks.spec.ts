// @vitest-environment node
/**
 * `scripts/e2e/module-tasks.ts` — the Cypress tasks each module adds from its own folder.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withModuleTasks } from '../../../../scripts/e2e/module-tasks';

let root: string;

/** Writes `<root>/<module>/tests/e2e/tasks.ts` with the given source. */
const writeTasks = (module: string, source: string): string => {
    const directory = path.join(root, module, 'tests/e2e');
    mkdirSync(directory, { recursive: true });
    const file = path.join(directory, 'tasks.ts');
    writeFileSync(file, source);
    return file;
};

beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'module-tasks-'));
});

afterEach(() => {
    rmSync(root, { recursive: true, force: true });
});

describe('withModuleTasks', () => {
    it("merges a module's tasks onto the shared ones", () => {
        const shared = { sharedTask: () => 1 };
        writeTasks('alpha', 'export const e2eTasks = { alphaTask: () => 2 };');

        return withModuleTasks(shared, root).then((tasks) => {
            expect(Object.keys(tasks).toSorted()).toEqual(['alphaTask', 'sharedTask']);
            expect(tasks.sharedTask).toBe(shared.sharedTask);
        });
    });

    it('answers the shared set unchanged when no module has a tasks file', () => {
        mkdirSync(path.join(root, 'empty-module'));
        const shared = { sharedTask: () => 1 };

        return withModuleTasks(shared, root).then((tasks) => {
            expect(tasks).toEqual(shared);
        });
    });

    it('refuses a name two modules declare, naming both files', () => {
        const first = writeTasks('alpha', 'export const e2eTasks = { twice: () => 1 };');
        const second = writeTasks('beta', 'export const e2eTasks = { twice: () => 2 };');

        return expect(withModuleTasks({}, root)).rejects.toThrow(
            `Cypress task "twice" is declared twice: ${first}, ${second}`
        );
    });

    it('refuses a module redeclaring a shared name', () => {
        const file = writeTasks('alpha', 'export const e2eTasks = { sharedTask: () => 2 };');

        return expect(withModuleTasks({ sharedTask: () => 1 }, root)).rejects.toThrow(
            `Cypress task "sharedTask" is declared twice: the shared tasks, ${file}`
        );
    });

    it('refuses a tasks file without e2eTasks, naming the file', () => {
        const file = writeTasks('alpha', 'export const other = 1;');

        return expect(withModuleTasks({}, root)).rejects.toThrow(
            `${file} must export e2eTasks, an object of task functions`
        );
    });
});
