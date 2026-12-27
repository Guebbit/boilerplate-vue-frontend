/**
 * @module
 * Mounts the real Login page and proves how it carries a human-check token: shown only after the
 * backend refuses a login for want of one, and sent only on the retry that follows. The widget is
 * stubbed; its own branching is `src/modules/antibot/tests/human-check.spec.ts`'s job.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import Login from '../views/Login.vue';
import { useAccountAuthStore } from '../stores/auth.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    provideHumanChecks,
    solvedHumanCheck
} from '../../../../tests/support/unit/human-check-stub.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

vi.mock('vue-router', () => ({
    RouterLink: { template: '<a><slot /></a>' },
    useRoute: () => ({ fullPath: '/', params: {}, query: {} }),
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() })
}));

// The OAuth block reads `GET /config` on mount; held offline so it offers nothing.
vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    getConfig: vi.fn(() => Promise.reject(new Error('offline')))
}));

/** What the widget would emit once solved. */
const SOLVED_TOKEN = 'login-token';

/** The refusal the backend answers a login with when rung 3 has engaged. */
const refusal = () =>
    aProblem(403, [{ code: 'ANTIBOT_VERIFICATION_FAILED', message: 'Verification failed.' }]);

/**
 * Mounts Login with the given `human-check` contributions, `login` spied to refuse the first
 * attempt for want of a token.
 *
 * @param humanChecks - What modules contribute; none is a build without `antibot`.
 */
const mountLogin = (humanChecks = [solvedHumanCheck(SOLVED_TOKEN)]) => {
    const login = vi
        .spyOn(useAccountAuthStore(), 'login')
        .mockRejectedValueOnce(refusal())
        .mockRejectedValue(new Error('stop here'));
    const wrapper = mount(Login, {
        global: { plugins: [vuetify, i18n], provide: provideHumanChecks(humanChecks) }
    });
    return { login, wrapper };
};

/**
 * Fills the form and submits it, twice: the first is refused, the second is the retry.
 *
 * @param wrapper - The mounted page.
 */
const submitTwice = (wrapper: ReturnType<typeof mountLogin>['wrapper']) => {
    const submit = () => wrapper.get('form').trigger('submit').then(flushPromises);
    return wrapper
        .get('input[type=email]')
        .setValue('ada@example.com')
        .then(() => wrapper.get('input[type=password]').setValue('Str0ng!Passw0rd'))
        .then(submit)
        .then(submit);
};

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('Login — the antibot header', () => {
    it('sends the token the human check emitted on the retry, and none on the first attempt', () => {
        const { login, wrapper } = mountLogin();

        return submitTwice(wrapper).then(() => {
            expect(login.mock.calls[0]?.[3]).toBeUndefined();
            expect(login.mock.calls[1]?.[3]?.headers).toMatchObject({
                'antibot-challenge-token': SOLVED_TOKEN
            });
        });
    });

    it('sends a solved check once: the try after it carries none, and the box is told to empty', () => {
        const { login, wrapper } = mountLogin();

        return submitTwice(wrapper)
            .then(() => {
                expect(wrapper.findComponent({ name: 'HumanCheckStub' }).props('resetSignal')).toBe(
                    1
                );
                return wrapper.get('form').trigger('submit').then(flushPromises);
            })
            .then(() => {
                expect(login).toHaveBeenCalledTimes(3);
                expect(login.mock.calls[2]?.[3]).toBeUndefined();
            });
    });

    it('sends no header when no module contributes a human check', () => {
        const { login, wrapper } = mountLogin([]);

        return submitTwice(wrapper).then(() => {
            // Both attempts reached the store: the retry was sent, just with no token.
            expect(login).toHaveBeenCalledTimes(2);
            expect(login.mock.calls[1]?.[3]).toBeUndefined();
        });
    });
});
