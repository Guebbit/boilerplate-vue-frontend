/**
 * @module
 * A sign-out the server did not confirm: the page leaves the screen, a window says so, and "Try
 * again" finishes it on a fresh page. Real router, stores and account routes; only the API calls and
 * the browser's own page load are doubles.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createApp } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { logout } from '@api';
import { useCoreStore } from '@guebbit/vue-toolkit';
import { loadLocale } from '@/i18n';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useResetOnViewerChange } from '@/infrastructure/utils/use-reset-on-viewer-change.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import accountRoutes from '../routes.ts';
import { useCredentialStore } from '../stores/credential.ts';
import { offerToFinishSignOut } from '../unfinished-sign-out.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    logout: vi.fn()
}));

wireModulesIntoCore();

/** The browser's own page load. */
const replace = vi.fn<(url: string) => void>();

const EMPTY_PAGE = { template: '<div />' };

/** The layout's own rule: a question still open when a person leaves is declined. */
const layoutRule = () => {
    useResetOnViewerChange(useDialogStore().declineAll);
};

/** The app with the real `Logout` route, at an address, with nobody signed in yet. */
const start = (path?: string) => {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            {
                path: '/:locale',
                children: [
                    { path: '', name: 'Home', component: EMPTY_PAGE },
                    { path: 'private', name: 'Private', component: EMPTY_PAGE },
                    ...accountRoutes.filter(({ name }) => name === 'Logout')
                ]
            }
        ]
    });
    // Installed, so `useRouter` answers inside a route guard.
    createApp({ setup: layoutRule, render: () => undefined })
        .use(router)
        .mount(document.createElement('div'));
    return (path ? router.push(path) : Promise.resolve()).then(() => router);
};

/** Signs a person in, the way a login does. */
const become = (id: string) => {
    useCredentialStore().setAccessToken('token');
    useSessionStore().setViewer({ id, email: `${id}@x.y` });
};

/** The window on screen, by its words. */
const shown = () => useDialogStore().queue.map(({ message }) => message);

/** Whether the layout's blocking loader stands. */
const blocked = () => useCoreStore().isLoading(['core']);

/** A sign-out from a private page that got no answer, with the window open. */
const unfinished = async (path = '/en/private') => {
    vi.mocked(logout).mockRejectedValue(new Error('offline'));
    const router = await start(path);
    become('a');
    await router.push('/en/logout');
    await flushPromises();
    return router;
};

const SIGNED_IN_HERE = 'You may still be signed in on this device.';

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('location', { protocol: 'https:', replace });
    setActivePinia(createPinia());
    return loadLocale('en');
});

afterEach(() => {
    // One window at a time across the whole app: an open one would swallow the next case's.
    useDialogStore().declineAll();
    return flushPromises().then(() => {
        vi.unstubAllGlobals();
    });
});

describe('the Logout route, when the server does not confirm', () => {
    it('hides the page at once, stays at its address and says so', async () => {
        const router = await start('/en/private');
        become('a');
        const answer = Promise.withResolvers<undefined>();
        vi.mocked(logout).mockReturnValue(answer.promise);

        const left = router.push('/en/logout');
        await flushPromises();
        expect(useSessionStore().isEnding).toBe(true);
        expect(blocked()).toBe(true);
        expect(shown()).toEqual([]);

        answer.reject(new Error('offline'));
        await left;
        await flushPromises();
        expect(shown()).toEqual([SIGNED_IN_HERE]);
        expect(blocked()).toBe(false);
        expect(router.currentRoute.value.name).toBe('Private');
        expect(useSessionStore().isEnding).toBe(true);
    });

    it('goes Home first on a direct visit, where the window can show', async () => {
        vi.mocked(logout).mockRejectedValue(new Error('offline'));
        const router = await start();

        await router.push('/en/logout');
        await flushPromises();

        expect(router.currentRoute.value.name).toBe('Home');
        expect(shown()).toEqual([SIGNED_IN_HERE]);
        expect(useSessionStore().isEnding).toBe(false);
    });

    it('shows nothing and goes Home when the server confirms, for a guest too', async () => {
        vi.mocked(logout).mockResolvedValue(undefined);
        const router = await start('/en/private');

        await router.push('/en/logout');

        expect(router.currentRoute.value.name).toBe('Home');
        expect(useSessionStore().isEnding).toBe(false);
        expect(blocked()).toBe(false);
        expect(shown()).toEqual([]);
    });
});

/** The window up after a direct visit to `/it/logout` failed, in an app that started in English. */
const unfinishedInItalian = async () => {
    vi.mocked(logout).mockRejectedValue(new Error('offline'));
    const router = await start();
    // As the app does it (`app/guards/locale-choice.ts`): once the route guards have run.
    router.beforeResolve((to) => loadLocale(String(to.params.locale)).then(() => true));
    await router.push('/it/logout');
    await flushPromises();
    expect(shown()).toEqual(['Potresti essere ancora connesso su questo dispositivo.']);
    return router;
};

describe('a direct visit in another language than the one the app starts in', () => {
    it('stays in that language when the person leaves', async () => {
        const router = await unfinishedInItalian();

        useDialogStore().answer(false);
        await flushPromises();

        expect(router.currentRoute.value.path).toBe('/it');
    });

    it('loads Home in that language when a new try works', async () => {
        await unfinishedInItalian();
        vi.mocked(logout).mockResolvedValue(undefined);

        useDialogStore().answer(true);
        await flushPromises();

        expect(replace).toHaveBeenCalledExactlyOnceWith('/it');
    });
});

describe('the window', () => {
    it('loads Home afresh when the new try works, and keeps the page hidden until then', async () => {
        await unfinished();
        vi.mocked(logout).mockResolvedValue(undefined);

        useDialogStore().answer(true);
        await flushPromises();

        expect(logout).toHaveBeenCalledTimes(2);
        expect(replace).toHaveBeenCalledExactlyOnceWith('/en');
        expect(useSessionStore().isEnding).toBe(true);
    });

    it('comes back when the new try fails too', async () => {
        await unfinished();

        useDialogStore().answer(true);
        await flushPromises();
        expect(shown()).toEqual([SIGNED_IN_HERE]);

        useDialogStore().answer(true);
        await flushPromises();
        expect(logout).toHaveBeenCalledTimes(3);
        expect(shown()).toEqual([SIGNED_IN_HERE]);
        expect(replace).not.toHaveBeenCalled();
    });

    it('blocks the screen while the new try runs', async () => {
        await unfinished();
        const answer = Promise.withResolvers<undefined>();
        vi.mocked(logout).mockReturnValue(answer.promise);

        useDialogStore().answer(true);
        await flushPromises();
        expect(blocked()).toBe(true);
        expect(shown()).toEqual([]);

        answer.reject(new Error('offline'));
        await flushPromises();
        expect(blocked()).toBe(false);
        expect(shown()).toEqual([SIGNED_IN_HERE]);
    });

    it('is one, however many sign-outs failed', async () => {
        const router = await start('/en/private');
        useSessionStore().unconfirmedEnd = true;

        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- offerToFinishSignOut never rejects
        void offerToFinishSignOut(router);
        // eslint-disable-next-line @typescript-eslint/no-floating-promises -- offerToFinishSignOut never rejects
        void offerToFinishSignOut(router);
        await flushPromises();

        expect(shown()).toEqual([SIGNED_IN_HERE]);
    });

    it.each(['/en/private', '/en'])(
        'goes Home in this page when declined, from %s',
        async (path) => {
            const router = await unfinished(path);

            useDialogStore().answer(false);
            await flushPromises();

            expect(router.currentRoute.value.name).toBe('Home');
            expect(useSessionStore().isEnding).toBe(false);
            expect(logout).toHaveBeenCalledTimes(1);
            expect(replace).not.toHaveBeenCalled();
        }
    );

    it('closes without a new try when the next person signs in meanwhile', async () => {
        const router = await unfinished();

        become('b');
        await flushPromises();

        expect(shown()).toEqual([]);
        expect(logout).toHaveBeenCalledTimes(1);
        expect(router.currentRoute.value.name).toBe('Home');
    });

    it('does not load over the next person when the new try works late', async () => {
        const router = await unfinished();
        const answer = Promise.withResolvers<undefined>();
        vi.mocked(logout).mockReturnValue(answer.promise);
        useDialogStore().answer(true);
        await flushPromises();

        become('b');
        answer.resolve(undefined);
        await flushPromises();

        expect(replace).not.toHaveBeenCalled();
        expect(router.currentRoute.value.name).toBe('Home');
        expect(useSessionStore().isEnding).toBe(false);
    });

    it('does not come back over the next person when the new try fails late', async () => {
        await unfinished();
        const answer = Promise.withResolvers<undefined>();
        vi.mocked(logout).mockReturnValue(answer.promise);
        useDialogStore().answer(true);
        await flushPromises();

        become('b');
        answer.reject(new Error('offline'));
        await flushPromises();

        expect(shown()).toEqual([]);
        expect(useSessionStore().isEnding).toBe(false);
    });

    it('says what is left to do for the other devices', async () => {
        const router = await start('/en/private');
        useSessionStore().unconfirmedEnd = true;

        const done = offerToFinishSignOut(router, true);
        await flushPromises();
        const words = shown();
        useDialogStore().answer(false);
        await done;

        expect(words).toEqual([expect.stringContaining('sign in and select "Log out everywhere"')]);
    });

    it('does not open when there is nothing to finish', async () => {
        const router = await start('/en/private');

        await offerToFinishSignOut(router);

        expect(shown()).toEqual([]);
        expect(useSessionStore().isEnding).toBe(false);
    });
});
