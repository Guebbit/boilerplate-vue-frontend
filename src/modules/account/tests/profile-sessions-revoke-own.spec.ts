/**
 * @module
 * Revoking the session this tab is using: the panel signs out first and says so after. What is said
 * before a session ends goes with the person (`src/app/router/fresh-page.ts`), so the other order
 * would lose the message.
 */
import { expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import ProfileSessions from '../components/ProfileSessions.vue';
import { listSessions, revokeSession } from '@api';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listSessions: vi.fn(),
    revokeSession: vi.fn()
}));

wireModulesIntoCore();

it('signs out, then says the session was revoked', async () => {
    await loadLocale('en');
    vi.mocked(listSessions).mockResolvedValue({
        sessions: [
            {
                id: 's1',
                current: true,
                createdAt: '2026-09-01T08:00:00.000Z',
                expiration: '2026-12-01T00:00:00.000Z',
                lastUsedAt: '2026-09-20T10:00:00.000Z'
            }
        ]
    });
    vi.mocked(revokeSession).mockResolvedValue(undefined);
    const pinia = createPinia();
    setActivePinia(pinia);
    const said: number[] = [];
    const router = createRouter({
        history: createMemoryHistory('/en'),
        routes: [
            { path: '/:locale', name: 'Home', component: { template: '<div />' } },
            {
                path: '/:locale/logout',
                name: 'Logout',
                component: { template: '<div />' },
                beforeEnter: () => {
                    said.push(useNotificationsStore().messages.length);
                }
            }
        ]
    });
    await router.push('/en');
    const wrapper = mount(ProfileSessions, {
        global: { plugins: [pinia, router, vuetify, i18n] }
    });
    await flushPromises();

    await wrapper.get('[data-test=session-revoke]').trigger('click');
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('Logout'));
    await flushPromises();

    expect(said).toEqual([0]);
    expect(useNotificationsStore().messages.map(({ message }) => message)).toEqual([
        'Session revoked.'
    ]);
});

it('sends one revoke however often it is pressed, and holds the other rows', async () => {
    await loadLocale('en');
    const session = {
        createdAt: '2026-09-01T08:00:00.000Z',
        expiration: '2026-12-01T00:00:00.000Z',
        lastUsedAt: '2026-09-20T10:00:00.000Z',
        current: false
    };
    vi.mocked(listSessions).mockResolvedValue({
        sessions: [
            { ...session, id: 's1' },
            { ...session, id: 's2' }
        ]
    });
    vi.mocked(revokeSession)
        .mockClear()
        .mockReturnValue(new Promise(() => undefined));
    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createRouter({
        history: createMemoryHistory('/en'),
        routes: [{ path: '/:locale', name: 'Home', component: { template: '<div />' } }]
    });
    await router.push('/en');
    const wrapper = mount(ProfileSessions, {
        global: { plugins: [pinia, router, vuetify, i18n] }
    });
    await flushPromises();
    const [first, second] = wrapper.findAll('[data-test=session-revoke]');

    await Promise.all([first?.trigger('click'), first?.trigger('click'), second?.trigger('click')]);
    await flushPromises();

    expect(revokeSession).toHaveBeenCalledTimes(1);
    expect(second?.attributes('disabled')).toBeDefined();
});
