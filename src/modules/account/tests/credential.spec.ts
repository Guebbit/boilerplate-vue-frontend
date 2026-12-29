/**
 * The credential store — `src/modules/account/stores/credential.ts`: the token or cookie that proves
 * a session, its refresh, the viewer read, cross-tab sync and every way a session ends. The core
 * store (`viewer`, the rules, `isAuth`) is real too: `isAuth` derives from a held session AND a
 * viewer, and stubbing it would test the stub. Only `@api` is mocked, at the network boundary.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { Mock } from 'vitest';
import { watch } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import * as schemas from '@api/schemas';
import { contractBody } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import type { AccountView } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { anAccount } from '../../../../tests/support/unit/fixtures-account.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { configAnswer } from '../../../../tests/support/unit/config-answer.ts';
import { resetConfig } from '@/infrastructure/config.ts';
import { knownEtag, onEtagResponse } from '@/infrastructure/http/etag.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import type { AxiosResponse } from 'axios';
import { deleteCookie, setCookie } from '@guebbit/js-toolkit';
import { wireSessionCredential } from '../../../../tests/support/unit/fake-session.ts';

/** `GET /account`'s answer carrying exactly the given tenant rules, proven against the contract. */
const viewOf = (tenant: unknown[], overrides: Parameters<typeof anAccount>[0] = {}) =>
    contractBody<AccountView>(
        schemas.GetAccountResponse,
        accountView(anAccount({ role: 'customer', ...overrides }), tenant)
    );

/**
 * `vi.fn()` deliberately left untyped: these mocks return partial, case-by-case fixture shapes
 * the real generated envelope types would refuse, and that looseness is the point of a mock.
 */
/** Stub for the account API's `getAccount`. */
const getAccountMock = vi.fn();

/** Stub for the token refresh call. */
const refreshTokenMock = vi.fn();

/** Stub for `GET /config`, the public config the session mode is read from. */
const getConfigMock = vi.fn();

/** Stub for logout. */
const logoutMock = vi.fn();

/** Stub for logout-everywhere. */
const logoutAllMock = vi.fn();

/**
 * Every arrow below forwards to a deliberately untyped `vi.fn()` (see above), so each return is
 * `any` — one disable per line rather than retyping the mocks against the full generated
 * envelope shapes these fixtures intentionally only build part of.
 */
vi.mock('@api', () => ({
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn(), see above
    getAccount: (options?: unknown) => getAccountMock(options),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn(), see above
    getConfig: () => getConfigMock(),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn(), see above
    refreshToken: (options?: unknown) => refreshTokenMock(options),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn(), see above
    logout: () => logoutMock(),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- deliberately untyped vi.fn(), see above
    logoutAll: () => logoutAllMock(),
    // The "still there?" answer; a customer's names no timeout.
    touchSession: () => Promise.resolve({ lastActiveAt: new Date().toISOString() })
}));

/** The stores under test, imported after the mocks are in place. */
const { useSessionStore } = await import('@/infrastructure/session.ts');

const { useCredentialStore } = await import('../stores/credential.ts');

const { useAnalyticsConsentStore } = await import('@/infrastructure/analytics-consent.ts');

const { useObservabilityStore } = await import('@/infrastructure/observability/store.ts');

/** The module whose credential the core consults, wired the way the app does. */
const { default: accountModule } = await import('../module.ts');

wireSessionCredential(accountModule.session);

/**
 * A token AND a viewer, which is what `isAuth` actually requires.
 *
 * @returns The credential store, which holds the token.
 */
const signedIn = () => {
    const store = useCredentialStore();
    useCredentialStore().setAccessToken('token');
    useSessionStore().setViewer({ id: '1', email: 'a@b.c', role: 'customer' });
    return store;
};

beforeEach(() => {
    setActivePinia(createPinia());
    resetConfig();
    vi.clearAllMocks();
    getAccountMock.mockResolvedValue(viewOf([]));
    logoutMock.mockResolvedValue(undefined);
    logoutAllMock.mockResolvedValue(undefined);
});

/** Every cookie this store touches, as a plain map — jsdom keeps `document.cookie` real. */
const cookieJar = () =>
    Object.fromEntries(
        document.cookie
            .split('; ')
            .filter(Boolean)
            .map((pair) => pair.split('=') as [string, string])
    );

describe('setAccessToken — the rememberMe marker, with the __Host-isAuth hint left to the backend', () => {
    beforeEach(() => {
        /**
         * Tests earlier in this file call `signedIn()`, which sets these cookies as a side
         * effect; jsdom keeps `document.cookie` for the whole file, not per test. Cleared through
         * the store's own method, like production code, rather than a raw assignment.
         */
        useCredentialStore().clearSession();
    });

    it('writes no __Host-isAuth cookie of its own: the backend sets it beside the session cookie', () => {
        useCredentialStore().setAccessToken('token', true);

        expect(cookieJar()['__Host-isAuth']).toBeUndefined();
    });

    it('sets no marker when remember was not chosen', () => {
        useCredentialStore().setAccessToken('token', false);

        expect(cookieJar().rememberMe).toBeUndefined();
    });

    it('sets the marker when remember was chosen', () => {
        useCredentialStore().setAccessToken('token', true);

        expect(cookieJar().rememberMe).toBe('true');
    });

    it("lasts as long as the server's longest tier", () => {
        useCredentialStore().lifetimes = {
            lifetimeSeconds: { short: 86_400, medium: 604_800, long: 1_209_600 }
        };
        const cookieWrites: string[] = [];
        const setter = vi.spyOn(document, 'cookie', 'set').mockImplementation((value) => {
            cookieWrites.push(value);
        });

        useCredentialStore().setAccessToken('token', true);
        setter.mockRestore();

        const expires = /expires=([^;]+)/.exec(cookieWrites.join(';'))?.[1] ?? '';
        const days = (new Date(expires).getTime() - Date.now()) / 86_400_000;
        expect(Math.round(days)).toBe(14);
    });

    it('keeps the marker across a refresh that does not pass `remember`', () => {
        useCredentialStore().setAccessToken('token', true);

        useCredentialStore().setAccessToken('refreshed-token');

        expect(cookieJar().rememberMe).toBe('true');
    });

    it('does not start a rememberMe marker for a login that never opts in', () => {
        useCredentialStore().setAccessToken('token', true);

        useCredentialStore().setAccessToken('token-again', false);

        expect(cookieJar().rememberMe).toBeUndefined();
    });

    /*
     * A raw `document.cookie` read returns names and values only, so it cannot tell us whether the
     * app asked for `Secure`. Spying on the underlying setter, forwarded to the real one so the jar
     * itself is unaffected, is what lets these two see the literal string.
     */
    describe('the Secure attribute follows the page scheme', () => {
        const nativeSetter = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie')!.set!;
        /**
         * `vi.spyOn`'s bare `ReturnType` picks the wrong overload for a "set" accessor spy —
         * named explicitly against the "set" overload's own `Mock<(arg: T[G]) => void>` shape.
         */
        let setterSpy: Mock<(value: string) => void>;

        beforeEach(() => {
            setterSpy = vi.spyOn(Document.prototype, 'cookie', 'set').mockImplementation(function (
                this: Document,
                value: string
            ) {
                nativeSetter.call(this, value);
            });
        });

        afterEach(() => {
            setterSpy.mockRestore();
        });

        const cookiesWritten = (): string[] =>
            setterSpy.mock.calls.map(([value]: [string]) => value);

        it('is appended over https', () => {
            vi.stubGlobal('location', { protocol: 'https:' });

            useCredentialStore().setAccessToken('token', true);

            expect(cookiesWritten().some((value) => /; secure/i.test(value))).toBe(true);
        });

        it('is absent over plain http', () => {
            vi.stubGlobal('location', { protocol: 'http:' });

            useCredentialStore().setAccessToken('token', true);

            expect(cookiesWritten().some((value) => /; secure/i.test(value))).toBe(false);
        });
    });
});

describe('loadViewer', () => {
    /**
     * `thumbnailUrl` rides alongside `imageUrl` on the account payload — the shell's avatar is the
     * one place outside `account` itself that reads either, so a projection that dropped it would
     * silently fall back to loading the full image for every navigation-bar avatar.
     */
    it('carries thumbnailUrl into the viewer projection', () => {
        getAccountMock.mockResolvedValue(
            viewOf([], {
                role: 'customer',
                imageUrl: '/images/abc.png',
                thumbnailUrl: '/images/thumbs/v1/abc.webp'
            })
        );

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                expect(useSessionStore().viewer?.imageUrl).toBe('/images/abc.png');
                expect(useSessionStore().viewer?.thumbnailUrl).toBe('/images/thumbs/v1/abc.webp');
            });
    });

    it('leaves thumbnailUrl undefined for an account with none', () => {
        getAccountMock.mockResolvedValue(
            viewOf([], { role: 'customer', imageUrl: '/images/abc.png' })
        );

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                expect(useSessionStore().viewer?.thumbnailUrl).toBeUndefined();
            });
    });

    /**
     * The verification banner keys on this, not on a shop permission — a platform-only
     * operator with no shop subject at all must still be told their address is unproven.
     */
    it('projects verified true once verifiedAt is set', () => {
        getAccountMock.mockResolvedValue(
            viewOf([], { role: 'customer', verifiedAt: '2026-01-01T00:00:00.000Z' })
        );

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                expect(useSessionStore().viewer?.verified).toBe(true);
            });
    });

    it('projects the lock date of an unconfirmed address', () => {
        const unverifiedLockAt = '2030-01-08T00:00:00.000Z';
        getAccountMock.mockResolvedValue(
            contractBody<AccountView>(
                schemas.GetAccountResponse,
                accountView({ ...anAccount(), unverifiedLockAt }, [])
            )
        );

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                expect(useSessionStore().viewer?.unverifiedLockAt).toBe(unverifiedLockAt);
            });
    });

    it('projects verified false while verifiedAt is absent', () => {
        getAccountMock.mockResolvedValue(viewOf([], { role: 'customer' }));

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                expect(useSessionStore().viewer?.verified).toBe(false);
            });
    });

    /*
     * The reload case, and the reason the fetch sits beside `setViewer` rather than in the account
     * store: a page load restores the session through this path alone, and a viewer whose rules
     * never arrived is a screen that hides every control its visitor is entitled to.
     */
    it('takes the rules that go with the viewer from the same answer, not just the projection', () => {
        getAccountMock.mockResolvedValue(viewOf([['delete', 'Locale']], { role: 'admin' }));
        useCredentialStore().setAccessToken('token');

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                expect(useSessionStore().tenantAbility.can('delete', 'Locale')).toBe(true);
                expect(useSessionStore().can('delete', 'Locale')).toBe(true);
                expect(getAccountMock).toHaveBeenCalledOnce();
            });
    });

    /**
     * `ban` is an action beyond CRUD `can` accepts — its own rule on `User`, and
     * nowhere else, see `PermissionAction`'s own docblock.
     */
    it('answers a non-CRUD ability the same way it answers a CRUD one', () => {
        getAccountMock.mockResolvedValue(viewOf([['ban', 'User']]));
        useCredentialStore().setAccessToken('token');

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                expect(useSessionStore().can('ban', 'User')).toBe(true);
            });
    });

    /**
     * The staff action is its own rule: an own-rows `read` answers `can('read')` and not
     * `can('readAll')`, and the staff `readAll` arrives with the `read` it implies, which the
     * server emits beside it.
     */
    it.each([
        [
            'an own-rows read answers read, not readAll',
            [['read', 'Note', { userId: 'u1', tenantId: 't1' }]],
            { read: true, readAll: false }
        ],
        [
            'a staff readAll (with its implied read) answers both',
            [
                ['readAll', 'Note', { tenantId: 't1' }],
                ['read', 'Note', { tenantId: 't1' }]
            ],
            { read: true, readAll: true }
        ],
        ['no rule at all', [], { read: false, readAll: false }]
    ] as const)('staff action: %s', (_name, rules, expected) => {
        signedIn();
        useSessionStore().setAbilities({ tenant: rules.map((rule) => [...rule]), platform: [] });

        expect({
            read: useSessionStore().can('read', 'Note'),
            readAll: useSessionStore().can('readAll', 'Note')
        }).toEqual(expected);
    });

    it('keeps the roles the caller may grant, and empties them with the rest of the abilities', () => {
        useSessionStore().setAbilities({ tenant: [], platform: [], grantableRoles: ['customer'] });
        expect(useSessionStore().grantableRoles).toEqual(['customer']);

        useSessionStore().setAbilities();
        expect(useSessionStore().grantableRoles).toEqual([]);
    });
});

/**
 * Keeps `GET /account` in flight.
 *
 * @returns The function that lets it answer.
 */
const holdAccountRead = () => {
    const { promise, resolve } = Promise.withResolvers<AccountView>();
    getAccountMock.mockReturnValue(promise);
    return resolve;
};

/*
 * A reload, an outside sign-in and another tab's login run `loadViewer` and nothing else: the
 * account's statistics answer has to arrive with it.
 */
describe('loadViewer and the statistics answer', () => {
    beforeEach(() => {
        deleteCookie('analyticsConsent');
    });

    afterEach(() => deleteCookie('analyticsConsent'));

    it("knows the account's no, and tells the trackers", () => {
        setCookie('analyticsConsent', 'granted', { path: '/' });
        getAccountMock.mockResolvedValue(viewOf([], { analyticsConsent: false }));
        const umami = vi.spyOn(useObservabilityStore(), 'setUmamiConsent').mockReturnValue(false);
        useCredentialStore().setAccessToken('token');

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                expect(useAnalyticsConsentStore().effective).toBe('denied');
                expect(umami).toHaveBeenLastCalledWith(false);
            });
    });

    it('knows an account that never answered, so a guest yes does not speak for it', () => {
        setCookie('analyticsConsent', 'granted', { path: '/' });
        useCredentialStore().setAccessToken('token');

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                expect(useAnalyticsConsentStore().accountRead).toBe(true);
                expect(useAnalyticsConsentStore().effective).toBe('unknown');
            });
    });

    it('drops an answer that lands after a sign-out', () => {
        const release = holdAccountRead();
        useCredentialStore().setAccessToken('token');

        const read = useCredentialStore().loadViewer();
        useCredentialStore().clearSession();
        release(viewOf([], { analyticsConsent: false }));

        return read.then(() => {
            expect(useAnalyticsConsentStore().accountRead).toBe(false);
        });
    });

    it("forgets the account's answer when the session ends, however it ends", () => {
        getAccountMock.mockResolvedValue(viewOf([], { analyticsConsent: false }));
        useCredentialStore().setAccessToken('token');

        return useCredentialStore()
            .loadViewer()
            .then(() => {
                useCredentialStore().clearSession();

                expect(useAnalyticsConsentStore().accountRead).toBe(false);
                expect(useAnalyticsConsentStore().effective).toBe('unknown');
            });
    });
});

describe('restore and the statistics question', () => {
    beforeEach(() => {
        deleteCookie('analyticsConsent');
        answerMode('jwt');
        refreshTokenMock.mockResolvedValue({ token: 'restored' });
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
    });

    it("waits for the account's read before it asks", () => {
        const release = holdAccountRead();

        const restored = useCredentialStore().restore();

        expect(useAnalyticsConsentStore().promptOpen).toBe(false);
        return vi
            .waitFor(() => expect(getAccountMock).toHaveBeenCalled())
            .then(() => {
                expect(useAnalyticsConsentStore().promptOpen).toBe(false);
                release(viewOf([]));
                return restored;
            })
            .then(() => {
                expect(useAnalyticsConsentStore().promptOpen).toBe(true);
            });
    });

    it('asks as a guest once the session turns out to be dead', () => {
        refreshTokenMock.mockRejectedValue({ response: { status: 401 } });

        return useCredentialStore()
            .restore()
            .then(() => {
                expect(useAnalyticsConsentStore().promptOpen).toBe(true);
            });
    });
});

/**
 * local state must go whether or not the server call succeeds. A network error, a 5xx, the
 * D16 503, or a 429 must never leave the visitor believing they logged out while the access
 * token, viewer and `__Host-isAuth` cookie are all still live.
 */
describe.each(['logout', 'logoutAll'] as const)('%s fails open', (method) => {
    it('clears local state even when the API call rejects', () => {
        const mock = method === 'logout' ? logoutMock : logoutAllMock;
        mock.mockRejectedValue(new Error('network error'));
        const store = signedIn();

        return (store[method]() as Promise<unknown>)
            .catch(() => undefined)
            .then(() => {
                expect(useSessionStore().isAuth).toBe(false);
                expect(useCredentialStore().accessToken).toBeUndefined();
                expect(cookieJar()['__Host-isAuth']).toBeUndefined();
            });
    });

    it('tells the shell the server did not confirm it, before the viewer goes, until the next sign-in', () => {
        const mock = method === 'logout' ? logoutMock : logoutAllMock;
        mock.mockRejectedValue(new Error('network error'));
        const store = signedIn();
        const session = useSessionStore();
        const seen: boolean[] = [];
        watch(
            () => session.viewer?.id,
            () => {
                seen.push(session.unconfirmedEnd);
            },
            { flush: 'sync' }
        );

        return (store[method]() as Promise<unknown>)
            .catch(() => undefined)
            .then(() => {
                session.setViewer({ id: 'next', email: 'b@b.c' });
                expect(seen).toEqual([true, false]);
            });
    });

    it('still rejects with the original error, so a caller can report the failure', () => {
        const mock = method === 'logout' ? logoutMock : logoutAllMock;
        const error = new Error('network error');
        mock.mockRejectedValue(error);

        return expect(signedIn()[method]()).rejects.toBe(error);
    });

    it('resolves, and clears local state, when the API call succeeds', () => {
        const mock = method === 'logout' ? logoutMock : logoutAllMock;
        mock.mockResolvedValue(undefined);
        const store = signedIn();

        return (store[method]() as Promise<unknown>).then(() => {
            expect(useSessionStore().isAuth).toBe(false);
            expect(useSessionStore().unconfirmedEnd).toBe(false);
        });
    });
});

describe("a sign-out from every device that is not this session's end", () => {
    it('changes nothing when the password question is closed', async () => {
        const closed = aProblem(401, [{ code: 'REAUTH_REQUIRED', message: 'Prove it is you' }]);
        logoutAllMock.mockRejectedValue(closed);
        const store = signedIn();

        await expect(store.logoutAll()).rejects.toBe(closed);

        expect(useSessionStore().isAuth).toBe(true);
        expect(store.accessToken).toBe('token');
        expect(useSessionStore().unconfirmedEnd).toBe(false);
    });

    it('is not an unfinished sign-out when the session expired by itself meanwhile', async () => {
        const store = signedIn();
        logoutAllMock.mockImplementation(() => {
            store.signalExpired();
            return Promise.reject(new Error('unauthorized'));
        });

        await expect(store.logoutAll()).rejects.toThrow('unauthorized');

        expect(useSessionStore().isAuth).toBe(false);
        expect(useSessionStore().unconfirmedEnd).toBe(false);
    });
});

/**
 * the refresh cookie rotates on every renewal, so ending the session while one is still in
 * flight risks revoking the OLD cookie and leaving a rotated one behind, unrevoked.
 */
describe('logout waits out an in-flight refresh', () => {
    it('does not call the API until a pending refresh has settled', () => {
        let resolveRefresh!: (value: { token: string }) => void;
        refreshTokenMock.mockReturnValue(
            new Promise((resolve) => {
                resolveRefresh = resolve;
            })
        );
        signedIn();
        const refreshing = useCredentialStore().refreshToken();

        const logoutOutcome = useCredentialStore().logout();

        return Promise.resolve()
            .then(() => {
                // Microtask has run; the refresh has not settled, so logout must still be waiting.
                expect(logoutMock).not.toHaveBeenCalled();
                resolveRefresh({ token: 'renewed' });
                return refreshing;
            })
            .then(() => logoutOutcome)
            .then(() => {
                expect(logoutMock).toHaveBeenCalledOnce();
            });
    });
});

describe('secondFactorRequired', () => {
    it('keeps what the abilities answer said, and empties with the rest', () => {
        useSessionStore().setAbilities({ tenant: [], platform: [], secondFactorRequired: true });
        expect(useSessionStore().secondFactorRequired).toBe(true);

        useSessionStore().setAbilities();
        expect(useSessionStore().secondFactorRequired).toBe(false);
    });

    it('is re-read after a 403 on a signed-in request, which is how a refusal reaches the banner', async () => {
        const answer = viewOf([]);
        answer.abilities.secondFactorRequired = true;
        getAccountMock.mockResolvedValue(answer);
        signedIn();

        await useCredentialStore().reloadAbilities();

        expect(useSessionStore().secondFactorRequired).toBe(true);
    });
});

describe('reloadAbilities', () => {
    it('replaces the rules and bumps the signal, so a taken-away right disappears', () => {
        getAccountMock.mockResolvedValue(viewOf([['delete', 'Locale']]));
        const store = signedIn();

        return store
            .reloadAbilities()
            .then(() => {
                expect(useSessionStore().can('delete', 'Locale')).toBe(true);
                getAccountMock.mockResolvedValue(viewOf([]));
                return useCredentialStore().reloadAbilities();
            })
            .then(() => {
                expect(useSessionStore().can('delete', 'Locale')).toBe(false);
                expect(useSessionStore().abilitiesSignal).toBe(2);
            });
    });

    it('keeps the rules it has when the read fails', () => {
        getAccountMock.mockResolvedValue(viewOf([['delete', 'Locale']]));
        const store = signedIn();

        return store
            .reloadAbilities()
            .then(() => {
                getAccountMock.mockRejectedValue(new Error('offline'));
                return useCredentialStore().reloadAbilities();
            })
            .then(() => {
                expect(useSessionStore().can('delete', 'Locale')).toBe(true);
                expect(useSessionStore().abilitiesSignal).toBe(1);
            });
    });

    it("drops the rules of a read the next person's arrival outlived", () => {
        const gate = Promise.withResolvers<AccountView>();
        getAccountMock.mockReturnValue(gate.promise);
        const store = signedIn();
        useSessionStore().setViewer(
            { id: '1', email: 'a@b.c', role: 'customer' },
            viewOf([['read', 'Note']]).abilities
        );

        const read = store.reloadAbilities();
        useSessionStore().setViewer({ id: '2', email: 'b@b.c', role: 'customer' });
        gate.resolve(viewOf([['delete', 'Locale']]));

        return read.then(() => {
            expect(useSessionStore().tenantAbility.can('delete', 'Locale')).toBe(false);
            expect(useSessionStore().tenantAbility.can('read', 'Note')).toBe(true);
            expect(useSessionStore().abilitiesSignal).toBe(0);
        });
    });

    it('drops the rules of a read that landed after the person signed out', () => {
        const gate = Promise.withResolvers<AccountView>();
        getAccountMock.mockReturnValue(gate.promise);
        const store = signedIn();

        const read = store.reloadAbilities();
        useSessionStore().setViewer(undefined);
        gate.resolve(viewOf([['delete', 'Locale']]));

        return read.then(() => {
            expect(useSessionStore().tenantAbility.can('delete', 'Locale')).toBe(false);
            expect(useSessionStore().abilitiesSignal).toBe(0);
        });
    });

    it('is sent passive: re-reading the rules is not the person acting', () => {
        signedIn();

        return useCredentialStore()
            .reloadAbilities()
            .then(() => {
                expect(getAccountMock).toHaveBeenCalledWith({
                    headers: { 'Session-Passive': 'true' }
                });
            });
    });

    it('shares one read between callers arriving together, and asks nothing for a guest', () => {
        return useCredentialStore()
            .reloadAbilities()
            .then(() => {
                expect(getAccountMock).not.toHaveBeenCalled();
                signedIn();
                getAccountMock.mockClear();
                return Promise.all([
                    useCredentialStore().reloadAbilities(),
                    useCredentialStore().reloadAbilities()
                ]);
            })
            .then(() => {
                expect(getAccountMock).toHaveBeenCalledOnce();
            });
    });

    it('is not run after a token refresh: the refresh answer carries the abilities', () => {
        refreshTokenMock.mockResolvedValue({ token: 'renewed', abilities: viewOf([]).abilities });
        signedIn();

        return useCredentialStore()
            .refreshToken()
            .then(() => {
                expect(getAccountMock).not.toHaveBeenCalled();
            });
    });

    it('takes the abilities a refresh answered with, and bumps the signal', () => {
        refreshTokenMock.mockResolvedValue({
            token: 'renewed',
            abilities: viewOf([['delete', 'Locale']]).abilities
        });
        signedIn();

        return useCredentialStore()
            .refreshToken()
            .then(() => {
                expect(useSessionStore().can('delete', 'Locale')).toBe(true);
                expect(useSessionStore().abilitiesSignal).toBe(1);
            });
    });
});

describe('clearSession', () => {
    it("broadcasts a logout to this browser's other tabs", () => {
        const postMessage = vi.spyOn(BroadcastChannel.prototype, 'postMessage');
        signedIn().clearSession();

        expect(postMessage).toHaveBeenCalledWith({ type: 'logout' });
    });

    it('clears local state on receiving a logout broadcast from another tab', () => {
        signedIn();
        const channel = new BroadcastChannel('session');

        channel.postMessage({ type: 'logout' });

        return vi
            .waitFor(() => expect(useSessionStore().isAuth).toBe(false))
            .finally(() => channel.close());
    });

    it("tells the shell the rules emptied on another tab's logout, and never says the session expired", () => {
        signedIn();
        const channel = new BroadcastChannel('session');

        channel.postMessage({ type: 'logout' });

        return vi
            .waitFor(() => expect(useSessionStore().abilitiesSignal).toBeGreaterThan(0))
            .then(() => {
                expect(useSessionStore().expiredSignal).toBe(0);
            })
            .finally(() => channel.close());
    });

    it('signals neither an expiry nor a change of rules when this tab signs out itself', () => {
        signedIn().clearSession();

        expect(useSessionStore().abilitiesSignal).toBe(0);
        expect(useSessionStore().expiredSignal).toBe(0);
    });
});

/**
 * a definitive 401/403 from the refresh endpoint means the refresh cookie itself is dead —
 * the one case that must end the session outright, not just answer this one caller `undefined`.
 * A network error or a 5xx says nothing about the cookie, so it must leave the session alone.
 */
describe('refreshToken', () => {
    it('is marked passive: a refresh is not the person acting', () => {
        refreshTokenMock.mockResolvedValue({ token: 'fresh', abilities: viewOf([]).abilities });
        const marked = { headers: { 'Session-Passive': 'true' } };
        const store = signedIn();

        return store
            .refreshToken()
            .then(() =>
                expect(refreshTokenMock).toHaveBeenCalledWith({ _refreshed: true, ...marked })
            );
    });

    it('stores the fresh token on success', () => {
        refreshTokenMock.mockResolvedValue({ token: 'fresh' });

        return useCredentialStore()
            .refreshToken()
            .then((token) => {
                expect(token).toBe('fresh');
                expect(useCredentialStore().accessToken).toBe('fresh');
            });
    });

    it('ends the session and signals expiry on a definitive 401', () => {
        refreshTokenMock.mockRejectedValue({ response: { status: 401 } });
        signedIn();

        return useCredentialStore()
            .refreshToken()
            .then((token) => {
                expect(token).toBeUndefined();
                expect(useSessionStore().isAuth).toBe(false);
                expect(useSessionStore().expiredSignal).toBe(1);
            });
    });

    it('reads the API envelope a real rejection arrives as, not only a raw axios error', () => {
        refreshTokenMock.mockRejectedValue(
            aProblem(401, [{ code: 'UNAUTHORIZED', message: 'Unauthorized' }])
        );
        signedIn();

        return useCredentialStore()
            .refreshToken()
            .then(() => {
                expect(useSessionStore().isAuth).toBe(false);
                expect(useSessionStore().expiredSignal).toBe(1);
            });
    });

    it('does not end the session on an envelope that is a 5xx', () => {
        refreshTokenMock.mockRejectedValue(aProblem(503, []));
        signedIn();

        return useCredentialStore()
            .refreshToken()
            .then(() => {
                expect(useSessionStore().expiredSignal).toBe(0);
            });
    });

    it('ends the session on a definitive 403 the same way', () => {
        refreshTokenMock.mockRejectedValue({ response: { status: 403 } });
        signedIn();

        return useCredentialStore()
            .refreshToken()
            .then(() => {
                expect(useSessionStore().isAuth).toBe(false);
                expect(useSessionStore().expiredSignal).toBe(1);
            });
    });

    it('leaves an already-signed-in session alone on a network error', () => {
        refreshTokenMock.mockRejectedValue(new Error('Network Error'));
        signedIn();

        return useCredentialStore()
            .refreshToken()
            .then((token) => {
                expect(token).toBeUndefined();
                // Still signed in: a network error says nothing about the refresh cookie itself.
                expect(useSessionStore().isAuth).toBe(true);
                expect(useSessionStore().expiredSignal).toBe(0);
            });
    });

    it('leaves the session alone when the rejection is not an object', () => {
        refreshTokenMock.mockRejectedValue('offline');
        signedIn();

        return useCredentialStore()
            .refreshToken()
            .then(() => {
                expect(useSessionStore().isAuth).toBe(true);
                expect(useSessionStore().expiredSignal).toBe(0);
            });
    });

    it('shares one in-flight attempt between concurrent callers', () => {
        refreshTokenMock.mockResolvedValue({ token: 'fresh' });

        return Promise.all([
            useCredentialStore().refreshToken(),
            useCredentialStore().refreshToken()
        ]).then(() => {
            expect(refreshTokenMock).toHaveBeenCalledOnce();
        });
    });

    /**
     * The race this also guards against from the other side: a refresh that was already in flight
     * when the session was cleared must not resurrect it once it lands.
     */
    it('drops a fresh token that arrives after the session was cleared mid-flight', () => {
        let resolveRefresh!: (value: { token: string }) => void;
        refreshTokenMock.mockReturnValue(
            new Promise((resolve) => {
                resolveRefresh = resolve;
            })
        );
        signedIn();
        const refreshing = useCredentialStore().refreshToken();

        useCredentialStore().clearSession();
        resolveRefresh({ token: 'too-late' });

        return refreshing.then(() => {
            expect(useCredentialStore().accessToken).toBeUndefined();
        });
    });
});

/**
 * The two session modes. In `jwt` the access token is the session; in `cookie` the credential is
 * an HttpOnly cookie no script reads, so the store keeps only the fact that one was granted. Every
 * door that adopts a login-shaped response must work in both without its caller asking which.
 */
/** Answers `GET /config` with the given session mode. */
const answerMode = (mode: 'jwt' | 'cookie') =>
    getConfigMock.mockResolvedValue(
        configAnswer({
            session: {
                mode,
                lifetimeSeconds: { short: 86_400, medium: 604_800, long: 2_592_000 }
            }
        })
    );

describe('session modes', () => {
    beforeEach(() => {
        useCredentialStore().clearSession();
    });

    describe('loadSessionMode', () => {
        it('reads the deployment mode once, however many callers ask', () => {
            answerMode('cookie');

            return Promise.all([
                useCredentialStore().loadSessionMode(),
                useCredentialStore().loadSessionMode()
            ]).then(() => {
                expect(useCredentialStore().mode).toBe('cookie');
                expect(getConfigMock).toHaveBeenCalledOnce();
            });
        });

        it('stays undefined, behaving as jwt, when the read fails, and retries next time', () => {
            getConfigMock.mockRejectedValueOnce(new Error('offline'));
            return useCredentialStore()
                .loadSessionMode()
                .then(() => {
                    expect(useCredentialStore().mode).toBeUndefined();
                    answerMode('cookie');
                    return useCredentialStore().loadSessionMode();
                })
                .then(() => {
                    expect(useCredentialStore().mode).toBe('cookie');
                });
        });
    });

    describe('in cookie mode', () => {
        beforeEach(() => {
            answerMode('cookie');
            return useCredentialStore().loadSessionMode();
        });

        it('adopts a login that carries no token as a held session', () => {
            useCredentialStore().adoptSession({}, true);

            expect(useCredentialStore().hasSession).toBe(true);
            expect(useCredentialStore().accessToken).toBeUndefined();
            expect(cookieJar()['__Host-isAuth']).toBeUndefined();
            expect(cookieJar().rememberMe).toBe('true');
        });

        it('is signed in only once the viewer is known too', () => {
            useCredentialStore().adoptSession({});
            expect(useSessionStore().isAuth).toBe(false);

            useSessionStore().setViewer({ id: '1', email: 'a@b.c', role: 'customer' });

            expect(useSessionStore().isAuth).toBe(true);
        });

        it('never asks the server to refresh: there is nothing to renew', () => {
            return useCredentialStore()
                .refreshToken()
                .then((token) => {
                    expect(token).toBeUndefined();
                    expect(refreshTokenMock).not.toHaveBeenCalled();
                });
        });

        it('restores from the cookies without a request, leaving the next call to prove them', () => {
            return useCredentialStore()
                .restoreFromCookies()
                .then(() => {
                    expect(useCredentialStore().hasSession).toBe(true);
                    expect(refreshTokenMock).not.toHaveBeenCalled();
                });
        });

        it('clearSession drops the held session and its hint cookie', () => {
            useCredentialStore().adoptSession({}, false);
            // The hint is the backend's to set, so the test writes it.
            setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
            expect(cookieJar()['__Host-isAuth']).toBe('true');

            useCredentialStore().clearSession();

            expect(useCredentialStore().hasSession).toBe(false);
            expect(cookieJar()['__Host-isAuth']).toBeUndefined();
        });

        it('adopts a re-proof the same way, keeping the remember-me marker login left', () => {
            useCredentialStore().adoptSession({}, true);

            useCredentialStore().adoptSession({});

            expect(cookieJar().rememberMe).toBe('true');
            expect(useCredentialStore().hasSession).toBe(true);
        });
    });

    describe('in jwt mode', () => {
        beforeEach(() => {
            answerMode('jwt');
            return useCredentialStore().loadSessionMode();
        });

        it('adopts the access token the login returned', () => {
            useCredentialStore().adoptSession({ token: 'jwt-1' });

            expect(useCredentialStore().accessToken).toBe('jwt-1');
            expect(useCredentialStore().hasSession).toBe(true);
        });

        it('holds no session when the response carries no token', () => {
            useCredentialStore().adoptSession({});

            expect(useCredentialStore().hasSession).toBe(false);
        });

        it('restores through a refresh', () => {
            refreshTokenMock.mockResolvedValue({ token: 'fresh' });

            return useCredentialStore()
                .restoreFromCookies()
                .then(() => {
                    expect(refreshTokenMock).toHaveBeenCalledOnce();
                    expect(useCredentialStore().accessToken).toBe('fresh');
                });
        });
    });
});

/** A staff answer's activity: 30 idle minutes, 20 left, 2 hours before the cap. */
const STAFF_ACTIVITY = {
    lastActiveAt: '2026-01-01T00:00:00.000Z',
    idleTimeoutSeconds: 1800,
    idleRemainingSeconds: 1200,
    lifetimeRemainingSeconds: 7200
};

/** Signs in with a staff idle clock, as `GET /account` or a login would set it. */
const signedInWithIdleClock = () => {
    const store = signedIn();
    useSessionStore().setViewer({ id: '1', email: 'a@b.c', role: 'editor' }, viewOf([]).abilities);
    store.applyActivity(STAFF_ACTIVITY);
    return store;
};

describe('the idle deadline across tabs', () => {
    it('is broadcast by an answer that sets it, and by this tab’s own requests', () => {
        const postMessage = vi.spyOn(BroadcastChannel.prototype, 'postMessage');
        signedInWithIdleClock();
        expect(postMessage).toHaveBeenCalledWith({
            type: 'activity',
            endsAt: useCredentialStore().idle?.endsAt
        });

        postMessage.mockClear();
        useCredentialStore().noteActivity();

        // This tab's request: the timeout less the server's one-minute stamp interval, from now.
        expect(postMessage).toHaveBeenCalledWith({
            type: 'activity',
            endsAt: useCredentialStore().idle?.endsAt
        });
    });

    it('moves on a deadline another tab broadcast', () => {
        signedInWithIdleClock();
        const channel = new BroadcastChannel('session');
        const endsAt = Date.now() + 999_000;

        channel.postMessage({ type: 'activity', endsAt });

        return vi
            .waitFor(() => expect(useCredentialStore().idle?.endsAt).toBe(endsAt))
            .finally(() => channel.close());
    });

    it('ignores the old message shape, which carried a request time and not a deadline', async () => {
        signedInWithIdleClock();
        const before = useCredentialStore().idle?.endsAt;
        const channel = new BroadcastChannel('session');

        channel.postMessage({ type: 'activity', at: Date.now() + 999_000 });
        // A message that did nothing leaves nothing to wait for: let the channel deliver it.
        await new Promise((resolve) => setTimeout(resolve, 50));
        channel.close();

        expect(useCredentialStore().idle?.endsAt).toBe(before);
    });
});

/** The other person's account id: a valid object id, as the contract requires. */
const SECOND_PERSON = '65e1a0000000000000000e99';

describe('a sign-in in another tab', () => {
    it('is broadcast by a login, and by nothing that keeps the same person', () => {
        const postMessage = vi.spyOn(BroadcastChannel.prototype, 'postMessage');
        useCredentialStore().mode = 'jwt';

        useCredentialStore().adoptSession({ token: 'one' });
        expect(postMessage).not.toHaveBeenCalledWith({ type: 'login' });

        useCredentialStore().adoptSession({ token: 'two' }, false);
        expect(postMessage).toHaveBeenCalledWith({ type: 'login' });
    });

    it('replaces the person this tab was acting as', () => {
        answerMode('jwt');
        refreshTokenMock.mockResolvedValue({ token: 'second-persons' });
        getAccountMock.mockResolvedValue(viewOf([], { id: SECOND_PERSON, role: 'customer' }));
        signedIn();
        const channel = new BroadcastChannel('session');

        channel.postMessage({ type: 'login' });

        return vi
            .waitFor(() => expect(useSessionStore().viewer?.id).toBe(SECOND_PERSON))
            .finally(() => channel.close());
    });
});

describe('the end of a session', () => {
    it('drops a viewer answer that lands after a sign-out, so a late read cannot sign the visitor back in', () => {
        const late = Promise.withResolvers<unknown>();
        getAccountMock.mockReturnValue(late.promise);
        useCredentialStore().setAccessToken('token');

        const pending = useCredentialStore().loadViewer();
        useCredentialStore().clearSession();
        late.resolve(viewOf([]));

        return pending.then(() => {
            expect(useSessionStore().viewer).toBeUndefined();
            expect(useSessionStore().isAuth).toBe(false);
        });
    });

    it('forgets the record versions and the idle and lifetime clocks the last person had', () => {
        signedInWithIdleClock();
        onEtagResponse(
            asStub<AxiosResponse>({
                config: { method: 'get', url: '/orders/1' },
                headers: { etag: '"v1"' }
            })
        );
        expect(knownEtag('/orders/1')).toBe('"v1"');

        useCredentialStore().clearSession();

        expect(knownEtag('/orders/1')).toBeUndefined();
        expect(useCredentialStore().idle).toBeUndefined();
        expect(useCredentialStore().lifetimeEndsAt).toBeUndefined();
    });

    it('tells the shell the session expired, and the viewer is gone with it', () => {
        signedIn();

        useCredentialStore().signalExpired();

        expect(useSessionStore().expiredSignal).toBe(1);
        expect(useSessionStore().viewer).toBeUndefined();
        expect(useCredentialStore().hasSession).toBe(false);
    });
});

/**
 * What the guard asks on every navigation: bring a returning visitor's session back, then learn
 * who it belongs to. Always resolves; a rejection would abort the navigation.
 */
describe('restore', () => {
    beforeEach(() => {
        answerMode('jwt');
        refreshTokenMock.mockResolvedValue({ token: 'restored' });
        setCookie('__Host-isAuth', '', { days: -1, path: '/', secure: true });
    });

    it('touches nothing for a guest with no __Host-isAuth cookie', () =>
        useCredentialStore()
            .restore()
            .then(() => {
                // The reason the cookie is checked at all: every anonymous page view would
                // otherwise pay for a refresh round-trip that cannot succeed.
                expect(refreshTokenMock).not.toHaveBeenCalled();
                expect(getAccountMock).not.toHaveBeenCalled();
            }));

    it('reads the mode, restores, then loads who the session belongs to', () => {
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });

        return useCredentialStore()
            .restore()
            .then(() => {
                expect(getConfigMock.mock.invocationCallOrder[0]).toBeLessThan(
                    refreshTokenMock.mock.invocationCallOrder[0]
                );
                expect(refreshTokenMock.mock.invocationCallOrder[0]).toBeLessThan(
                    getAccountMock.mock.invocationCallOrder[0]
                );
                expect(useSessionStore().isAuth).toBe(true);
            });
    });

    it('loads no viewer when the restore left no session', () => {
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
        refreshTokenMock.mockResolvedValue({});

        return useCredentialStore()
            .restore()
            .then(() => {
                // An anonymous GET /account would 401 on every navigation.
                expect(getAccountMock).not.toHaveBeenCalled();
            });
    });

    it('skips the refresh for a held session but still loads a viewer not known yet', () => {
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
        useCredentialStore().setAccessToken('held');

        return useCredentialStore()
            .restore()
            .then(() => {
                expect(refreshTokenMock).not.toHaveBeenCalled();
                expect(getAccountMock).toHaveBeenCalledTimes(1);
            });
    });

    it('does not reload an already-known viewer on a later navigation', () => {
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
        signedIn();

        return useCredentialStore()
            .restore()
            .then(() => useCredentialStore().restore())
            .then(() => {
                expect(getAccountMock).not.toHaveBeenCalled();
            });
    });

    it('resolves rather than rejecting when the mode, the refresh or the viewer read fails', () => {
        setCookie('__Host-isAuth', 'true', { path: '/', secure: true });
        getConfigMock.mockRejectedValue(new Error('500'));

        return expect(useCredentialStore().restore())
            .resolves.toBeUndefined()
            .then(() => {
                answerMode('jwt');
                getAccountMock.mockRejectedValue(new Error('500'));
                return expect(useCredentialStore().restore()).resolves.toBeUndefined();
            });
    });
});
