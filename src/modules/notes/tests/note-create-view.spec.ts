/**
 * @module
 * Mounts the real create page against a real, memory-history router: what the form refuses before
 * anything is sent, the exact payload it sends, where a success goes, and what a refusal does.
 * The store's calls are spied at the store; the HTTP layer under them has its own suite.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { h } from 'vue';
import { useDialogStore } from '@/ui/dialog.ts';
import NoteCreate from '../views/NoteCreate.vue';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useNoteStore } from '../store';
import { useSessionStore } from '@/infrastructure/session.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import type { Note } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/**
 * The real app router, scoped to the modules this suite enables, so the redirect after a create
 * is a real navigation.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * What the API answers a create with. Typed against the generated contract, so a field it adds or
 * requires fails compilation here.
 */
const CREATED: Note = {
    id: 'ex-1',
    title: 'A title',
    body: 'A body',
    status: 'draft',
    userId: 'u-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    actions: { publish: false, archive: false, unarchive: false, update: true, delete: true }
};

/**
 * Mounts the page with its store call spied BEFORE mount: the view destructures it at setup.
 *
 * @returns The wrapper and the create spy each case configures.
 */
const mountPage = () => {
    const create = vi.spyOn(useNoteStore(), 'createNote');
    const wrapper = mount(NoteCreate, {
        attachTo: document.body,
        global: {
            plugins: [router, vuetify, i18n],
            stubs: { LayoutDefault: { template: '<div><slot /></div>' } }
        }
    });
    return { wrapper, create };
};

/**
 * Types a title and the body `A body` and submits.
 *
 * @param wrapper - The mounted page.
 * @param title - What goes in the title field.
 */
const fillAndSubmit = (wrapper: ReturnType<typeof mountPage>['wrapper'], title: string) =>
    wrapper
        .get('[data-test=note-title] input')
        .setValue(title)
        .then(() => wrapper.get('[data-test=note-body] textarea').setValue('A body'))
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);

beforeEach(() => {
    setActivePinia(createPinia());
    document.body.replaceChildren();
    return loadLocale('en').then(() =>
        router.push('/en/notes/create').then(() => router.isReady())
    );
});

describe('NoteCreate', () => {
    it('marks the title and the body required on the input, and says what the star means', () => {
        const { wrapper } = mountPage();

        expect(wrapper.get('[data-test=note-title] input').attributes('required')).toBeDefined();
        expect(wrapper.get('[data-test=note-body] textarea').attributes('required')).toBeDefined();
        expect(wrapper.get('[data-test=required-note]').text()).toBe('* required');
    });

    it('refuses an empty title, and sends nothing', () => {
        const { wrapper, create } = mountPage();

        return fillAndSubmit(wrapper, '').then(() => {
            expect(create).not.toHaveBeenCalled();
            expect(wrapper.find('[data-test=note-title] .v-messages').text()).not.toBe('');
        });
    });

    it('sends exactly what was typed, then opens the new note', () => {
        const { wrapper, create } = mountPage();
        create.mockResolvedValue(CREATED);

        return fillAndSubmit(wrapper, 'A title')
            .then(() => {
                expect(create).toHaveBeenCalledWith({ title: 'A title', body: 'A body' });
                return vi.waitFor(() => {
                    if (!router.currentRoute.value.fullPath.endsWith('/ex-1'))
                        throw new Error('still on the create page');
                });
            })
            .then(() => {
                expect(router.currentRoute.value.fullPath).toBe('/en/notes/ex-1');
            });
    });

    it('puts a server refusal that names a field on that field', () => {
        const { wrapper, create } = mountPage();
        create.mockRejectedValue(
            aProblem(422, [
                { code: 'VALIDATION', field: 'body', message: 'Too long for this deployment' }
            ])
        );

        return fillAndSubmit(wrapper, 'A title').then(() => {
            expect(wrapper.find('[data-test=note-body] .v-messages').text()).toContain(
                'Too long for this deployment'
            );
            expect(router.currentRoute.value.fullPath).toBe('/en/notes/create');
        });
    });

    it('blocks the form in place when the API fails some other way', () => {
        const { wrapper, create } = mountPage();
        create.mockRejectedValue(aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }]));

        return fillAndSubmit(wrapper, 'A title').then(() => {
            expect(wrapper.find('[data-test=note-create-error]').exists()).toBe(true);
            expect(router.currentRoute.value.fullPath).toBe('/en/notes/create');
        });
    });
});

describe('NoteCreate, words typed and then erased', () => {
    it('lets the person leave without a question: there is nothing to lose', async () => {
        // Only a signed-in person is asked anything.
        signInForTest();
        useSessionStore().setViewer({ id: 'u-1', email: 'a@x.test' });
        // Inside a router view, so the page's leave guard is the real one.
        const wrapper = mount(
            { render: () => h(RouterView) },
            {
                attachTo: document.body,
                global: {
                    plugins: [router, vuetify, i18n],
                    stubs: { LayoutDefault: { template: '<div><slot /></div>' } }
                }
            }
        );
        await vi.waitFor(() =>
            expect(wrapper.find('[data-test=note-title] input').exists()).toBe(true)
        );
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(false);
        const title = wrapper.get('[data-test=note-title] input');

        await title.setValue('A title');
        // The guard is live: words still there are asked about, and the person stays.
        await router.push('/en/notes');
        expect(confirm).toHaveBeenCalledOnce();

        await title.setValue('');
        // Starting from empty strings must not call an untouched form wrong before it is sent.
        expect(wrapper.find('[data-test=note-title] .v-messages').text()).toBe('');
        await router.push('/en/notes');

        expect(confirm).toHaveBeenCalledOnce();
        expect(router.currentRoute.value.fullPath).toBe('/en/notes');
    });
});

/** Submits a filled form whose create is held until the case settles it. */
const submitHeld = async () => {
    const settle = Promise.withResolvers<Note | undefined>();
    const { wrapper, create } = mountPage();
    create.mockReturnValue(settle.promise);
    await fillAndSubmit(wrapper, 'A title');
    await vi.waitFor(() => expect(create).toHaveBeenCalled());
    return { wrapper, settle };
};

describe('NoteCreate, a slow create', () => {
    it('locks the fields while it travels: the next page would throw new words away', async () => {
        const { wrapper, settle } = await submitHeld();

        expect(wrapper.get('fieldset').attributes('disabled')).toBeDefined();

        settle.resolve(undefined);
        await flushPromises();

        expect(wrapper.get('fieldset').attributes('disabled')).toBeUndefined();
    });

    it('does not pull a person who has left back to the new note', async () => {
        const { wrapper, settle } = await submitHeld();

        wrapper.unmount();
        // The call, not the address: the next page's chunk loads later than any flush waits.
        const push = vi.spyOn(router, 'push');
        settle.resolve(CREATED);
        await flushPromises();

        expect(push).not.toHaveBeenCalled();
    });

    it('toasts a refusal that lands after the person has left, even one naming a field', async () => {
        useSessionStore().setViewer({ id: 'u-1', email: 'a@x.test' });
        const { wrapper, settle } = await submitHeld();

        wrapper.unmount();
        settle.reject(
            aProblem(422, [
                { code: 'VALIDATION_ERROR', message: 'Too long', details: { field: 'title' } }
            ])
        );
        await flushPromises();

        expect(useNotificationsStore().history.map(({ message }) => message)).toEqual([
            'The note could not be created.'
        ]);
    });
});
