// requires-module: observability
/**
 * @module
 * `NoteTarget`'s History button on a build that ships the audit log: the real `AuditLog` route
 * decides who may enter it (`read:AuditLog`), so the button follows the viewer's ability.
 * `note-target-links.spec.ts` covers the same button with a stub route, which holds on every tier.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { computed, ref } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import NoteTarget from '../views/NoteTarget.vue';
import { useNoteStore } from '../store';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { useSessionStore } from '@/infrastructure/session.ts';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { asStub } from '../../../../tests/support/stub.ts';

wireModulesIntoCore();

/**
 * Opens the note page of a draft, signed in with or without `read:AuditLog`.
 *
 * @param canReadAuditLog - Whether the viewer holds the ability the audit route asks for.
 * @returns The mounted page.
 */
const open = (canReadAuditLog: boolean) => {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            {
                path: '/:locale',
                component: RouterView,
                children: collectModuleRoutes(enabledModules)
            }
        ]
    });
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'u-1', email: 'u@example.com', role: 'editor' };
    session.setAbilities({ tenant: canReadAuditLog ? [['read', 'AuditLog']] : [], platform: [] });
    const store = useNoteStore();
    store.addNoteRecord({
        id: 'ex-1',
        title: 'A title',
        body: 'A body',
        status: 'draft',
        userId: 'u-1',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        actions: { publish: false, archive: false, unarchive: false, update: false, delete: false }
    });
    // The watcher's handle, answering the cached record: no read goes out.
    vi.spyOn(store, 'watchNote').mockReturnValue(
        asStub<ReturnType<typeof store.watchNote>>({
            data: computed(() => store.getNote('ex-1')),
            error: ref()
        })
    );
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

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('the note page History button', () => {
    it('links to the audit log of the note for a caller who may read it', async () => {
        const wrapper = await open(true);
        expect(wrapper.get('[data-test=note-history]').attributes('href')).toBe(
            '/en/audit?target=ex-1'
        );
    });

    it('has no history link without read:AuditLog', async () => {
        const wrapper = await open(false);
        expect(wrapper.find('[data-test=note-history]').exists()).toBe(false);
    });
});
