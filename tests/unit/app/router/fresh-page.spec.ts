/**
 * @module
 * `loadFreshPageWhenNobody`: somebody became nobody, so the page is loaded afresh, once, wherever
 * the app was going, and what was just said is said again. A real router and session store; only
 * the browser's own page load (`location`) and the "does this site answer" request are doubles.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { EToastType, useNotificationsStore } from '@guebbit/vue-toolkit';
import { loadFreshPageWhenNobody } from '@/app/router/fresh-page.ts';
import { BROWSER_STORAGE_NAME } from '@/infrastructure/browser-storage.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { signInForTest } from '../../../support/unit/fake-session.ts';
import { asStub } from '../../../support/stub.ts';

/** The page the browser is told to load, and how often. */
const page = { reload: vi.fn<() => void>(), replace: vi.fn<(url: string) => void>() };

/** The site's answer to "are you there?". */
const site = vi.fn<() => Promise<{ status: number }>>();

/** A request as the browser makes one: never answered in the turn it was sent. */
const overTheNetwork = () => new Promise((resolve) => setTimeout(resolve, 0)).then(() => site());

/** Waits until the site has answered and the app has acted on it. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 5)).then(() => flushPromises());

/** Every listener a test put on the window, taken off after it: they outlive the router. */
let listeners: AbortController;

/** A page with nothing in it. */
const EMPTY_PAGE = { template: '<div />' };

/** Puts the browser's address where the router is. */
const showAddress = (path: string) => {
    const { pathname, search, hash, href } = new URL(path, 'https://shop.test');
    vi.stubGlobal('location', { pathname, search, hash, href, ...page });
};

/** Signs a person in, the way a login does. */
const become = (id: string) => {
    signInForTest();
    useSessionStore().setViewer(asStub<SessionViewer>({ id, email: `${id}@x.y` }));
};

/** Ends the session, as the credential does: the viewer goes. */
const leave = () => {
    useSessionStore().setViewer();
};

/** The app at an address, as `main.ts` starts it. */
const start = (path: string) => {
    showAddress(path);
    setActivePinia(createPinia());
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/:locale', name: 'Home', component: EMPTY_PAGE },
            { path: '/:locale/login', name: 'Login', component: EMPTY_PAGE },
            {
                path: '/:locale/users',
                name: 'UsersList',
                meta: { access: 'auth' },
                component: EMPTY_PAGE
            }
        ]
    });
    return router.push(path).then(() => {
        loadFreshPageWhenNobody(router);
        return router;
    });
};

/** What the page that ends left for the next one. */
const farewell = (): unknown =>
    JSON.parse(sessionStorage.getItem(BROWSER_STORAGE_NAME.sessionFarewell) ?? 'null');

beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
    site.mockResolvedValue({ status: 200 });
    vi.stubGlobal('fetch', overTheNetwork);
    listeners = new AbortController();
    const add = addEventListener;
    vi.stubGlobal(
        'addEventListener',
        (type: string, listener: EventListener, options?: AddEventListenerOptions) => {
            add.call(globalThis, type, listener, { ...options, signal: listeners.signal });
        }
    );
});

afterEach(() => {
    listeners.abort();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('somebody becomes nobody', () => {
    it('loads the page on screen afresh, once, when the app goes nowhere', async () => {
        await start('/en/users?text=smith');
        become('a');
        leave();
        await settle();

        expect(page.reload).toHaveBeenCalledTimes(1);
        expect(page.replace).not.toHaveBeenCalled();
    });

    it('loads the address the app was going to, and never opens it in the old page', async () => {
        const router = await start('/en/users');
        become('a');
        leave();
        await router.push('/en/login?continue=/en/users');

        expect(page.replace).toHaveBeenCalledExactlyOnceWith(
            'https://shop.test/en/login?continue=/en/users'
        );
        expect(page.reload).not.toHaveBeenCalled();
        expect(router.currentRoute.value.name).toBe('UsersList');
    });

    it('reloads, and does not only scroll, when the app re-enters an address with an anchor', async () => {
        const router = await start('/en/users#row-3');
        become('a');
        leave();
        await router.replace({ path: '/en/users', hash: '#row-3', force: true });

        expect(page.reload).toHaveBeenCalledTimes(1);
        expect(page.replace).not.toHaveBeenCalled();
    });

    it('ends where the app goes, even when it goes there late', async () => {
        const router = await start('/en/users');
        become('a');
        leave();
        await settle();
        await router.push('/en/login');

        // A page load that starts later replaces the one under way.
        expect(page.replace).toHaveBeenCalledExactlyOnceWith('https://shop.test/en/login');
        expect(page.replace.mock.invocationCallOrder[0]).toBeGreaterThan(
            page.reload.mock.invocationCallOrder[0]
        );
    });

    it('waits for a call still running, so its answer is not cut off', async () => {
        await start('/en');
        become('a');
        const write = Promise.withResolvers<string>();
        const answer = queryClient.query({
            queryKey: ['probe', 'any'],
            queryFn: () => write.promise
        });
        leave();
        await settle();
        expect(page.reload).not.toHaveBeenCalled();

        write.resolve('saved');
        await expect(answer).resolves.toBe('saved');
        await settle();
        expect(page.reload).toHaveBeenCalledTimes(1);
    });

    it.each([
        ['a first visit by a guest', () => undefined],
        ['a sign-in', () => become('a')],
        [
            'the same person read again',
            () => {
                become('a');
                become('a');
            }
        ],
        [
            'another person taking over',
            () => {
                become('a');
                become('b');
            }
        ]
    ])('loads nothing for %s', async (_name, happen) => {
        const router = await start('/en');
        happen();
        await router.push('/en/login');

        expect(site).not.toHaveBeenCalled();
        expect(page.reload).not.toHaveBeenCalled();
        expect(page.replace).not.toHaveBeenCalled();
        expect(router.currentRoute.value.name).toBe('Login');
    });
});

/** A deadline the test ends itself, in place of the browser's `AbortSignal.timeout`. */
const ownDeadline = () => {
    const controller = new AbortController();
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal);
    return { controller, timeout };
};

describe('the 2 s the site and the running calls get', () => {
    it('end the wait for a site that never answers, and the load is owed', async () => {
        const { controller, timeout } = ownDeadline();
        // Answers nothing until the signal it was given aborts, as the browser's `fetch` does.
        vi.stubGlobal(
            'fetch',
            (_url: string, { signal }: RequestInit = {}) =>
                new Promise((_resolve, reject) => {
                    signal?.addEventListener('abort', () => {
                        reject(new DOMException('timed out', 'TimeoutError'));
                    });
                })
        );
        const router = await start('/en');
        become('a');
        leave();
        await settle();
        expect(timeout).toHaveBeenCalledWith(2000);
        expect(useSessionStore().isEnding).toBe(true);

        controller.abort();
        await settle();
        expect(useSessionStore().isEnding).toBe(false);
        expect(page.reload).not.toHaveBeenCalled();

        become('b');
        await router.push('/en/users');
        expect(page.replace).toHaveBeenCalledExactlyOnceWith('https://shop.test/en/users');
    });

    it('end the wait for a call that never settles, and the page loads', async () => {
        const { controller } = ownDeadline();
        await start('/en');
        become('a');
        queryClient
            .query({ queryKey: ['probe', 'any'], queryFn: () => new Promise(() => undefined) })
            .catch(() => undefined);
        leave();
        await settle();
        expect(page.reload).not.toHaveBeenCalled();

        controller.abort();
        await settle();
        expect(page.reload).toHaveBeenCalledTimes(1);
        queryClient.removeQueries({ queryKey: ['probe'] });
    });
});

describe('a second end while the first is still waiting', () => {
    it('keeps waiting for its own answer when the first gets none', async () => {
        const answers: ((status: number) => void)[] = [];
        vi.stubGlobal(
            'fetch',
            () =>
                new Promise((resolve) => {
                    answers.push((status) => {
                        resolve({ status });
                    });
                })
        );
        await start('/en');
        become('a');
        leave();
        become('b');
        leave();

        answers[0](502);
        await settle();
        expect(useSessionStore().isEnding).toBe(true);

        answers[1](200);
        await settle();
        expect(page.reload).toHaveBeenCalledTimes(1);
    });
});

describe('when a fresh page cannot load, or must not', () => {
    it.each([
        ['this site does not answer', () => site.mockRejectedValue(new TypeError('offline'))],
        ['this site answers an error', () => site.mockResolvedValue({ status: 502 })],
        [
            'the server did not confirm the sign-out',
            () => {
                useSessionStore().unconfirmedEnd = true;
            }
        ]
    ])('goes on in the page it has: %s', async (_name, arrange) => {
        const router = await start('/en/users');
        become('a');
        arrange();
        leave();
        await router.push('/en');
        await settle();

        expect(router.currentRoute.value.name).toBe('Home');
        expect(page.reload).not.toHaveBeenCalled();
        expect(page.replace).not.toHaveBeenCalled();
    });

    it('loads at the next end of a session', async () => {
        const router = await start('/en');
        become('a');
        useSessionStore().unconfirmedEnd = true;
        leave();
        become('b');
        leave();
        await router.push('/en/login');

        expect(page.replace).toHaveBeenCalledTimes(1);
    });
});

describe('a load that could not be made', () => {
    it.each([
        ['this site did not answer', () => site.mockRejectedValue(new TypeError('offline'))],
        [
            'the server did not confirm the sign-out',
            () => {
                useSessionStore().unconfirmedEnd = true;
            }
        ]
    ])('is made after the next sign-in, and not before: %s', async (_name, arrange) => {
        const router = await start('/en');
        become('a');
        useNotificationsStore().addMessage('Smith was deleted.');
        arrange();
        leave();
        await settle();
        // Nobody yet: the steps of a sign-in (a second factor) keep their page.
        await router.push('/en/login');
        expect(page.replace).not.toHaveBeenCalled();

        become('b');
        await router.push('/en/users');
        dispatchEvent(new Event('pagehide'));

        expect(page.replace).toHaveBeenCalledExactlyOnceWith('https://shop.test/en/users');
        expect(router.currentRoute.value.name).toBe('Login');
        expect(farewell()).toEqual([]);
    });
});

describe('a session that ends while a page is still loading', () => {
    it('is loaded afresh once that page arrives', async () => {
        const router = await start('/en');
        const chunk = Promise.withResolvers<typeof EMPTY_PAGE>();
        router.addRoute({ path: '/:locale/slow', name: 'Slow', component: () => chunk.promise });
        become('a');
        const arriving = router.push('/en/slow');
        await settle();
        leave();
        await settle();
        expect(page.replace).not.toHaveBeenCalled();

        chunk.resolve(EMPTY_PAGE);
        await arriving;

        expect(page.replace).toHaveBeenCalledExactlyOnceWith('https://shop.test/en/slow');
        expect(page.reload).not.toHaveBeenCalled();
    });
});

describe('what the page that ends hands over', () => {
    it('is said again on the fresh page, once', async () => {
        await start('/en/users');
        become('a');
        leave();
        useNotificationsStore().addMessage('Your session has expired.');
        await settle();
        dispatchEvent(new Event('pagehide'));

        await start('/en/login');
        await settle();
        expect(useNotificationsStore().messages.map(({ message }) => message)).toEqual([
            'Your session has expired.'
        ]);

        await start('/en/login');
        await settle();
        expect(useNotificationsStore().messages).toEqual([]);
    });

    it('holds what was said late, errors too, and nothing of before and no kept notice', async () => {
        const router = await start('/en/users');
        become('a');
        const { addMessage } = useNotificationsStore();
        addMessage('Smith was deleted.');
        leave();
        await router.push('/en');
        addMessage('Your account will be erased.');
        addMessage('The network failed.', EToastType.DANGER);
        addMessage('Order 12 shipped.', undefined, -1, { persistent: true });
        dispatchEvent(new Event('pagehide'));

        expect(farewell()).toEqual(['Your account will be erased.', 'The network failed.']);
    });

    it.each(['not json', '{"messages":["x"]}', '[1]', '"x"'])(
        'is ignored when it is not one: %s',
        async (stored) => {
            sessionStorage.setItem(BROWSER_STORAGE_NAME.sessionFarewell, stored);
            await start('/en');
            await settle();

            expect(useNotificationsStore().messages).toEqual([]);
        }
    );
});

/** The browser's own event: `persisted` is true for a page brought back as it was. */
const comeBack = (persisted: boolean) => {
    dispatchEvent(Object.assign(new Event('pageshow'), { persisted }));
};

describe('a page the browser brings back from memory', () => {
    it('is loaded afresh when somebody was signed in on it', async () => {
        await start('/en');
        become('a');
        comeBack(true);

        expect(page.reload).toHaveBeenCalledTimes(1);
    });

    it.each([
        ['a guest’s page', true, () => undefined],
        ['an ordinary load', false, () => become('a')]
    ])('is left alone: %s', async (_name, persisted, arrange) => {
        await start('/en');
        arrange();
        comeBack(persisted);

        expect(page.reload).not.toHaveBeenCalled();
    });
});
