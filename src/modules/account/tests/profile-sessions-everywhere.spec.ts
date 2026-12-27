/**
 * @module
 * "Log out everywhere" when it does not go through: "No" to its own question asks the server
 * nothing, a closed password question leaves the panel and the session as they were, any other
 * failure goes to the window of an unfinished sign-out.
 */
import { beforeEach, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { listSessions, logoutAll } from '@api';
import { i18n, loadLocale } from '@/i18n';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import vuetify from '@/ui/vuetify';
import ProfileSessions from '../components/ProfileSessions.vue';
import { useCredentialStore } from '../stores/credential.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listSessions: vi.fn(),
    logoutAll: vi.fn()
}));

wireModulesIntoCore();

beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(listSessions).mockResolvedValue({ sessions: [] });
    useCredentialStore().setAccessToken('token');
    useSessionStore().setViewer({ id: 'a', email: 'a@x.y' });
    return loadLocale('en');
});

/** Presses the button, answers the question, and waits for what can be done now. */
const pressedEverywhere = async (yes = true) => {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:locale', name: 'Home', component: { template: '<div />' } }]
    });
    await router.push('/en');
    const wrapper = mount(ProfileSessions, { global: { plugins: [router, vuetify, i18n] } });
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
