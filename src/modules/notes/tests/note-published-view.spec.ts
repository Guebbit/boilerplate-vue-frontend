/**
 * @module
 * The public page reads through the store's public call and holds the answer locally. A 404 sends
 * the visitor to the shell's Error page, and so does a draft or an archived note, which the server
 * answers to whoever may read it signed in.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import NotePublished from '../views/NotePublished.vue';
import { useNoteStore } from '../store';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { formatDateTime } from '@/infrastructure/utils/formatters.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { Note } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/**
 * The real app router, scoped to the modules this suite enables, with a stand-in for the shell's
 * Error page so the redirect has somewhere to land.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        {
            path: '/:locale',
            component: RouterView,
            children: [
                ...collectModuleRoutes(enabledModules),
                { path: 'error/:status/:message?', name: 'Error', component: { template: '<i />' } }
            ]
        }
    ]
});

/** The published note every case reads. */
const PUBLISHED: Note = {
    id: 'ex-1',
    title: 'Training a puppy',
    body: 'Start with a treat.',
    status: 'published',
    userId: 'u-1',
    publishedAt: '2026-01-12T09:00:00.000Z',
    createdAt: '2026-01-01T00:00:00.000Z',
    actions: { publish: false, archive: false, unarchive: false, update: false, delete: false }
};

/**
 * Mounts the page for `ex-1` with the store's public call answered BEFORE mount: the view reads
 * as soon as it is set up.
 *
 * @param answer - What the public read resolves or rejects with.
 * @returns The wrapper and the spy.
 */
const mountPage = (answer: () => Promise<Note | undefined>) => {
    const fetchPublished = vi.spyOn(useNoteStore(), 'fetchPublished').mockImplementation(answer);
    const wrapper = mount(NotePublished, {
        props: { id: PUBLISHED.id },
        attachTo: document.body,
        global: {
            plugins: [router, vuetify, i18n],
            stubs: { LayoutDefault: { template: '<div><slot /></div>' } }
        }
    });
    return { wrapper, fetchPublished };
};

beforeEach(() => {
    setActivePinia(createPinia());
    document.body.replaceChildren();
    return loadLocale('en').then(() =>
        router.push(`/en/notes/published/${PUBLISHED.id}`).then(() => router.isReady())
    );
});

describe('NotePublished', () => {
    it('shows the note it was given, with when it was published and not by whom', () => {
        const { wrapper, fetchPublished } = mountPage(() => Promise.resolve(PUBLISHED));

        return flushPromises().then(() => {
            expect(fetchPublished).toHaveBeenCalledWith('ex-1');
            expect(wrapper.get('[data-test=note-published-body]').text()).toBe(
                'Start with a treat.'
            );
            expect(wrapper.text()).toContain(
                `Published on ${formatDateTime(PUBLISHED.publishedAt)}`
            );
            expect(wrapper.text()).not.toContain('Published by');
        });
    });

    it('sends the visitor to the Error page when the server answers 404', () => {
        /**
         * The API's refusal travels as the reject envelope; an `Error` carrying it satisfies the
         * lint rule about rejection reasons without changing what the page reads (`status`).
         */
        mountPage(() =>
            Promise.reject(
                Object.assign(
                    new Error('Not Found'),
                    aProblem(404, [{ code: 'NOT_FOUND', message: 'The note was not found.' }])
                )
            )
        );

        return vi
            .waitFor(() => {
                if (router.currentRoute.value.name !== 'Error')
                    throw new Error('not redirected yet');
            })
            .then(() => {
                expect(router.currentRoute.value.name).toBe('Error');
            });
    });

    it.each(['draft', 'archived'] as const)(
        'shows its author no more of a %s note than a stranger',
        async (status) => {
            const { wrapper } = mountPage(() => Promise.resolve({ ...PUBLISHED, status }));

            await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('Error'));
            expect(router.currentRoute.value.params.status).toBe('404');
            expect(wrapper.find('[data-test=note-published-body]').exists()).toBe(false);
        }
    );

    it('offers another try, not "Page not found", when the read was cancelled', async () => {
        const { wrapper } = mountPage(() => Promise.resolve(undefined));
        await flushPromises();

        expect(wrapper.find('[data-test=item-load-failed]').exists()).toBe(true);
        expect(router.currentRoute.value.name).not.toBe('Error');
    });

    it('shows nothing of the note while it loads', () => {
        const { wrapper } = mountPage(() => new Promise(() => undefined));

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=note-published-body]').exists()).toBe(false);
        });
    });

    describe('a read that lands after the page moved on', () => {
        /** A second note, so the page has somewhere to move to. */
        const SECOND: Note = { ...PUBLISHED, id: 'ex-2', title: 'Second', body: 'Second body.' };

        /**
         * Answers each id by its own promise, held until the case settles it.
         *
         * @returns the held answers by id, and the page
         */
        const mountHeld = () => {
            const held = {
                'ex-1': Promise.withResolvers<Note | undefined>(),
                'ex-2': Promise.withResolvers<Note | undefined>()
            };
            const { wrapper } = mountPage(() => held['ex-1'].promise);
            vi.spyOn(useNoteStore(), 'fetchPublished').mockImplementation(
                (id) => held[id as 'ex-1' | 'ex-2'].promise
            );
            return { held, wrapper };
        };

        it("does not fill the page with the previous id's note", () => {
            const { held, wrapper } = mountHeld();

            return wrapper
                .setProps({ id: 'ex-2' })
                .then(() => {
                    held['ex-2'].resolve(SECOND);
                    return flushPromises();
                })
                .then(() => {
                    held['ex-1'].resolve(PUBLISHED);
                    return flushPromises();
                })
                .then(() => {
                    expect(wrapper.get('[data-test=note-published-body]').text()).toBe(
                        'Second body.'
                    );
                });
        });

        it("does not open the Error page for the previous id's late 404", () => {
            const { held, wrapper } = mountHeld();
            const failure = Object.assign(
                new Error('Not Found'),
                aProblem(404, [{ code: 'NOT_FOUND', message: 'The note was not found.' }])
            );

            return wrapper
                .setProps({ id: 'ex-2' })
                .then(() => {
                    held['ex-2'].resolve(SECOND);
                    held['ex-1'].reject(failure);
                    return flushPromises();
                })
                .then(() => {
                    expect(router.currentRoute.value.name).not.toBe('Error');
                });
        });

        it('does not open the Error page for a 404 that lands after the page is gone', () => {
            const { held, wrapper } = mountHeld();
            const failure = Object.assign(
                new Error('Not Found'),
                aProblem(404, [{ code: 'NOT_FOUND', message: 'The note was not found.' }])
            );
            wrapper.unmount();

            held['ex-1'].reject(failure);

            return flushPromises().then(() => {
                expect(router.currentRoute.value.name).not.toBe('Error');
            });
        });
    });
});

describe('NotePublished, a read that failed', () => {
    it('says so and offers another try, not "Loading..." for good', async () => {
        const failure = Object.assign(
            new Error('Server error'),
            aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }])
        );
        const { wrapper, fetchPublished } = mountPage(() => Promise.reject(failure));
        await flushPromises();

        expect(wrapper.get('[data-test=item-load-failed]').text()).toContain('could not be loaded');
        expect(wrapper.text()).not.toContain('Loading');

        fetchPublished.mockResolvedValue(PUBLISHED);
        await wrapper.get('[data-test=item-retry]').trigger('click');
        await flushPromises();

        expect(wrapper.get('[data-test=note-published-body]').text()).toBe('Start with a treat.');
    });
});
