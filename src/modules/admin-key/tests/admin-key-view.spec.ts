/**
 * @module
 * Mounts the real key screen against a real, memory-history router: the key is trimmed and checked
 * with the server before it is kept, a refusal stays on the field, and a kept key goes on to the
 * page the visitor was headed for, only when that page is on this site.
 *
 * `checkAdminKey` is the one mocked client call; the session, the router and the page are real.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { checkAdminKey } from '@api';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import AdminKey from '../views/AdminKey.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    checkAdminKey: vi.fn()
}));

/** The key the visitor types, with the spaces a paste brings along. */
const TYPED = '  ab-key  ';

/**
 * The real app router, scoped to the modules this suite enables, plus the shell's own `Home`
 * (an app route no module owns) as an empty page.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        {
            path: '/:locale',
            component: RouterView,
            children: [
                { path: '', name: 'Home', component: { render: () => null } },
                ...collectModuleRoutes(enabledModules)
            ]
        }
    ]
});

/**
 * Opens the key screen at `path`, types the key and submits.
 *
 * @param path - Where the screen is opened, `?continue=` included.
 * @returns The wrapper, once the submit has settled.
 */
const submitAt = async (path: string) => {
    await router.push(path);
    const wrapper = mount(AdminKey, {
        attachTo: document.body,
        global: { plugins: [router, vuetify, i18n] }
    });
    await wrapper.get('[data-test=admin-key-input] input').setValue(TYPED);
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    return wrapper;
};

beforeEach(() => {
    sessionStorage.clear();
    document.body.replaceChildren();
    setActivePinia(createPinia());
    vi.clearAllMocks();
    return loadLocale('en').then(() => router.push('/en/login').then(() => router.isReady()));
});

describe('AdminKey — the check', () => {
    it('checks the trimmed key as the bearer, and keeps it on a 204', async () => {
        vi.mocked(checkAdminKey).mockResolvedValue(undefined);

        await submitAt('/en/login');

        expect(checkAdminKey).toHaveBeenCalledWith({
            headers: { Authorization: 'Bearer ab-key' }
        });
        expect(sessionStorage.getItem('app:admin-key')).toBe(JSON.stringify('ab-key'));
    });

    it('refuses a 401 on the field: the value stays, the focus returns, nothing is kept', async () => {
        vi.mocked(checkAdminKey).mockRejectedValue(
            aProblem(401, [{ code: 'UNAUTHORIZED', message: 'Unauthorized' }])
        );

        const wrapper = await submitAt('/en/login');

        expect(wrapper.get('[data-test=admin-key-error]').text()).toBe(
            'That key is not right. Check it and try again.'
        );
        expect(
            wrapper.get<HTMLInputElement>('[data-test=admin-key-input] input').element.value
        ).toBe(TYPED);
        expect(document.activeElement).toBe(
            wrapper.get('[data-test=admin-key-input] input').element
        );
        expect(sessionStorage.getItem('app:admin-key')).toBeNull();
        expect(router.currentRoute.value.path).toBe('/en/login');
    });

    it('answers any other failure with the generic error, and keeps nothing', async () => {
        vi.mocked(checkAdminKey).mockRejectedValue(
            aProblem(500, [{ code: 'INTERNAL', message: 'Server error' }])
        );

        const wrapper = await submitAt('/en/login');

        expect(wrapper.get('[data-test=admin-key-error]').text()).not.toContain('not right');
        expect(sessionStorage.getItem('app:admin-key')).toBeNull();
        expect(router.currentRoute.value.path).toBe('/en/login');
    });
});

describe('AdminKey — where a kept key leads', () => {
    beforeEach(() => {
        vi.mocked(checkAdminKey).mockResolvedValue(undefined);
    });

    it('goes to the page the visitor was headed for, search and hash included', async () => {
        await submitAt('/en/login?continue=/en/notes%3Fpage%3D2%23top');

        // The notes page is a lazy chunk: the navigation lands once it has loaded.
        await vi.waitFor(() => {
            expect(router.currentRoute.value.fullPath).toBe('/en/notes?page=2#top');
        });
    });

    it.each([
        ['a protocol-relative URL', '//evil.example'],
        ['a backslash a browser reads as a slash', String.raw`/\evil.example`],
        ['an absolute URL', 'https://evil.example/phish'],
        ['dot segments that resolve to a protocol-relative URL', '/..//evil.example'],
        ['the same, percent-encoded', '/%2e%2e//evil.example']
    ])('goes Home for %s', async (_name, target) => {
        await submitAt(`/en/login?continue=${encodeURIComponent(target)}`);

        expect(router.currentRoute.value.name).toBe('Home');
    });

    it('goes Home for a repeated continue', async () => {
        await submitAt('/en/login?continue=/en/notes&continue=/en/cart');

        expect(router.currentRoute.value.name).toBe('Home');
    });

    it('goes Home with no continue', async () => {
        await submitAt('/en/login');

        expect(router.currentRoute.value.name).toBe('Home');
    });
});
