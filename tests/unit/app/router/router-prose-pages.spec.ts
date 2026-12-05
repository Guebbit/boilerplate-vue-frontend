// requires-module: account, site
/**
 * The prose pages' route names, split from `router-core.spec.ts`: terms lives with `account` and
 * privacy with `site`, so the file needs both modules where the router wiring needs only notes.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

/** Enforcement is let through: only the route records are under test. */
vi.mock('@/app/guards/authentications.ts', () => ({
    tryRestoreAuth: () => Promise.resolve(),
    enforceRouteAccess: () => undefined
}));

vi.mock('@/infrastructure/observability/store.ts', () => ({
    useObservabilityStore: () => ({ captureException: vi.fn() })
}));

/** Fresh router per test: it holds navigation state, and history is global. */
const loadRouter = () => {
    vi.resetModules();
    return import('@/app/router').then(({ default: router }) =>
        router
            .push('/')
            .then(() => router.isReady())
            .then(() => router)
    );
};

/** Pay for the router's module graph (Vuetify included) once, outside any test's budget. */
beforeAll(async () => {
    await import('@/app/router');
}, 60_000);

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    history.replaceState({}, '', '/');
});

/**
 * The prose pages — the module-owned route records, one naming formula.
 *
 * Worth pinning because the NAME is computed (`'Static' + page[0].toUpperCase() + page.slice(1)`)
 * and every navigation to these pages is by name. An off-by-one in that expression produces
 * `StaticLegal` → `Staticlegal`, which TypeScript cannot see and which fails only as a dead link.
 */
describe('static prose pages', () => {
    // Terms lives with `account` and Privacy with `site`: their routes are the modules', spliced in.
    it.each([
        ['terms', 'StaticTerms'],
        ['privacy', 'StaticPrivacy'],
        ['legal', 'StaticLegal']
    ])('serves /%s as the route named %s, from its module', (page, name) =>
        loadRouter().then((router) =>
            router.push(`/en/${page}`).then(() => {
                expect(router.currentRoute.value.name).toBe(name);
            })
        )
    );
});
