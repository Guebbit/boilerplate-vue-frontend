/**
 * @module
 * The catalogue page picks its presentation from what the viewer may DO: staff get the table and
 * its row actions, everyone else (guests included) the storefront grid with no back-office
 * control on it. Both sort on the server — a header click or the select writes `filters.sort` and
 * searches again; the page never reorders the rows it holds.
 *
 * `searchProducts` is the one mocked client call, so the real store, real toolkit search and real
 * page run together and the request that goes out is what is asserted.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { createAnalyticsEvent, getCatalogFacets, searchProducts } from '@api';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import SortSelect from '@/ui/molecules/SortSelect.vue';
import ProductsList from '../views/ProductsList.vue';
import { useProductsStore } from '../store';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { SLOTS_KEY } from '@/kernel/slots';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { gate } from '../../../../tests/support/unit/async-answers.ts';
import { aProduct } from './product-fixtures.ts';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import * as schemas from '@api/schemas';
import type { ProductActions } from '@types';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    searchProducts: vi.fn(),
    createAnalyticsEvent: vi.fn(() => Promise.resolve()),
    getCatalogFacets: vi.fn(() => Promise.resolve({ categories: [], tags: [] }))
}));

/**
 * The real app router, scoped to the modules this test suite enables.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Answers every search with these titles, one product each.
 */
const answerWith = (...titles: string[]) =>
    vi.mocked(searchProducts).mockResolvedValue(
        asStub<Awaited<ReturnType<typeof searchProducts>>>(
            contractResponse(schemas.SearchProductsResponse, {
                items: titles.map((title, index) => aProduct({ id: `p${index}`, title })),
                meta: {
                    page: 1,
                    pageSize: 10,
                    totalItems: titles.length,
                    totalPages: 1
                }
            })
        )
    );

/**
 * Answers every search with one product carrying exactly these `actions`.
 */
const answerWithActions = (actions: Partial<ProductActions>) =>
    vi.mocked(searchProducts).mockResolvedValue(
        asStub<Awaited<ReturnType<typeof searchProducts>>>(
            contractResponse(schemas.SearchProductsResponse, {
                items: [
                    aProduct({
                        id: 'p0',
                        actions: {
                            update: false,
                            delete: false,
                            restore: false,
                            hardDelete: false,
                            ...actions
                        }
                    })
                ],
                meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 }
            })
        )
    );

/**
 * Signs the viewer in holding exactly these abilities.
 */
const signInWith = (tenant: [string, string][]) => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'u1', email: 'someone@example.com', role: 'customer' };
    session.setAbilities({ tenant, platform: [] });
};

/**
 * Mounts the page and lets its first search land.
 */
const mountList = async (slots: Record<string, unknown[]> = {}) => {
    const wrapper = mount(ProductsList, {
        global: {
            plugins: [router, vuetify, i18n],
            // An `InjectionKey` is a typed symbol; the mount options want the plain one.
            provide: { [SLOTS_KEY as symbol]: slots }
        }
    });
    await flushPromises();
    return wrapper;
};

beforeEach(() => {
    // The session persists its sign-in; without this a staff case leaks into the next one.
    localStorage.clear();
    sessionStorage.clear();
    setActivePinia(createPinia());
    vi.clearAllMocks();
    return loadLocale('en').then(() => router.push('/en/products').then(() => router.isReady()));
});

describe('ProductsList — the availability-watch slot', () => {
    /** The props the page handed the contributed watcher, one entry per render. */
    const seen: { productIds: readonly string[]; staleTime: number }[] = [];

    /** A stand-in for `inventory`'s watcher: renders nothing and notes what it was given. */
    const WatchProbe = defineComponent({
        props: {
            productIds: { type: Array, required: true },
            staleTime: { type: Number, required: true }
        },
        // Recorded on each render: the ids arrive after the first search lands.
        setup: (props) => () => {
            seen.push({
                productIds: [...(props.productIds as string[])],
                staleTime: props.staleTime
            });
            return h('span');
        }
    });

    it('hands the contributed watcher the ids on the page, allowing 30 seconds of age', async () => {
        seen.length = 0;
        answerWith('Walnut desk', 'Oak stool');

        await mountList({ 'availability-watch': [WatchProbe] });

        expect(seen.at(-1)).toEqual({ productIds: ['p0', 'p1'], staleTime: 30_000 });
    });
});

describe('ProductsList — grid for shoppers, table for staff', () => {
    it('shows a guest the storefront grid, with a card per product and no table', async () => {
        answerWith('Walnut desk', 'Oak stool');

        const wrapper = await mountList();

        expect(wrapper.findAll('[data-test=product-card]')).toHaveLength(2);
        expect(wrapper.find('table').exists()).toBe(false);
        expect(wrapper.find('[data-test=row-edit]').exists()).toBe(false);
        expect(wrapper.find('[data-test=create-product]').exists()).toBe(false);
    });

    it('shows a shopper who can only read the same grid', async () => {
        signInWith([['read', 'Product']]);
        answerWith('Walnut desk');

        const wrapper = await mountList();

        expect(wrapper.findAll('[data-test=product-card]')).toHaveLength(1);
        expect(wrapper.find('table').exists()).toBe(false);
    });

    it('shows staff the table with its row actions, and no cards', async () => {
        signInWith([
            ['update', 'Product'],
            ['delete', 'Product']
        ]);
        answerWithActions({ update: true, delete: true, hardDelete: true });

        const wrapper = await mountList();

        expect(wrapper.find('table').exists()).toBe(true);
        expect(wrapper.find('[data-test=row-edit]').exists()).toBe(true);
        expect(wrapper.find('[data-test=product-card]').exists()).toBe(false);
    });

    it('treats a role that can only edit as staff too', async () => {
        signInWith([['update', 'Product']]);
        answerWith('Walnut desk');

        const wrapper = await mountList();

        expect(wrapper.find('table').exists()).toBe(true);
    });

    it.each<[string, Partial<ProductActions>, string[]]>([
        [
            'a live row offers edit, delete and hard delete',
            { update: true, delete: true, hardDelete: true },
            ['row-edit', 'row-delete', 'row-hard-delete']
        ],
        [
            'a deleted row offers restore, not delete',
            { update: true, restore: true, hardDelete: true },
            ['row-edit', 'row-restore', 'row-hard-delete']
        ],
        // Holding the keys is not enough: the server's flag decides, and says no.
        ['a row with every flag false offers nothing', {}, []]
    ])('draws the row buttons from the server flags: %s', async (_name, actions, shown) => {
        signInWith([
            ['update', 'Product'],
            ['delete', 'Product']
        ]);
        answerWithActions(actions);

        const wrapper = await mountList();

        const present = ['row-edit', 'row-restore', 'row-delete', 'row-hard-delete'].filter(
            (name) => wrapper.find(`[data-test=${name}]`).exists()
        );
        expect(present).toEqual(
            ['row-edit', 'row-restore', 'row-delete', 'row-hard-delete'].filter((name) =>
                shown.includes(name)
            )
        );
    });

    it('says so, in place of an empty grid, when nothing matches', async () => {
        answerWith();

        const wrapper = await mountList();

        expect(wrapper.find('[data-test=products-empty]').exists()).toBe(true);
        expect(wrapper.find('[data-test=product-card]').exists()).toBe(false);
    });

    it('offers a way out of the empty state: Reset clears the filters and searches again', async () => {
        answerWith();
        const wrapper = await mountList();
        useProductsStore().filters.text = 'no such thing';
        vi.mocked(searchProducts).mockClear();

        await wrapper.get('[data-test=products-empty-reset]').trigger('click');
        await flushPromises();

        expect(useProductsStore().filters.text).toBeUndefined();
        expect(searchProducts).toHaveBeenCalledTimes(1);
    });

    it('says the load failed, not "no products match", when the first search fails', async () => {
        vi.mocked(searchProducts).mockRejectedValue(new Error('network down'));

        const wrapper = await mountList();

        expect(wrapper.find('[data-test=products-load-failed]').exists()).toBe(true);
        expect(wrapper.find('[data-test=products-empty]').exists()).toBe(false);
    });

    it('searches again when Retry is pressed, and shows the products it gets', async () => {
        vi.mocked(searchProducts).mockRejectedValueOnce(new Error('network down'));
        answerWith('Walnut desk');
        const wrapper = await mountList();
        vi.mocked(searchProducts).mockClear();

        await wrapper.get('[data-test=products-load-retry]').trigger('click');
        await flushPromises();

        expect(searchProducts).toHaveBeenCalledTimes(1);
        expect(wrapper.find('[data-test=products-load-failed]').exists()).toBe(false);
        expect(wrapper.findAll('[data-test=product-card]')).toHaveLength(1);
    });

    it('keeps the old cards when a later search fails: the toast says it, not a panel', async () => {
        answerWith('Walnut desk');
        const wrapper = await mountList();
        vi.mocked(searchProducts).mockRejectedValue(new Error('network down'));

        await useProductsStore().watchSearchProducts().search(true);
        await flushPromises();

        expect(searchProducts).toHaveBeenCalledTimes(2);
        expect(wrapper.find('[data-test=products-load-failed]').exists()).toBe(false);
        expect(wrapper.findAll('[data-test=product-card]')).toHaveLength(1);
    });

    it('tells staff the load failed in their table, not "no data"', async () => {
        signInWith([['update', 'Product']]);
        vi.mocked(searchProducts).mockRejectedValue(new Error('network down'));

        const wrapper = await mountList();

        expect(wrapper.get('table').text()).toContain('Products could not be loaded');
    });

    it('keeps the by-id filter for staff: a shopper has no use for it', async () => {
        answerWith('Walnut desk');
        const guest = await mountList();
        expect(guest.text()).not.toContain('Product ID');
        guest.unmount();

        signInWith([['update', 'Product']]);
        const staff = await mountList();
        expect(staff.text()).toContain('Product ID');
    });
});

describe('ProductsList — sorting on the server', () => {
    it('sends the shopper’s select choice as the sort, and restarts from page 1', async () => {
        answerWith('Walnut desk');
        const wrapper = await mountList();
        useProductsStore().pageCurrent = 3;

        emitOn(wrapper.findComponent(SortSelect), 'update:modelValue', '-price');
        await flushPromises();

        expect(useProductsStore().filters.sort).toBe('-price');
        expect(useProductsStore().pageCurrent).toBe(1);
        expect(searchProducts).toHaveBeenLastCalledWith(
            expect.objectContaining({ sort: ['-price'], page: 1 })
        );
    });

    it('sends staff’s header click the same way, and leaves the unsortable columns inert', async () => {
        signInWith([['update', 'Product']]);
        answerWith('Walnut desk');
        const wrapper = await mountList();
        const head = (title: string) =>
            wrapper.findAll('th').find((cell) => cell.text().includes(title));

        await head('Price')?.trigger('click');
        await flushPromises();

        expect(searchProducts).toHaveBeenLastCalledWith(
            expect.objectContaining({ sort: ['price'] })
        );
        expect(head('Price')?.classes()).toContain('v-data-table__th--sortable');
        expect(head('Active')?.classes()).not.toContain('v-data-table__th--sortable');
    });

    it('sends no sort at all until one is chosen', async () => {
        answerWith('Walnut desk');

        await mountList();

        expect(vi.mocked(searchProducts).mock.calls.at(0)?.[0]?.sort).toBeUndefined();
    });
});

/**
 * Lets every browsing event through to the mocked relay call: whether the visitor consented is
 * the consent store's own spec, not this view's.
 */
const sendBrowsingEvents = () => {
    vi.spyOn(useAnalyticsConsentStore(), 'trackBrowsing').mockImplementation((send) => {
        send().catch(() => undefined);
    });
};

describe('ProductsList — reporting a search to the analytics relay', () => {
    it('reports the term, the page and the result count when the search form is submitted', async () => {
        answerWith('Walnut desk', 'Oak desk');
        sendBrowsingEvents();
        const wrapper = await mountList();
        useProductsStore().filters.text = 'desk';

        await wrapper.get('form').trigger('submit');
        await flushPromises();

        expect(createAnalyticsEvent).toHaveBeenCalledExactlyOnceWith({
            event: 'products_searched',
            text: 'desk',
            resultCount: 2,
            page: 1
        });
    });

    it('does not report a sort change: it refines a search rather than making one', async () => {
        answerWith('Walnut desk');
        sendBrowsingEvents();
        const wrapper = await mountList();

        emitOn(wrapper.findComponent(SortSelect), 'update:modelValue', '-price');
        await flushPromises();

        expect(createAnalyticsEvent).not.toHaveBeenCalled();
    });
});

/**
 * Eight tags, most carried first, as the facets read orders them.
 */
const EIGHT_TAGS = Array.from({ length: 8 }, (_, index) => ({
    name: `tag-${String(index + 1)}`,
    count: 8 - index
}));

/**
 * The names on the tag chips on screen, in order.
 */
const shownTags = (wrapper: Awaited<ReturnType<typeof mountList>>) =>
    wrapper.findAll('[data-test=tag-chip]').map((chip) => chip.text().split(' ', 1)[0]);

describe('ProductsList — the facet chips', () => {
    it('shows the first six chips of a long group, and the rest once Show all is pressed', async () => {
        answerWith('Walnut desk');
        vi.mocked(getCatalogFacets).mockResolvedValueOnce({ categories: [], tags: EIGHT_TAGS });
        const wrapper = await mountList();
        const toggle = wrapper.get('[data-test=facet-show-all-tags]');

        expect(shownTags(wrapper)).toEqual(EIGHT_TAGS.slice(0, 6).map(({ name }) => name));
        // The journeys find a chip by this exact text, so the muted count must not split it.
        expect(wrapper.get('[data-test=tag-chip]').text()).toBe('tag-1 (8)');
        expect(toggle.text()).toContain('8');
        expect(toggle.attributes('aria-expanded')).toBe('false');

        await toggle.trigger('click');

        expect(shownTags(wrapper)).toEqual(EIGHT_TAGS.map(({ name }) => name));
        expect(toggle.attributes('aria-expanded')).toBe('true');

        await toggle.trigger('click');

        expect(shownTags(wrapper)).toHaveLength(6);
    });

    it('keeps the selected chip on screen when its group is folded again', async () => {
        answerWith('Walnut desk');
        vi.mocked(getCatalogFacets).mockResolvedValueOnce({ categories: [], tags: EIGHT_TAGS });
        const wrapper = await mountList();
        const toggle = wrapper.get('[data-test=facet-show-all-tags]');

        await toggle.trigger('click');
        await wrapper.findAll('[data-test=tag-chip]')[7].trigger('click');
        await flushPromises();
        await toggle.trigger('click');

        expect(shownTags(wrapper)).toEqual([
            ...EIGHT_TAGS.slice(0, 6).map(({ name }) => name),
            'tag-8'
        ]);
        expect(wrapper.get('[data-test=tag-chip][aria-pressed=true]').text()).toContain('tag-8');
    });

    it('offers no Show all for a group that fits', async () => {
        answerWith('Walnut desk');
        vi.mocked(getCatalogFacets).mockResolvedValueOnce({
            categories: EIGHT_TAGS.slice(0, 6),
            tags: []
        });
        const wrapper = await mountList();

        expect(wrapper.findAll('[data-test=category-chip]')).toHaveLength(6);
        expect(wrapper.find('[data-test=facet-show-all-categories]').exists()).toBe(false);
        // With no button to bring them back, a phone must not fold any of them away.
        expect(wrapper.find('[data-test=category-chip].max-sm\\:hidden').exists()).toBe(false);
    });
});

describe('ProductsList — room held for what lands late (CLS)', () => {
    it('holds the facets block as a skeleton until the facets answer, then shows the chips', async () => {
        answerWith('Walnut desk');
        const facets = gate<Awaited<ReturnType<typeof getCatalogFacets>>>();
        vi.mocked(getCatalogFacets).mockReturnValueOnce(facets.promise);

        const wrapper = await mountList();

        expect(wrapper.find('[data-test=facet-chips-skeleton]').exists()).toBe(true);
        expect(wrapper.find('[data-test=facet-chips]').exists()).toBe(false);

        facets.resolve({ categories: [{ name: 'Desks', count: 3 }], tags: [] });
        await flushPromises();

        expect(wrapper.find('[data-test=facet-chips-skeleton]').exists()).toBe(false);
        expect(wrapper.findAll('[data-test=category-chip]')).toHaveLength(1);
    });

    it('holds no room once the facets answer empty', async () => {
        answerWith('Walnut desk');

        const wrapper = await mountList();

        expect(wrapper.find('[data-test=facet-chips-skeleton]').exists()).toBe(false);
        expect(wrapper.find('[data-test=facet-chips]').exists()).toBe(false);
    });

    it('holds four card-sized skeletons while the first search is out, then the real cards', async () => {
        const search = gate<Awaited<ReturnType<typeof searchProducts>>>();
        vi.mocked(searchProducts).mockReturnValueOnce(search.promise);

        const wrapper = await mountList();

        expect(wrapper.findAll('[data-test=product-card-skeleton]')).toHaveLength(4);
        expect(wrapper.find('[data-test=product-card]').exists()).toBe(false);

        answerWith('Walnut desk');
        search.resolve(await searchProducts({}));
        await flushPromises();

        expect(wrapper.find('[data-test=product-card-skeleton]').exists()).toBe(false);
        expect(wrapper.findAll('[data-test=product-card]')).toHaveLength(1);
    });
});
