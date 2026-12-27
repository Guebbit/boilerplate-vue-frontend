/**
 * The `REAUTH_REQUIRED` step-up flow, driven through the real interceptor chain — the same
 * MSW-against-a-real-server approach every interceptor spec uses, and for the same reason: a
 * broken park-and-retry does not throw, it just leaves a request hanging or an old-password
 * request going through un-stepped-up.
 *
 * The reauth dialog is not mounted here — this is a unit test of the
 * INTERCEPTOR's park/replay mechanics, so the dialog's outcome is driven directly through
 * `useReauthPromptStore()`, exactly as the real component would call it.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { installInterceptors } from '../../../support/unit/install-interceptors.ts';
import { http, HttpResponse } from 'msw';
import { server } from '../../../support/unit/msw-server.ts';
import { createPinia, setActivePinia } from 'pinia';
import { useReauthPromptStore } from '@/infrastructure/http/reauth-prompt.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { aProblem } from '../../../support/unit/fixtures.ts';

/** Origin of the stub API. */
const API = 'https://api.test';

/** One request the stub server saw: its route and the authorization it carried. */
interface LoggedRequest {
    route: string;
    authorization?: string;
}

/** How the protected route should answer. Reset before every case. */
interface Scenario {
    /** Whether `/checkout` still demands a fresh session. Flipped to `false` mid-test to simulate a successful reauth having rotated the session server-side. */
    requiresReauth: boolean;
    /** When set, `/checkout` waits for it before answering: a challenge still on the wire. */
    hold?: Promise<undefined>;
    /** When set, the replay (the second `/checkout` call) fails with this status instead of answering. */
    replayStatus?: number;
}

/** Every request the stub server has seen, in order. */
let requestLog: LoggedRequest[] = [];

/** How the stub server answers the next requests. */
let scenario: Scenario = { requiresReauth: true };

/** What the next `REAUTH_REQUIRED` 401 asks beyond recency, as `details.methods`. */
let demandedMethods: string[] | undefined;

/** The `REAUTH_REQUIRED` problem `requireFreshAuth` actually answers. */
const reauthProblem = () =>
    aProblem(401, [
        {
            code: 'REAUTH_REQUIRED',
            message: 'Fresh authentication required',
            details: { maxAge: 300, ...(demandedMethods && { methods: demandedMethods }) }
        }
    ]);

/** A `REAUTH_REQUIRED` 401, matching what `requireFreshAuth` actually answers. */
const reauthRequired = () => HttpResponse.json(reauthProblem(), { status: 401 });

/** This file's stub endpoints, registered on the shared MSW server before each test. */
const handlers = [
    http.post(`${API}/checkout`, ({ request }) => {
        const authorization = request.headers.get('authorization') ?? undefined;
        requestLog.push({ route: 'POST /checkout', authorization });
        const isReplay = requestLog.filter((r) => r.route === 'POST /checkout').length > 1;
        const answer = () => {
            if (isReplay && scenario.replayStatus)
                return HttpResponse.json(
                    aProblem(scenario.replayStatus, [
                        { code: 'REPLAY_FAILED', message: 'no', details: { field: 'email' } }
                    ]),
                    { status: scenario.replayStatus }
                );
            return scenario.requiresReauth
                ? reauthRequired()
                : HttpResponse.json({ orderId: 'o1' });
        };
        return scenario.hold ? scenario.hold.then(answer) : answer();
    }),
    // A route that refuses everyone with a plain 401: nothing to step up, nothing to refresh.
    http.get(`${API}/orders`, () => {
        requestLog.push({ route: 'GET /orders' });
        return HttpResponse.json(aProblem(401, [{ code: 'UNAUTHORIZED', message: 'no' }]), {
            status: 401
        });
    }),
    // A file export: the success is bytes, the refusal is problem JSON the client reads as a Blob.
    http.get(`${API}/export`, () => {
        requestLog.push({ route: 'GET /export' });
        return scenario.requiresReauth
            ? new HttpResponse(JSON.stringify(reauthProblem()), {
                  status: 401,
                  headers: { 'content-type': 'application/problem+json' }
              })
            : new HttpResponse('a,b', { headers: { 'content-type': 'text/csv' } });
    })
];

/** The credential {@link registerAdminKeyCredential} registered on the freshly loaded module. */
let heldCredential: { hasSession: () => boolean } | undefined;

/**
 * Registers the admin key's credential on the freshly loaded session module and signs a key in:
 * the held-session case is about how its `onUnauthorized` answers a 401 the step-up must catch first.
 *
 * @param http - what {@link loadHttp} resolved with, passed through
 * @returns A promise resolving with `http` once the credential is registered.
 */
const registerAdminKeyCredential = <T>(http: T) =>
    Promise.all([
        import('@/infrastructure/session.ts'),
        import('@/modules/admin-key/module.ts'),
        import('@/modules/admin-key/session.ts')
    ]).then(([{ registerSessionCredential }, { default: adminKeyModule }, { signInWithKey }]) => {
        registerSessionCredential(adminKeyModule.session);
        signInWithKey('a-key');
        heldCredential = adminKeyModule.session;
        return http;
    });

/** Loads a fresh copy of the http module, pointed at the stub API. */
const loadHttp = () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', API);
    return import('@/infrastructure/http').then((http) => installInterceptors().then(() => http));
};

/** The routes requested so far, in order. */
const routes = () => requestLog.map(({ route }) => route);

/** How many times the checkout route was requested. */
const timesRequested = () => requestLog.filter((r) => r.route === 'POST /checkout').length;

/**
 * Waits until the step-up prompt is open — the interceptor's `requestStepUp()` runs after at
 * least one microtask past the mocked 401, so a bare `Promise.resolve().then()` is not reliably
 * late enough.
 *
 * @returns A promise resolving once `useReauthPromptStore().isOpen` is `true`.
 */
const waitForPrompt = () => vi.waitFor(() => expect(useReauthPromptStore().isOpen).toBe(true));

beforeEach(() => {
    server.use(...handlers);
    setActivePinia(createPinia());
    requestLog = [];
    scenario = { requiresReauth: true };
    demandedMethods = undefined;
});

describe('the REAUTH_REQUIRED step-up flow', () => {
    it('parks the request, opens the prompt, and replays once it resolves', () => {
        // The session is "fresh" again by the time the dialog resolves — a real reauth rotated it.
        return loadHttp().then(({ orvalMutator }) => {
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt()
                .then(() => {
                    scenario.requiresReauth = false;
                    useReauthPromptStore().resolveStepUp();
                    return pending;
                })
                .then(() => {
                    expect(routes()).toEqual(['POST /checkout', 'POST /checkout']);
                    expect(useReauthPromptStore().isOpen).toBe(false);
                });
        });
    });

    it('reads a REAUTH_REQUIRED body that arrives as a Blob, and replays the download', () =>
        loadHttp().then(({ orvalMutator }) => {
            // The exports (`exportOrders`, `/account/export/file`) ask for a blob, so axios does not parse.
            const pending = orvalMutator({ url: '/export', method: 'GET', responseType: 'blob' });

            return waitForPrompt()
                .then(() => {
                    scenario.requiresReauth = false;
                    useReauthPromptStore().resolveStepUp();
                    return pending;
                })
                .then(() => {
                    expect(routes()).toEqual(['GET /export', 'GET /export']);
                });
        }));

    it('opens the prompt with the proofs the 401 asked for beyond recency', () => {
        demandedMethods = ['otp'];

        return loadHttp().then(({ orvalMutator }) => {
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt().then(() => {
                expect(useReauthPromptStore().requiredMethods).toEqual(['otp']);
                scenario.requiresReauth = false;
                useReauthPromptStore().resolveStepUp();
                return pending;
            });
        });
    });

    it('asks for nothing beyond recency when the 401 names no methods', () =>
        loadHttp().then(({ orvalMutator }) => {
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt().then(() => {
                expect(useReauthPromptStore().requiredMethods).toEqual([]);
                scenario.requiresReauth = false;
                useReauthPromptStore().resolveStepUp();
                return pending;
            });
        }));

    it('asks for nothing while no prompt is open', () => {
        expect(useReauthPromptStore().isOpen).toBe(false);
        expect(useReauthPromptStore().requiredMethods).toEqual([]);
    });

    it('shares one prompt between two REAUTH_REQUIRED 401s that arrive together', () =>
        loadHttp().then(({ orvalMutator }) => {
            const first = orvalMutator({ url: '/checkout', method: 'POST', data: {} });
            const second = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt()
                .then(() => {
                    scenario.requiresReauth = false;
                    useReauthPromptStore().resolveStepUp();
                    return Promise.all([first, second]);
                })
                .then(() => {
                    // Two calls in, one prompt, both replayed: four requests total, never a fifth.
                    expect(timesRequested()).toBe(4);
                });
        }));

    it('rejects the parked request when the prompt is canceled', () =>
        loadHttp().then(({ orvalMutator }) => {
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt()
                .then(() => {
                    useReauthPromptStore().rejectStepUp(new Error('REAUTH_CANCELED'));
                    return expect(pending).rejects.toMatchObject({
                        errors: [{ code: 'REAUTH_REQUIRED' }]
                    });
                })
                .then(() => {
                    // Never replayed: the visitor walked away instead of proving their password.
                    expect(timesRequested()).toBe(1);
                });
        }));

    /**
     * The person proved who they are; the write then failed for its OWN reason. That reason, not
     * the old "re-authenticate" 401, is what the caller must see.
     */
    it.each([422, 503])("rejects with the replay's own %i, not the old REAUTH_REQUIRED", (status) =>
        loadHttp().then(({ orvalMutator }) => {
            scenario.replayStatus = status;
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt()
                .then(() => {
                    useReauthPromptStore().resolveStepUp();
                    return expect(pending).rejects.toMatchObject({
                        status,
                        errors: [{ code: 'REPLAY_FAILED', field: 'email' }]
                    });
                })
                .then(() => {
                    expect(timesRequested()).toBe(2);
                });
        })
    );

    it('does not retry a second time when the replay still demands a fresh session', () =>
        loadHttp().then(({ orvalMutator }) => {
            // requiresReauth stays true — the replay 401s again too.
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt()
                .then(() => {
                    useReauthPromptStore().resolveStepUp();
                    return expect(pending).rejects.toMatchObject({
                        errors: [{ code: 'REAUTH_REQUIRED' }]
                    });
                })
                .then(() => {
                    // `_steppedUp` on the replay stops a second prompt from opening.
                    expect(timesRequested()).toBe(2);
                });
        }));
});

/**
 * With no module declaring a session credential the app is a guest everywhere: a 401 that is not a
 * step-up has nothing to refresh, so it is rejected as it is.
 */
describe('a plain 401 with no session credential registered', () => {
    it('is rejected without a refresh request', () =>
        loadHttp().then(({ orvalMutator }) =>
            expect(orvalMutator({ url: '/orders', method: 'GET' }))
                .rejects.toMatchObject({
                    status: 401
                })
                .then(() => {
                    expect(routes()).toEqual(['GET /orders']);
                })
        ));
});

/**
 * The admin key answers every other 401 by dropping the key (there is nothing to refresh), so a
 * `REAUTH_REQUIRED` must be caught first: the session is still good, it is only not fresh.
 */
describe('the step-up flow with a held session', () => {
    it('prompts and replays rather than ending the held session, with the key on both tries', () => {
        const session = useSessionStore();

        return loadHttp()
            .then(registerAdminKeyCredential)
            .then(({ orvalMutator }) => {
                const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

                return waitForPrompt()
                    .then(() => {
                        expect(heldCredential?.hasSession()).toBe(true);
                        scenario.requiresReauth = false;
                        useReauthPromptStore().resolveStepUp();
                        return pending;
                    })
                    .then(() => {
                        expect(routes()).toEqual(['POST /checkout', 'POST /checkout']);
                        expect(requestLog.map(({ authorization }) => authorization)).toEqual([
                            'Bearer a-key',
                            'Bearer a-key'
                        ]);
                        expect(heldCredential?.hasSession()).toBe(true);
                        expect(session.expiredSignal).toBe(0);
                    });
            });
    });
});

/**
 * Holds the next `/checkout` answers until the returned function runs: a challenge still on the wire.
 *
 * @returns the function that lets the held answers go
 */
const holdCheckout = () => {
    const gate = Promise.withResolvers<undefined>();
    scenario.hold = gate.promise;
    return () => {
        gate.resolve(undefined);
    };
};

/** The person whose request is parked or on the wire. */
const A = { id: 'A', email: 'a@x.test' };

/** The person who takes over from {@link A}. */
const B = { id: 'B', email: 'b@x.test' };

/**
 * A request stamped for one person, answered under another: the prompt belongs to whoever asked,
 * and a challenge that arrives once they are gone is nobody's to answer.
 */
describe('the step-up flow when the person changes', () => {
    it('answers a parked request with its own 401 when its person leaves, and closes the prompt', () => {
        useSessionStore().setViewer(A);

        return loadHttp().then(({ orvalMutator }) => {
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt()
                .then(() => {
                    useSessionStore().setViewer(undefined);
                    return expect(pending).rejects.toMatchObject({
                        errors: [{ code: 'REAUTH_REQUIRED' }]
                    });
                })
                .then(() => {
                    expect(useReauthPromptStore().isOpen).toBe(false);
                    expect(timesRequested()).toBe(1);
                });
        });
    });

    it("opens a NEW prompt for the next person's own challenge and replays only their request", () => {
        useSessionStore().setViewer(A);

        return loadHttp().then(({ orvalMutator }) => {
            const asA = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt()
                .then(() => {
                    useSessionStore().setViewer(B);
                    return expect(asA).rejects.toMatchObject({ status: 401 });
                })
                .then(() => {
                    expect(useReauthPromptStore().isOpen).toBe(false);
                    const asB = orvalMutator({ url: '/checkout', method: 'POST', data: {} });
                    return waitForPrompt().then(() => {
                        scenario.requiresReauth = false;
                        useReauthPromptStore().resolveStepUp();
                        return asB;
                    });
                })
                .then(() => {
                    // A's one request, B's request and B's replay: nothing of A's went again.
                    expect(timesRequested()).toBe(3);
                });
        });
    });

    it('leaves the prompt open when the same person is set again', () => {
        useSessionStore().setViewer(A);

        return loadHttp().then(({ orvalMutator }) => {
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt().then(() => {
                useSessionStore().setViewer({ ...A, role: 'manager' });
                return Promise.resolve().then(() => {
                    expect(useReauthPromptStore().isOpen).toBe(true);
                    scenario.requiresReauth = false;
                    useReauthPromptStore().resolveStepUp();
                    return pending;
                });
            });
        });
    });

    it("does not replay the first person's request when the prompt is resolved in the same tick as the switch", () => {
        useSessionStore().setViewer(A);

        return loadHttp().then(({ orvalMutator }) => {
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return waitForPrompt().then(() => {
                // The viewer watcher has not run yet when B's proof resolves the prompt.
                useSessionStore().setViewer(B);
                scenario.requiresReauth = false;
                useReauthPromptStore().resolveStepUp();
                return expect(pending)
                    .rejects.toMatchObject({ errors: [{ code: 'REAUTH_REQUIRED' }] })
                    .then(() => {
                        expect(timesRequested()).toBe(1);
                    });
            });
        });
    });

    it.each([
        ['another person', B],
        ['nobody', undefined]
    ])('opens no prompt for a challenge that arrives once %s is signed in', (_who, next) => {
        useSessionStore().setViewer(A);
        const release = holdCheckout();

        return loadHttp().then(({ orvalMutator }) => {
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            // The request interceptor stamps asynchronously: switch once the request is at the server.
            return vi
                .waitFor(() => expect(timesRequested()).toBe(1))
                .then(() => {
                    useSessionStore().setViewer(next);
                    release();
                    return expect(pending).rejects.toMatchObject({ status: 401 });
                })
                .then(() => {
                    expect(useReauthPromptStore().isOpen).toBe(false);
                    expect(timesRequested()).toBe(1);
                });
        });
    });

    it('opens nothing when the next person signs in after the held challenge was refused', () => {
        useSessionStore().setViewer(A);
        const release = holdCheckout();

        return loadHttp().then(({ orvalMutator }) => {
            const pending = orvalMutator({ url: '/checkout', method: 'POST', data: {} });

            return vi
                .waitFor(() => expect(timesRequested()).toBe(1))
                .then(() => {
                    useSessionStore().setViewer(undefined);
                    release();
                    return expect(pending).rejects.toMatchObject({ status: 401 });
                })
                .then(() => {
                    useSessionStore().setViewer(B);
                    expect(useReauthPromptStore().isOpen).toBe(false);
                });
        });
    });
});

/** What the person reads when a step is dropped because they left its page. */
const PAGE_LEFT =
    'You left the page before confirming it was you. The step that needed it was not done.';

/**
 * A fresh http module, the English dictionary and `leavePage`, what the router does on a change of
 * page, all loaded after the module reset.
 */
const loadHttpInEnglish = () =>
    loadHttp().then((loaded) =>
        Promise.all([import('@/i18n'), import('@/infrastructure/http/interceptors.ts')]).then(
            ([{ loadLocale }, { countPageChange }]) =>
                loadLocale('en').then(() => ({ ...loaded, leavePage: countPageChange }))
        )
    );

/** Every toast shown so far. */
const toasts = () => useNotificationsStore().messages.map(({ message }) => message);

/** Sends the protected write. */
const sendCheckout = <T>(orvalMutator: (config: object) => Promise<T>) =>
    orvalMutator({ url: '/checkout', method: 'POST', data: {} });

/**
 * The question belongs to the page that asked: once the person has moved on, nothing is asked,
 * nothing is sent again, and they are told once that the step was not done.
 */
describe('the step-up flow when the page changes', () => {
    it('asks nothing for a challenge that arrives on another page', () => {
        const release = holdCheckout();

        return loadHttpInEnglish().then(({ orvalMutator, leavePage }) => {
            const pending = sendCheckout(orvalMutator);

            return vi
                .waitFor(() => expect(timesRequested()).toBe(1))
                .then(() => {
                    leavePage();
                    release();
                    return expect(pending).rejects.toMatchObject({
                        status: 401,
                        errors: [{ code: 'REAUTH_REQUIRED' }],
                        pageLeft: true
                    });
                })
                .then(() => {
                    expect(useReauthPromptStore().isOpen).toBe(false);
                    expect(timesRequested()).toBe(1);
                    expect(toasts()).toEqual([PAGE_LEFT]);
                });
        });
    });

    it('says it once for two requests whose question the page change closed', () =>
        loadHttpInEnglish().then(({ orvalMutator, leavePage }) => {
            const first = sendCheckout(orvalMutator);
            const second = sendCheckout(orvalMutator);

            return waitForPrompt()
                .then(() => vi.waitFor(() => expect(timesRequested()).toBe(2)))
                .then(() => {
                    leavePage();
                    useReauthPromptStore().rejectStepUp(new Error('REAUTH_PAGE_CHANGED'));
                    return Promise.all([
                        expect(first).rejects.toMatchObject({ pageLeft: true }),
                        expect(second).rejects.toMatchObject({ pageLeft: true })
                    ]);
                })
                .then(() => {
                    expect(toasts()).toEqual([PAGE_LEFT]);
                });
        }));

    it('does not send the request again when the page changed before the answer was given', () =>
        loadHttpInEnglish().then(({ orvalMutator, leavePage }) => {
            const pending = sendCheckout(orvalMutator);

            return waitForPrompt()
                .then(() => {
                    leavePage();
                    scenario.requiresReauth = false;
                    useReauthPromptStore().resolveStepUp();
                    return expect(pending).rejects.toMatchObject({ pageLeft: true });
                })
                .then(() => {
                    expect(timesRequested()).toBe(1);
                });
        }));

    it('says nothing about the page when the person closed the question themselves', () =>
        loadHttpInEnglish().then(({ orvalMutator }) => {
            const pending = sendCheckout(orvalMutator);

            return waitForPrompt()
                .then(() => {
                    useReauthPromptStore().rejectStepUp(new Error('REAUTH_CANCELED'));
                    return expect(pending).rejects.not.toHaveProperty('pageLeft');
                })
                .then(() => {
                    expect(toasts()).toEqual([]);
                });
        }));

    it('says nothing to whoever comes next when the person left with the page', () => {
        useSessionStore().setViewer(A);

        return loadHttpInEnglish().then(({ orvalMutator, leavePage }) => {
            const pending = sendCheckout(orvalMutator);

            return waitForPrompt()
                .then(() => {
                    leavePage();
                    useSessionStore().setViewer(undefined);
                    return expect(pending).rejects.not.toHaveProperty('pageLeft');
                })
                .then(() => {
                    expect(toasts()).toEqual([]);
                });
        });
    });
});
