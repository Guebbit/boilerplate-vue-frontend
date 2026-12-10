/**
 * What a visitor sees when the app fails to boot: `index.html` ships a spinner (`.app-splash`)
 * that the mount normally replaces, so a boot that dies first would leave it spinning for good.
 * `main.ts` swaps it for a message and a reload link.
 */
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

/**
 * One boot dependency made to fail: the language manifest read is the first async step of the
 * boot chain, so its rejection reaches the `.catch` at the end of `main.ts`.
 */
vi.mock('@/infrastructure/locale-overrides.ts', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/infrastructure/locale-overrides.ts')>()),
    mergeRemoteLocales: () => Promise.reject(new Error('boot dependency down'))
}));

/** Replaces `console.error` output of the failed boot, and records that it ran. */
let logged: MockInstance;

/**
 * A fresh module registry per case, and the logger taken from it: `main.ts` is imported again
 * below, and must log through the same instance the spy is on.
 */
beforeEach(() => {
    vi.resetModules();
    return import('@/infrastructure/utils/logger.ts').then(({ logger }) => {
        logged = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    });
});

afterEach(() => {
    logged.mockRestore();
    document.body.replaceChildren();
});

describe('a boot that fails before the app mounts', () => {
    it('replaces the splash with a message and a link that reloads the page', () => {
        document.body.innerHTML =
            '<div id="app"><div class="app-splash" role="status"><div></div></div></div>';

        return import('@/main.ts').then(() =>
            vi.waitFor(() => {
                expect(document.querySelector('.app-splash')).toBeNull();
                const failure = document.querySelector('.app-boot-failure');
                expect(failure?.getAttribute('role')).toBe('alert');
                expect(failure?.textContent).toBe('The app could not start. Reload the page');
                expect(failure?.querySelector('a')?.href).toBe(location.href);
            })
        );
    });

    it('leaves the page alone when the splash is already gone (the app mounted)', () => {
        document.body.innerHTML = '<div id="app"><main>the app</main></div>';

        return import('@/main.ts')
            .then(() => vi.waitFor(() => expect(logged).toHaveBeenCalled()))
            .then(() => {
                expect(document.querySelector('main')?.textContent).toBe('the app');
                expect(document.querySelector('.app-boot-failure')).toBeNull();
            });
    });
});
