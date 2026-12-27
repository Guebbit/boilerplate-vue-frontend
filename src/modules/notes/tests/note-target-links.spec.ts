/**
 * @module
 * `NoteTarget`'s translations, public-page and history buttons: each follows the viewer's
 * ability or access rule, the note's status and whether the build has the screen.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import NoteTarget from '../views/NoteTarget.vue';
import notesRoutes from '../routes.ts';
import { useNoteStore } from '../store';
import { computed, ref } from 'vue';
import { asStub } from '../../../../tests/support/stub.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { useSessionStore } from '@/infrastructure/session.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import type { Note } from '@types';

wireModulesIntoCore();

/**
 * The two screens the note page links out to, stubbed: they belong to other modules, which a tier
 * may not have, so the link tests bring their own and pass on every tier.
 */
const screenRoutes: RouteRecordRaw[] = [
    {
        path: 'locales/translations/:entityType/:id',
        name: 'EntityTranslations',
        component: RouterView
    },
    { path: 'audit', name: 'AuditLog', meta: { access: 'auth' }, component: RouterView }
];

/**
 * A router over the given routes.
 *
 * @param routes - The route records under `/:locale`.
 * @returns The router.
 */
const routerOf = (routes: RouteRecordRaw[]) =>
    createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:locale', component: RouterView, children: routes }]
    });

/** A note the viewer may read, in a given status. */
const noteWith = (status: Note['status']): Note => ({
    id: 'ex-1',
    title: 'A title',
    body: 'A body',
    status,
    userId: 'u-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    actions: { publish: false, archive: false, unarchive: false, update: false, delete: false }
});

/**
 * Opens the note page.
 *
 * @param options - The note status, the abilities held and the routes of the build.
 * @returns The mounted page.
 */
const open = (options: {
    status?: Note['status'];
    can?: [string, string][];
    routes?: RouteRecordRaw[];
}) => {
    const router = routerOf(options.routes ?? [...notesRoutes, ...screenRoutes]);
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'u-1', email: 'u@example.com', role: 'editor' };
    session.setAbilities({ tenant: options.can ?? [], platform: [] });
    const store = useNoteStore();
    store.addNoteRecord(noteWith(options.status ?? 'draft'));
    store.selectedNoteId = 'ex-1';
    vi.spyOn(store, 'watchNote').mockReturnValue(watched('ex-1'));
    return router
        .push('/en/notes/ex-1')
        .then(() => router.isReady())
        .then(() =>
            mount(NoteTarget, {
                props: { id: 'ex-1' },
                global: { plugins: [router, vuetify, i18n] }
            })
        )
        .then((wrapper) => flushPromises().then(() => wrapper));
};

/** The watcher's handle, answering the cached record: no read goes out. */
const watched = (id: string) =>
    asStub<ReturnType<ReturnType<typeof useNoteStore>['watchNote']>>({
        data: computed(() => useNoteStore().getNote(id)),
        error: ref()
    });

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('the note page buttons', () => {
    it('links to the translations of the note for a caller who may read them', async () => {
        const wrapper = await open({ can: [['read', 'Translation']] });
        expect(wrapper.get('[data-test=note-translations]').attributes('href')).toBe(
            '/en/locales/translations/note/ex-1'
        );
    });

    it('has no translations link without read:Translation', async () => {
        const wrapper = await open({});
        expect(wrapper.find('[data-test=note-translations]').exists()).toBe(false);
    });

    it.each(['draft', 'archived'] as const)(
        'has no public page link on a %s note',
        async (status) => {
            const wrapper = await open({ status });
            expect(wrapper.find('[data-test=note-open-public]').exists()).toBe(false);
        }
    );

    it('links to the public page of a published note', async () => {
        const wrapper = await open({ status: 'published' });
        expect(wrapper.get('[data-test=note-open-public]').attributes('href')).toBe(
            '/en/notes/published/ex-1'
        );
    });

    it('links to the audit log of the note when the build routes it', async () => {
        const wrapper = await open({});
        expect(wrapper.get('[data-test=note-history]').attributes('href')).toBe(
            '/en/audit?target=ex-1'
        );
    });

    it('shows neither link in a build that has only the notes routes', async () => {
        const wrapper = await open({
            can: [['read', 'Translation']],
            routes: notesRoutes
        });
        expect(wrapper.find('[data-test=note-translations]').exists()).toBe(false);
        expect(wrapper.find('[data-test=note-history]').exists()).toBe(false);
    });
});
