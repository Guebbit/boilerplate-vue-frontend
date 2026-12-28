/**
 * @module
 * Mounts the real edit page against a real, memory-history router: the form opens filled from the
 * cached record, a save sends only what changed, a cover goes up as its own request after the JSON
 * save, and a refusal blocks the form in place. The store's calls are spied at the store.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import NoteEdit from '../views/NoteEdit.vue';
import { useNoteStore } from '../store';
import { computed, ref } from 'vue';
import { asStub } from '../../../../tests/support/stub.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { contractRequest } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import * as schemas from '@api/schemas';
import type { Note } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/**
 * The real app router, scoped to the modules this suite enables.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** The record every case loads and edits. */
const NOTE: Note = {
    id: 'ex-1',
    title: 'A title',
    body: 'A body',
    status: 'draft',
    userId: 'u-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    actions: { publish: false, archive: false, unarchive: false, update: true, delete: true }
};

/** The watcher's handle, answering the cached record: no read goes out. */
const watched = (id: string) =>
    asStub<ReturnType<ReturnType<typeof useNoteStore>['watchNote']>>({
        data: computed(() => useNoteStore().getNote(id)),
        error: ref()
    });

/**
 * Mounts the page for `ex-1`, seeding the store's cache by hand the way an earlier load
 * would have left it, and spying every call the page makes.
 *
 * @returns The wrapper and the spies each case reads.
 */
const mountPage = (record: Note = NOTE) => {
    const store = useNoteStore();
    store.addNoteRecord({ ...record });
    vi.spyOn(store, 'watchNote').mockReturnValue(watched(NOTE.id));
    const update = vi.spyOn(store, 'updateNote').mockResolvedValue(NOTE);
    const cover = vi
        .spyOn(store, 'setCover')
        .mockResolvedValue({ ...NOTE, imageUrl: '/images/a.png' });
    // The view selects the record by id; here the cache already holds it.
    store.selectedNoteId = NOTE.id;

    const fetch = vi.spyOn(store, 'fetchNote').mockResolvedValue(record);
    const wrapper = mount(NoteEdit, {
        props: { id: NOTE.id },
        attachTo: document.body,
        global: {
            plugins: [router, vuetify, i18n],
            stubs: { LayoutDefault: { template: '<div><slot /></div>' } }
        }
    });
    return { wrapper, update, cover, fetch };
};

beforeEach(() => {
    setActivePinia(createPinia());
    document.body.replaceChildren();
    return loadLocale('en').then(() =>
        router.push(`/en/notes/${NOTE.id}/edit`).then(() => router.isReady())
    );
});

describe('NoteEdit', () => {
    it('opens filled from the cached record', () => {
        const { wrapper } = mountPage();

        return flushPromises().then(() => {
            expect(
                wrapper.get<HTMLInputElement>('[data-test=note-title] input').element.value
            ).toBe('A title');
            expect(
                wrapper.get<HTMLTextAreaElement>('[data-test=note-body] textarea').element.value
            ).toBe('A body');
        });
    });

    it('sends only what changed, as a merge', () => {
        const { wrapper, update } = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=note-title] input').setValue('Renamed'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(update).toHaveBeenCalledTimes(1);
                expect(update.mock.calls[0][0]).toBe(NOTE.id);
                expect(
                    contractRequest(schemas.UpdateNoteByIdBody, update.mock.calls[0][1])
                ).toEqual({
                    title: 'Renamed'
                });
            });
    });

    it('sends no cover request when no image was picked', () => {
        const { wrapper, cover } = mountPage();

        return flushPromises()
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(cover).not.toHaveBeenCalled();
            });
    });

    it('refuses an emptied title, and sends nothing', () => {
        const { wrapper, update } = mountPage();

        return flushPromises()
            .then(() => wrapper.get('[data-test=note-title] input').setValue(''))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(update).not.toHaveBeenCalled();
                expect(wrapper.find('[data-test=note-title] .v-messages').text()).not.toBe('');
            });
    });

    it('blocks the form in place when the API refuses the save', () => {
        const { wrapper, update } = mountPage();
        update.mockRejectedValue(aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]));

        return flushPromises()
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(wrapper.find('[data-test=note-edit-form-error]').exists()).toBe(true);
            });
    });

    it('has no status field: the status moves through its own buttons', () => {
        const { wrapper } = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=note-status]').exists()).toBe(false);
        });
    });

    it('renders the moves the server listed, and none it did not', () => {
        const { wrapper } = mountPage({
            ...NOTE,
            actions: { publish: true, archive: true, unarchive: false, update: true, delete: true }
        });

        return flushPromises().then(() => {
            expect(wrapper.findAll('[data-test^=note-move-]')).toHaveLength(2);
        });
    });

    it('says the record moved on a 412, offers to reload, and re-reads on request', () => {
        const { wrapper, update, fetch } = mountPage();
        update.mockRejectedValue(
            aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Precondition failed' }])
        );

        return flushPromises()
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(wrapper.get('[data-test=note-edit-form-error]').text()).toContain(
                    'This changed since you opened it'
                );
                return wrapper.get('[data-test=note-reload-latest]').trigger('click');
            })
            .then(flushPromises)
            .then(() => {
                expect(fetch).toHaveBeenCalledWith(NOTE.id, { forced: true });
            });
    });

    it('disables the form and says why when the row says update is not allowed', () => {
        const { wrapper } = mountPage({
            ...NOTE,
            actions: {
                publish: false,
                archive: false,
                unarchive: false,
                update: false,
                delete: false
            }
        });

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=note-read-only]').exists()).toBe(true);
            expect(wrapper.get('fieldset').attributes('disabled')).toBeDefined();
        });
    });
});
