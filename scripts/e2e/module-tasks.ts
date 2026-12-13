/**
 * Module tasks: the Node-side Cypress tasks a module adds, found at run time.
 *
 * A module that needs one writes `src/modules/<name>/tests/e2e/tasks.ts` and exports
 * `e2eTasks`; deleting the module takes its tasks along, and `cypress.config.ts` names none.
 * The code those tasks run lives in the module's `tests/node/`, outside `e2e/` so the unit
 * suite can pin it.
 *
 * Pure of Cypress, so the unit suite can pin it without a browser.
 *
 * @see docs/reference/tests.md
 */

import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

/**
 * A set of Cypress tasks: each one gets the single argument `cy.task` was called with.
 * Method form on purpose: a method's parameters are checked bivariantly, so tasks with typed
 * parameters fit `unknown` and Cypress' own `Task` accepts the set.
 */
export type E2eTasks = Record<string, { run(argument: unknown): unknown }['run']>;

/** Where, inside a module, the tasks file sits. */
const TASKS_FILE = 'tests/e2e/tasks.ts';

/**
 * One module's `e2eTasks`, loaded by its absolute path.
 * The path is computed, so no tsconfig follows the import and the file stays out of the unit project.
 * @throws {Error} when the file has no `e2eTasks` object
 */
const loadTasks = (file: string): Promise<E2eTasks> =>
    import(file).then((loaded: Record<string, unknown>) => {
        const { e2eTasks } = loaded;
        if (typeof e2eTasks !== 'object' || e2eTasks === null) {
            throw new Error(`${file} must export e2eTasks, an object of task functions`);
        }
        // Narrowed by the object check above; the functions inside are the module's own.
        return e2eTasks as E2eTasks;
    });

/**
 * `shared` plus every module's tasks.
 * Cypress only warns about a name registered twice and lets the last one win, so a duplicate
 * stops the run here instead.
 * @param shared the tasks that belong to no module
 * @param modulesRoot the folder holding one folder per module
 * @throws {Error} when a task name is declared twice, or a tasks file has no `e2eTasks`
 */
export const withModuleTasks = (
    shared: E2eTasks,
    modulesRoot = 'src/modules'
): Promise<E2eTasks> => {
    const files = readdirSync(modulesRoot)
        .map((name) => path.resolve(modulesRoot, name, TASKS_FILE))
        .filter((file) => existsSync(file));
    return Promise.all(
        files.map((file) => loadTasks(file).then((tasks) => ({ file, tasks })))
    ).then((loaded) => {
        const owner = new Map(Object.keys(shared).map((name) => [name, 'the shared tasks']));
        const merged: E2eTasks = { ...shared };
        for (const { file, tasks } of loaded) {
            for (const [name, task] of Object.entries(tasks)) {
                const first = owner.get(name);
                if (first !== undefined) {
                    throw new Error(`Cypress task "${name}" is declared twice: ${first}, ${file}`);
                }
                owner.set(name, file);
                merged[name] = task;
            }
        }
        return merged;
    });
};
