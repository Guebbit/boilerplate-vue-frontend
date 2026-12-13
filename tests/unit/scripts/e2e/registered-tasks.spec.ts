// @vitest-environment node
/**
 * `cypress.config.ts` — the task names a run really registers.
 *
 * Loads the real config and runs its `setupNodeEvents`, so a module's `src/modules/<name>/tests/e2e/tasks.ts`
 * is proved to be found the way Cypress will find it. The journeys are the final check: this
 * runs under Vite's loader, not Cypress' own.
 */
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/** The slice of `setupNodeEvents` this spec calls. */
type SetupNodeEvents = (
    on: (event: string, handler: object) => void,
    config: unknown
) => Promise<unknown>;

/** Runs the real `setupNodeEvents` and answers the names it registered through `on('task', …)`. */
const registeredTaskNames = (): Promise<string[]> =>
    // Computed absolute path: a static import would pull `cypress.config.ts` into the vitest project (TS6307).
    import(pathToFileURL(path.resolve('cypress.config.ts')).href).then(
        (loaded: { default: { e2e: { setupNodeEvents?: unknown } } }) => {
            const { setupNodeEvents } = loaded.default.e2e;
            if (typeof setupNodeEvents !== 'function') {
                throw new TypeError('cypress.config.ts must define e2e.setupNodeEvents');
            }
            const names: string[] = [];
            const on = (event: string, handler: object): void => {
                if (event === 'task') names.push(...Object.keys(handler));
            };
            // Narrowed by the function check above; the stub config holds the keys the setup reads.
            return (setupNodeEvents as SetupNodeEvents)(on, {
                env: { liveProfile: false },
                expose: {},
                specPattern: '**/*.cy.ts'
            }).then(() => names);
        }
    );

describe('the Cypress tasks a run registers', () => {
    it('always has the shared tasks', () =>
        registeredTaskNames().then((names) => {
            expect(names).toEqual(
                expect.arrayContaining(['adminApi', 'forgetAdminTokens', 'readScenarioFile'])
            );
        }));

    it("has the payments module's task exactly when that module ships a tasks file", () =>
        registeredTaskNames().then((names) => {
            expect(names.includes('postPaymentWebhook')).toBe(
                existsSync('src/modules/payments/tests/e2e/tasks.ts')
            );
        }));
});
