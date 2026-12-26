/**
 * A visitor turned away on a direct page load reads a sentence, not a dictionary key: the real
 * router, the real access check and the real dictionary loader, because the fault was in their order.
 */
import { beforeEach, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

beforeEach(() => {
    vi.resetModules();
    setActivePinia(createPinia());
});

it.each([
    ['en', 'You must be logged to access this page'],
    ['it', 'Devi']
])(
    'says why in %s, on the first navigation',
    async (locale, words) => {
        const { default: router } = await import('@/app/router');
        const { useNotificationsStore } = await import('@guebbit/vue-toolkit');
        // The shell owns no protected page, so the case adds one.
        router.addRoute({
            path: '/:locale/private-page',
            name: 'PrivatePage',
            component: { template: '<p>private</p>' },
            meta: { access: 'auth' }
        });

        await router.push(`/${locale}/private-page`);

        expect(router.currentRoute.value.name).not.toBe('PrivatePage');
        await vi.waitFor(() => {
            expect(useNotificationsStore().messages.map(({ message }) => message)).toEqual([
                expect.stringContaining(words)
            ]);
        });
    },
    60_000
);
