/**
 * @module
 * "Log out everywhere" when it does not go through: "No" to its own question asks the server
 * nothing, a closed password question leaves the panel and the session as they were, any other
 * failure goes to the window of an unfinished sign-out. When it does, it lands on Home, also when
 * the answer itself takes the panel off the screen, and moves nobody who left meanwhile.
 */
import { beforeEach, expect, it, vi } from 'vitest';
import { defineComponent, h, type Component } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { listSessions, logoutAll } from '@api';
import { i18n, loadLocale } from '@/i18n';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import vuetify from '@/ui/vuetify';
import ProfileSessions from '../components/ProfileSessions.vue';
import { useAccountAuthStore } from '../stores/auth.ts';
import { useCredentialStore } from '../stores/credential.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listSessions: vi.fn(),
    logoutAll: vi.fn()
}));

wireModulesIntoCore();

let router: Router;

beforeEach(() => {
    router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/:locale', name: 'Home', component: { template: '<div />' } },
            { path: '/:locale/profile', name: 'Profile', component: { template: '<div />' } },
            { path: '/:locale/terms', name: 'Terms', component: { template: '<div />' } }
        ]
    });
    setActivePinia(createPinia());
    vi.mocked(listSessions).mockResolvedValue({ sessions: [] });
    useCredentialStore().setAccessToken('token');
    useSessionStore().setViewer({ id: 'a', email: 'a@x.y' });
    return loadLocale('en');
});

/** The panel as the layout shows it: off the screen while a session ends. */
const PanelUnderLayout = defineComponent(() => {
    const session = useSessionStore();
    return () => (session.isEnding ? null : h(ProfileSessions));
});

/** Presses the button, answers the question, and waits for what can be done now. */
const pressedEverywhere = async (yes = true, component?: Component) => {
    await router.push('/en/profile');
    const wrapper = mount(component ?? ProfileSessions, {
        global: { plugins: [router, vuetify, i18n] }
    });
    await wrapper.get('[data-test=sessions-logout-everywhere]').trigger('click');
    useDialogStore().answer(yes);
    await flushPromises();
    return wrapper;
};

/** The same, with the server refusing. */
const refusedWith = (code: string, status: number) => {
    vi.mocked(logoutAll).mockRejectedValue(aProblem(status, [{ code, message: 'Refused' }]));
    return pressedEverywhere();
};

it('changes nothing and says nothing when the password question is closed', async () => {
    const wrapper = await refusedWith('REAUTH_REQUIRED', 401);

    expect(useSessionStore().isAuth).toBe(true);
    expect(useSessionStore().isEnding).toBe(false);
    expect(useDialogStore().queue).toEqual([]);
    expect(wrapper.find('[data-test=sessions-action-error]').exists()).toBe(false);
});

it('takes the page away and says what is left to do when the server fails', async () => {
    await refusedWith('INTERNAL', 500);

    expect(useSessionStore().isEnding).toBe(true);
    expect(useDialogStore().queue.map(({ message }) => message)).toEqual([
        expect.stringContaining('on the others')
    ]);
});

it('keeps its page, and its button busy, while the server is asked', async () => {
    const answer = Promise.withResolvers<undefined>();
    vi.mocked(logoutAll).mockReturnValue(answer.promise);
    const wrapper = await pressedEverywhere();
    const button = wrapper.get('[data-test=sessions-logout-everywhere]');

    expect(useSessionStore().isEnding).toBe(false);
    expect(button.classes()).toContain('v-btn--loading');

    answer.resolve(undefined);
    await flushPromises();
    expect(button.classes()).not.toContain('v-btn--loading');
});

it('asks the server nothing when the answer to the question is No', async () => {
    await pressedEverywhere(false);

    expect(logoutAll).not.toHaveBeenCalled();
    expect(useSessionStore().isAuth).toBe(true);
});

it('moves nobody who left while the answer travelled', async () => {
    const answer = Promise.withResolvers<undefined>();
    vi.mocked(logoutAll).mockReturnValue(answer.promise);
    await pressedEverywhere();
    await router.replace('/en/terms');
    const navigate = vi.spyOn(router, 'push');

    answer.resolve(undefined);
    await flushPromises();

    expect(navigate).not.toHaveBeenCalled();
    expect(router.currentRoute.value.name).toBe('Terms');
});

/**
 * The layout takes the page off while a session ends (`session.isEnding`), and the answer ends
 * this one itself: nobody left, so the landing is still Home.
 */
it('still lands on Home when the answer itself ends the session', async () => {
    const session = useSessionStore();
    vi.spyOn(useAccountAuthStore(), 'logoutEverywhere').mockImplementation(() =>
        Promise.resolve().then(() => {
            session.isEnding = true;
        })
    );

    await pressedEverywhere(true, PanelUnderLayout);

    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('Home'));
});
