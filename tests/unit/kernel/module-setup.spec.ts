/**
 * `runModuleSetups` — what `main.ts` calls after mount: each listed module's boot work runs once.
 */
import { describe, expect, it, vi } from 'vitest';
import { runModuleSetups } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';

/**
 * A module with no routes whose only behaviour is its boot work.
 *
 * @param name - The module's name.
 * @param setup - Its boot work, when it has any.
 */
const moduleWith = (name: string, setup?: () => void): AppModule => ({
    name,
    routes: [],
    ...(setup ? { setup } : {})
});

describe('runModuleSetups', () => {
    it('runs the setup of every module in the list, once each', () => {
        const setupA = vi.fn();
        const setupB = vi.fn();

        runModuleSetups([moduleWith('a', setupA), moduleWith('b', setupB)]);

        expect(setupA).toHaveBeenCalledTimes(1);
        expect(setupB).toHaveBeenCalledTimes(1);
    });

    it('skips a module that has no boot work', () => {
        expect(() => runModuleSetups([moduleWith('quiet')])).not.toThrow();
    });
});
