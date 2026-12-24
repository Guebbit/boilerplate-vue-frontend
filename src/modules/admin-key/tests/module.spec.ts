import { describe, it, expect, vi } from 'vitest';

/** Loads a fresh manifest with the build flags stubbed BEFORE import, since they are read once there. */
const loadManifest = (environment: Record<string, string> = {}) => {
    vi.resetModules();
    vi.stubEnv('DEV', false);
    for (const [name, value] of Object.entries(environment)) vi.stubEnv(name, value);
    return import('../module').then((m) => m.default);
};

describe('admin-key manifest', () => {
    it('ships no key screen, session or storage row in a production build', () =>
        loadManifest().then((manifest) => {
            expect(manifest.routes).toEqual([]);
            expect(manifest.session).toBeUndefined();
            expect(manifest.slots).toBeUndefined();
        }));

    it('keeps them in an e2e build', () =>
        loadManifest({ VITE_E2E: 'true' }).then((manifest) => {
            expect(manifest.routes).toContainEqual(expect.objectContaining({ name: 'Login' }));
            expect(manifest.session).toBeDefined();
            expect(manifest.slots).toBeDefined();
        }));
});
