// requires-module: notes
/**
 * @module
 * The password question against the app's real router and interceptors: it belongs to the page
 * the request was sent from. A page counts as left once a navigation to another one is confirmed,
 * so coming back does not revive it, and a Back that is still being asked about changes nothing.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { http, HttpResponse } from 'msw';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import type { Router } from 'vue-router';
import { server } from '../../../support/unit/msw-server.ts';
import { installInterceptors } from '../../../support/unit/install-interceptors.ts';
import { aProblem } from '../../../support/unit/fixtures.ts';

/** The router's guard: what it returns (or a promise of it) decides the navigation. */
const enforceRouteAccess = vi.fn();

vi.mock('@/app/guards/authentications.ts', () => ({
    tryRestoreAuth: () => Promise.resolve(),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn()
    enforceRouteAccess: () => enforceRouteAccess()
}));

vi.mock('@/infrastructure/observability/store.ts', () => ({
    useObservabilityStore: () => ({ captureException: vi.fn() })
}));

/** Origin of the stub API. */
const API = 'https://api.test';

/** What the person reads when a step is dropped because they left its page. */
const PAGE_LEFT =
    'You left the page before confirming it was you. The step that needed it was not done.';

/** How many times the protected route was requested. */
let requests = 0;

/** Whether the protected route still asks for a fresh session. */
let requiresReauth = true;

/** The answer to the request waits for this. */
let answer = Promise.withResolvers<undefined>();

/** The router of the running case, whose history listener must not outlive it. */
let running: Router | undefined;

beforeEach(() => {
    requests = 0;
    requiresReauth = true;
    answer = Promise.withResolvers<undefined>();
    enforceRouteAccess.mockReset();
    setActivePinia(createPinia());
    server.use(
        http.post(`${API}/checkout`, () => {
            requests += 1;
            return answer.promise.then(() =>
                requiresReauth
                    ? HttpResponse.json(
                          aProblem(401, [{ code: 'REAUTH_REQUIRED', message: 'Prove it' }]),
                          { status: 401 }
                      )
                    : HttpResponse.json({ orderId: 'o1' })
            );
        })
    );
});

afterEach(() => {
    running?.options.history.destroy();
});

/**
 * The protected write, ready to send.
 *
 * @param mutator - The fresh http tier's `orvalMutator`.
 * @returns a function sending it; the promise is wrapped, so a `.then` does not wait for it.
 */
const sender = (mutator: (config: object) => Promise<unknown>) => () => ({
    pending: mutator({ url: '/checkout', method: 'POST', data: {} })
});

/**
 * A fresh router and http tier from one module registry, standing on the notes page.
 *
 * @returns the router, the prompt's store and a function that sends the protected write.
 */
const onNotes = () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', API);
    return Promise.all([
        import('@/app/router'),
        import('@/infrastructure/http'),
        import('@/infrastructure/http/reauth-prompt.ts')
    ]).then(([{ default: router }, { orvalMutator }, { useReauthPromptStore }]) => {
        running = router;
        return installInterceptors()
            .then(() => router.push('/en/notes'))
            .then(() => ({
                router,
                prompt: useReauthPromptStore(),
                send: sender(orvalMutator)
            }));
    });
};

/**
 * Presses Back and holds the navigation in its guard, as a leave question does: the address has
 * already moved, the page has not.
 *
 * @param router - The router to go back on.
 * @returns the guard's answer to give: resolve `true` to leave, `false` to stay.
 */
const backUnderWay = (router: Router) => {
    const guard = Promise.withResolvers<boolean>();
    const asked = enforceRouteAccess.mock.calls.length;
    enforceRouteAccess.mockReturnValueOnce(guard.promise);
    router.back();
    return vi
        .waitFor(() => expect(enforceRouteAccess.mock.calls.length).toBeGreaterThan(asked))
        .then(() => {
            expect(location.pathname).toBe('/en/notes');
            return guard;
        });
};

/** Every toast shown so far. */
const toasts = () => useNotificationsStore().messages.map(({ message }) => message);

describe('the password question and the page it was asked from', () => {
    it('asks nothing once the page was left, even after coming back', () =>
        onNotes().then(({ router, prompt, send }) => {
            const { pending } = send();

            return vi
                .waitFor(() => expect(requests).toBe(1))
                .then(() => router.push('/en'))
                .then(() => router.push('/en/notes'))
                .then(() => {
                    answer.resolve(undefined);
                    return expect(pending).rejects.toMatchObject({ pageLeft: true });
                })
                .then(() => {
                    expect(prompt.isOpen).toBe(false);
                    expect(requests).toBe(1);
                    expect(toasts()).toEqual([PAGE_LEFT]);
                });
        }));

    it('ties a request sent during a Back still under way to the page it came from', () =>
        onNotes().then(({ router, prompt, send }) =>
            router
                .push('/en')
                .then(() => backUnderWay(router))
                .then((guard) => {
                    const { pending } = send();
                    answer.resolve(undefined);
                    return vi
                        .waitFor(() => expect(prompt.isOpen).toBe(true))
                        .then(() => {
                            guard.resolve(true);
                            return expect(pending).rejects.toMatchObject({ pageLeft: true });
                        });
                })
                .then(() => {
                    expect(prompt.isOpen).toBe(false);
                    expect(toasts()).toEqual([PAGE_LEFT]);
                })
        ));

    it('keeps working when a leave question is answered "stay"', () =>
        onNotes().then(({ router, prompt, send }) =>
            router.push('/en').then(() => {
                const { pending } = send();
                return vi
                    .waitFor(() => expect(requests).toBe(1))
                    .then(() => backUnderWay(router))
                    .then((guard) => {
                        answer.resolve(undefined);
                        return vi
                            .waitFor(() => expect(prompt.isOpen).toBe(true))
                            .then(() => {
                                guard.resolve(false);
                                return vi.waitFor(() => expect(location.pathname).toBe('/en'));
                            });
                    })
                    .then(() => {
                        expect(prompt.isOpen).toBe(true);
                        requiresReauth = false;
                        prompt.resolveStepUp();
                        return expect(pending).resolves.toEqual({ orderId: 'o1' });
                    })
                    .then(() => {
                        expect(toasts()).toEqual([]);
                    });
            })
        ));
});

describe('the password question after a move that stays on the page', () => {
    it.each([
        ['language', '/it/notes'],
        ['filter', '/en/notes?page=2'],
        ['anchor', '/en/notes#list']
    ])('still asks after a change of %s', (_what, address) =>
        onNotes().then(({ router, prompt, send }) => {
            const { pending } = send();

            return vi
                .waitFor(() => expect(requests).toBe(1))
                .then(() => router.push(address))
                .then(() => {
                    answer.resolve(undefined);
                    return vi.waitFor(() => expect(prompt.isOpen).toBe(true));
                })
                .then(() => {
                    requiresReauth = false;
                    prompt.resolveStepUp();
                    return expect(pending).resolves.toEqual({ orderId: 'o1' });
                })
                .then(() => {
                    expect(toasts()).toEqual([]);
                });
        })
    );
});
