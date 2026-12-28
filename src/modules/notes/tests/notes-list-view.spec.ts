/**
 * @module
 * The notes list sorts on the server: a click on a sortable header writes `filters.sort` and
 * searches again, and the columns the contract's `NoteSort` does not name stay inert.
 *
 * `listNotes` is the one mocked client call, so the real store, search and page run together and
 * the request that goes out is what is asserted.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { listNotes } from '@api';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import NotesList from '../views/NotesList.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { aNote } from '../../../../tests/support/unit/fixtures-notes.ts';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import * as schemas from '@api/schemas';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listNotes: vi.fn()
}));

/**
 * The real app router, scoped to the modules this suite enables.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Mounts the page and lets its first search land.
 */
const mountList = async () => {
    const wrapper = mount(NotesList, { global: { plugins: [router, vuetify, i18n] } });
    await flushPromises();
    return wrapper;
};

beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    setActivePinia(createPinia());
    queryClient.clear();
    vi.clearAllMocks();
    vi.mocked(listNotes).mockResolvedValue(
        asStub<Awaited<ReturnType<typeof listNotes>>>(
            contractResponse(schemas.ListNotesResponse, {
                items: [],
                meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 1 }
            })
        )
    );
    return loadLocale('en').then(() => router.push('/en/notes').then(() => router.isReady()));
});

describe('NotesList — sorting on the server', () => {
    it('sends a header click as the sort, and leaves the unsortable columns inert', async () => {
        const wrapper = await mountList();
        const head = (title: string) =>
            wrapper.findAll('th').find((cell) => cell.text().includes(title));

        await head('Title')?.trigger('click');
        await flushPromises();

        expect(listNotes).toHaveBeenLastCalledWith(
            expect.objectContaining({ sort: ['title'], page: 1 })
        );
        expect(head('Title')?.classes()).toContain('v-data-table__th--sortable');
        expect(head('Publication')?.classes()).not.toContain('v-data-table__th--sortable');
    });

    it('sends no sort until one is chosen', async () => {
        await mountList();

        expect(vi.mocked(listNotes).mock.calls.at(0)?.[0]?.sort).toBeUndefined();
    });
});

describe('NotesList — a failed load', () => {
    it('tells the table the load failed, not "no data", when the search fails', async () => {
        vi.mocked(listNotes).mockRejectedValue(new Error('network down'));

        const wrapper = await mountList();

        expect(wrapper.get('table').text()).toContain("Couldn't load this list. Try again.");
        expect(wrapper.get('table').text()).not.toContain('No data available');
    });
});

/** Answers the next search with one note. */
const oneNote = () => {
    vi.mocked(listNotes).mockResolvedValueOnce(
        asStub<Awaited<ReturnType<typeof listNotes>>>(
            contractResponse(schemas.ListNotesResponse, {
                items: [aNote({ title: 'Training a puppy' })],
                meta: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 }
            })
        )
    );
};

/** Types a new word and searches for it. */
const searchForZebra = async (wrapper: Awaited<ReturnType<typeof mountList>>) => {
    await wrapper.get('[data-test=filter-text] input').setValue('zebra');
    await wrapper.get('form').trigger('submit');
    await flushPromises();
};

describe('NotesList, the rows of another search', () => {
    it('are not shown under a new word whose search failed', async () => {
        oneNote();
        const wrapper = await mountList();
        vi.mocked(listNotes).mockRejectedValue(new Error('network down'));

        await searchForZebra(wrapper);

        expect(wrapper.get('table').text()).not.toContain('Training a puppy');
        expect(wrapper.get('table').text()).toContain("Couldn't load this list. Try again.");
    });

    it('stay while the new search is still travelling', async () => {
        oneNote();
        const wrapper = await mountList();
        vi.mocked(listNotes).mockReturnValue(new Promise(() => undefined));

        await searchForZebra(wrapper);

        expect(wrapper.get('table').text()).toContain('Training a puppy');
    });

    it('stay when only a refresh of the same search failed', async () => {
        oneNote();
        const wrapper = await mountList();
        vi.mocked(listNotes).mockRejectedValue(new Error('network down'));

        await queryClient.invalidateQueries();
        await flushPromises();

        expect(wrapper.get('table').text()).toContain('Training a puppy');
    });
});

describe('NotesList, for a screen reader', () => {
    it('says how many notes a search found', async () => {
        const wrapper = await mountList();

        expect(wrapper.get('[role=status]').text()).toBe('No results');
    });
});

describe('NotesList, a first load that failed', () => {
    it('does not announce "No results": nobody knows how many there are', async () => {
        vi.mocked(listNotes).mockRejectedValue(new Error('Server error'));

        const wrapper = await mountList();

        expect(wrapper.text()).not.toContain('No results');
    });
});

describe('NotesList, asking the server every time', () => {
    it('asks again for a Search that changed nothing', async () => {
        const wrapper = await mountList();
        await searchForZebra(wrapper);
        const before = vi.mocked(listNotes).mock.calls.length;

        await wrapper.get('form').trigger('submit');
        await flushPromises();

        expect(listNotes).toHaveBeenCalledTimes(before + 1);
    });

    it('asks again for a page already seen', async () => {
        vi.mocked(listNotes).mockResolvedValue(
            asStub<Awaited<ReturnType<typeof listNotes>>>(
                contractResponse(schemas.ListNotesResponse, {
                    items: [],
                    meta: { page: 1, pageSize: 10, totalItems: 20, totalPages: 2 }
                })
            )
        );
        const wrapper = await mountList();
        const toPageTwo = () =>
            wrapper
                .findAll('[data-test=pagination] button')
                .find((button) => button.text() === '2')
                ?.trigger('click')
                .then(() => flushPromises());
        await toPageTwo();
        await wrapper.get('form').trigger('submit');
        await flushPromises();
        const before = vi.mocked(listNotes).mock.calls.length;

        await toPageTwo();

        expect(listNotes).toHaveBeenCalledTimes(before + 1);
        expect(listNotes).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    });

    it('asks again when the page is opened again', async () => {
        const first = await mountList();
        first.unmount();
        const before = vi.mocked(listNotes).mock.calls.length;

        await mountList();

        expect(listNotes).toHaveBeenCalledTimes(before + 1);
    });
});

describe('NotesList, a language switch', () => {
    it('asks for the list again', async () => {
        await mountList();
        const before = vi.mocked(listNotes).mock.calls.length;

        await loadLocale('it');
        await flushPromises();

        expect(listNotes).toHaveBeenCalledTimes(before + 1);
    });

    it('does not send a word typed and not searched', async () => {
        const wrapper = await mountList();
        await wrapper.get('[data-test=filter-text] input').setValue('zebra');
        const before = vi.mocked(listNotes).mock.calls.length;

        await loadLocale('it');
        await flushPromises();

        expect(listNotes).toHaveBeenCalledTimes(before + 1);
        expect(vi.mocked(listNotes).mock.lastCall?.[0]?.text).toBeUndefined();
    });
});
