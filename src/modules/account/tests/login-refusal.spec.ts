/**
 * @module
 * Mounts the real Login page and proves what a spent rate budget leaves behind: the refusal's own
 * sentence, and a form whose button can be pressed again, so the next try goes through. The store's
 * `login` is held and then refused, as the backend's 429 would arrive; the journey `fr6` shows the
 * same words in the browser.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import Login from '../views/Login.vue';
import { useAccountAuthStore } from '../stores/auth.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/** The router's `push`, so a case can see that the accepted attempt left the page. */
const { push } = vi.hoisted(() => ({ push: vi.fn(() => Promise.resolve()) }));

vi.mock('vue-router', () => ({
    RouterLink: { template: '<a><slot /></a>' },
    useRoute: () => ({ fullPath: '/', params: {}, query: {} }),
    useRouter: () => ({ push, replace: vi.fn() })
}));

// The OAuth block reads `GET /config` on mount; held offline so it offers nothing.
vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    getConfig: vi.fn(() => Promise.reject(new Error('offline')))
}));

/** The backend's sentence for a spent budget. */
const SPENT = 'Too many requests. Try again shortly.';

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    return loadLocale('en');
});

describe('Login, after the rate budget ran out', () => {
    it('says so, and takes the next try once the button is free again', async () => {
        const held = Promise.withResolvers<never>();
        const login = vi
            .spyOn(useAccountAuthStore(), 'login')
            .mockReturnValueOnce(held.promise)
            .mockResolvedValue({ kind: 'session' });
        // Attached: a click on a submit button submits its form only in the document.
        const wrapper = mount(Login, {
            attachTo: document.body,
            global: { plugins: [vuetify, i18n] }
        });
        const button = () => wrapper.get('button[type=submit]');

        await wrapper.get('input[type=email]').setValue('ada@example.com');
        await wrapper.get('input[type=password]').setValue('Str0ng!Passw0rd');
        await button().trigger('click');
        await flushPromises();
        expect(button().attributes('disabled')).toBeDefined();

        held.reject(aProblem(429, [{ code: 'RATE_LIMITED', message: SPENT }]));
        await flushPromises();

        expect(wrapper.get('[data-test=login-error]').text()).toContain(SPENT);
        expect(button().attributes('disabled')).toBeUndefined();
        expect(wrapper.get<HTMLInputElement>('input[type=email]').element.value).toBe(
            'ada@example.com'
        );
        expect(push).not.toHaveBeenCalled();

        await button().trigger('click');
        await flushPromises();

        expect(login).toHaveBeenCalledTimes(2);
        expect(push).toHaveBeenCalledOnce();
        expect(wrapper.find('[data-test=login-error]').exists()).toBe(false);
        wrapper.unmount();
    });
});
