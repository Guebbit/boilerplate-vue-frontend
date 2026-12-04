// requires-module: products
/**
 * @module
 * `forgetQueriesOnViewerChange` against the products store: a staff member's draft-language text
 * and admin-only rows must not outlive their sign-out in the same tab, because the cache scope is
 * the language, not the person. Kept apart from the core spec so it survives a build without
 * `products`.
 */
import { effectScope, nextTick, ref } from 'vue';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { forgetQueriesOnViewerChange } from '@/app/forget-viewer-queries.ts';
import { orvalMutator } from '@/infrastructure/http';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { useProductsStore } from '@/modules/products';
import { parseOrvalFixture } from '../../support/unit/orval-fixture-schema.ts';
import { asStub } from '../../support/stub.ts';
import { wireModulesIntoCore } from '../../support/unit/wire-modules.ts';

wireModulesIntoCore();

vi.mock('@/infrastructure/http', () => ({ orvalMutator: vi.fn() }));

/** One manifest row, as `GET /locales` reports it. */
const row = (tag: string, active: boolean) => ({
    tag,
    name: tag,
    nativeName: tag.toUpperCase(),
    direction: 'ltr',
    active,
    apps: ['frontend'],
    source: 'dynamic',
    entryCount: 0,
    revision: 1
});

/** Locale rows the manifest answers with. */
const manifest = { rows: [row('en', true)] };

/** The transport: the manifest for `/locales`, one product for anything else. */
const answer = () =>
    vi
        .mocked(orvalMutator)
        .mockImplementation((config: { url?: string; method?: string }) =>
            Promise.resolve(
                parseOrvalFixture(
                    config.method,
                    config.url,
                    config.url === '/locales'
                        ? { locales: manifest.rows, default: 'en', fallback: 'en' }
                        : { id: 'p1', title: 'T', price: '1.00', currency: 'EUR' }
                )
            )
        );

/** How many `GET`s of this path the transport has seen. */
const reads = (url: string) =>
    vi.mocked(orvalMutator).mock.calls.filter(([config]) => config.url === url).length;

/** Switches the viewer, the way a sign-in does. */
const become = (id: string) => {
    useSessionStore().viewer = asStub<SessionViewer>({ id, email: `${id}@example.com` });
};

describe('forgetQueriesOnViewerChange · products', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        vi.clearAllMocks();
        manifest.rows = [row('en', true)];
        answer();
        forgetQueriesOnViewerChange(asStub({ currentRoute: ref({ meta: {} }) }));
    });

    it('forgets the cached products', async () => {
        const store = useProductsStore();
        become('a');
        await store.fetchProduct('p1');
        expect(store.products.p1).toBeDefined();

        become('b');
        await nextTick();

        expect(store.products).toEqual({});
    });

    // A product page open across a sign-out must not be left empty: its watcher asks again.
    it('refetches what a mounted watcher shows', async () => {
        const store = useProductsStore();
        become('a');
        const scope = effectScope();
        scope.run(() => store.watchProduct(() => 'p1'));
        await flushPromises();
        const before = reads('/products/p1');
        expect(before).toBeGreaterThan(0);

        become('b');
        await flushPromises();

        expect(reads('/products/p1')).toBe(before + 1);
        expect(store.products.p1).toBeDefined();
        scope.stop();
    });

    it('refetches the language manifest, so a staff sign-in sees the drafts', async () => {
        const store = useProductsStore();
        become('a');
        await store.fetchTranslationLocales();

        become('b');
        await nextTick();
        manifest.rows = [row('en', true), row('fr', false)];
        await store.fetchTranslationLocales();

        expect(reads('/locales')).toBe(2);
        expect(store.translationLocales.map(({ tag }) => tag)).toEqual(['en', 'fr']);
    });
});
