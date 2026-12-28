/**
 * @module
 * Unit tests for the auth store's session flows (login, logout, logoutEverywhere, password reset
 * request), mocking only the transport and keying answers by request URL so every layer above it
 * — the generated client, session/profile/observability stores — runs for real. `signup` is
 * covered separately, see `auth-signup.spec.ts`.
 *
 * `login` is COORDINATION rather than computation: it puts a token somewhere and asks for a
 * profile, so asserting against the real session store — rather than mocking it — asserts the
 * same thing the router guards actually read.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

import { useAccountAuthStore } from '../stores/auth.ts';
import { useAccountProfileStore } from '../stores/profile.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useCredentialStore } from '../stores/credential.ts';
import { orvalMutator } from '@/infrastructure/http';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { forgetViewerQueries } from '../../../../tests/support/unit/forget-viewer-queries.ts';

import * as schemas from '@api/schemas';
import { configAnswer } from '../../../../tests/support/unit/config-answer.ts';
import { resetConfig } from '@/infrastructure/config.ts';

wireModulesIntoCore();

/**
 * A representative user record, used across the login/session assertions below.
 */
const USER = { id: 'u1', username: 'ada', email: 'ada@example.com', role: 'customer' };

/**
 * Responses per endpoint, rebuilt for each test so one case cannot leak into the next.
 *
 * Keyed by `METHOD /path` and consulted by the mock below. A test that needs a different answer
 * overwrites one entry rather than re-mocking the module, which keeps the default shape — the one
 * every other test relies on — in exactly one place.
 */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        /**
         * Unknown endpoint resolves to `undefined` rather than throwing: several actions ignore
         * their response body entirely, and forcing every one of them into the table above would
         * make the table a list of the endpoints called rather than of the answers that matter.
         */
        return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
    })
}));

/**
 * Every request URL handed to the transport, in order.
 */
const requestedUrls = () =>
    vi.mocked(orvalMutator).mock.calls.map((call) => (call[0] as { url: string }).url);

beforeEach(() => {
    setActivePinia(createPinia());
    forgetViewerQueries();
    resetConfig();
    vi.clearAllMocks();
    responses = {
        'POST /account/login': { token: 'jwt-token', account: accountView(USER) },
        'GET /account': accountView(USER),
        'POST /account/password/reset': undefined,
        'POST /account/password/reset/confirm': undefined,
        'POST /account/logout': undefined,
        'DELETE /account/sessions': undefined
    };
});

describe('login', () => {
    it('stores the token and adopts the account view the answer carries, with no further call', () =>
        useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => {
                // One call: the answer carries the account, its rules and the idle clock.
                expect(requestedUrls()).toEqual(['/account/login']);
                expect(useCredentialStore().accessToken).toBe('jwt-token');
            }));

    /*
     * `cookie` mode: the login body carries no credential at all, so the session is the cookie the
     * browser now holds. Signed in means the viewer loaded, never a token.
     */
    it('in cookie mode, signs in from a login that carries no token', () => {
        useCredentialStore().mode = 'cookie';
        responses['POST /account/login'] = { account: accountView(USER) };

        return useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => {
                const session = useSessionStore();
                expect(useCredentialStore().accessToken).toBeUndefined();
                expect(session.isAuth).toBe(true);
                expect(requestedUrls()).toEqual(['/account/login']);
            });
    });

    /**
     * The boot reads the mode once (`main.ts`); a fresh tab has no `__Host-isAuth` cookie to trigger it
     * anywhere else, and a login adopted before the answer would behave as `jwt` and hold nothing.
     */
    it('signs in on a fresh tab whose deployment answered cookie mode at boot', () => {
        responses['GET /config'] = configAnswer({
            session: {
                mode: 'cookie',
                lifetimeSeconds: { short: 86_400, medium: 604_800, long: 2_592_000 }
            }
        });
        responses['POST /account/login'] = { account: accountView(USER) };

        return useCredentialStore()
            .loadSessionMode()
            .then(() => useAccountAuthStore().login('ada@example.com', 'hunter2hunter2'))
            .then(() => {
                expect(useSessionStore().isAuth).toBe(true);
                // The `__Host-isAuth` hint is the backend's cookie; the frontend writes none.
                expect(document.cookie).not.toContain('__Host-isAuth=');
            });
    });

    it('maps the remember checkbox to the long tier, and sends no tier otherwise', () =>
        useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2', true)
            .then(() => useAccountAuthStore().login('ada@example.com', 'hunter2hunter2'))
            .then(() => {
                const bodies = vi
                    .mocked(orvalMutator)
                    .mock.calls.filter(
                        (call) => (call[0] as { url: string }).url === '/account/login'
                    )
                    .map((call) => (call[0] as { data: unknown }).data);
                expect(bodies).toEqual([
                    { email: 'ada@example.com', password: 'hunter2hunter2', remember: 'long' },
                    { email: 'ada@example.com', password: 'hunter2hunter2', remember: undefined }
                ]);
            }));

    it('publishes the viewer the router guards read', () =>
        useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => {
                const session = useSessionStore();

                /**
                 * The projection, not the record: the shell is not allowed to know what a `User`
                 * is, so anything beyond these fields leaking in is a regression. `verified`
                 *  is real: the fixture below never sets `verifiedAt`.
                 */
                expect(session.viewer).toEqual({
                    id: 'u1',
                    email: 'ada@example.com',
                    role: 'customer',
                    verified: false
                });
                expect(session.isAuth).toBe(true);
                expect(session.can('delete', 'Locale')).toBe(false);
            }));

    it('answers each rule an unrestricted caller was published, so their screens resolve', () => {
        /*
         * The RULES, not the role name. `can` asks what the server said this person may do — a
         * name is who they are, and only the rules say what that lets them do. There is no
         * wildcard: admin's rules are the concrete keys the role's declared superset actually
         * holds, so a fixture that published a `manage` rule would test a shape the server
         * cannot send.
         */
        responses['POST /account/login'] = {
            token: 'jwt-token',
            account: accountView({ ...USER, role: 'admin' }, [
                ['read', 'Locale'],
                ['create', 'Locale'],
                ['update', 'Locale'],
                ['delete', 'Locale']
            ])
        };

        return useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => {
                const session = useSessionStore();

                expect(session.can('delete', 'Locale')).toBe(true);
                expect(session.can('update', 'Locale')).toBe(true);
                /**
                 * Nothing published it, so it is refused — an unrestricted TENANT role is not a
                 * platform operator, and admin's superset stops at the scope boundary.
                 */
                expect(session.can('read', 'ObservabilitySnapshot')).toBe(false);
            });
    });

    it('drops the rules when the session ends, so nothing stays unlocked', () => {
        responses['POST /account/login'] = {
            token: 'jwt-token',
            account: accountView({ ...USER, role: 'admin' }, [['delete', 'Locale']])
        };

        return useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => {
                const session = useSessionStore();

                expect(session.can('delete', 'Locale')).toBe(true);
                useCredentialStore().clearSession();

                /**
                 * The empty abilities, not the previous visitor's: what a screen renders for a
                 * stranger has to be what a stranger is allowed, and the next viewer's rules
                 * arrive with the next fetch.
                 */
                expect(session.can('delete', 'Locale')).toBe(false);
                expect(session.tenantAbility.can('delete', 'Locale')).toBe(false);
            });
    });

    it('reads GET /account when the answer carries no account view', () => {
        responses['POST /account/login'] = { token: 'jwt-token' };

        return useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => {
                expect(requestedUrls()).toEqual(['/account/login', '/account']);
                expect(useSessionStore().isAuth).toBe(true);
            });
    });

    it('leaves the session anonymous when the response carries no token', () => {
        /**
         * A `data` with neither shape the union declares is impossible against the real contract
         * (`orvalMutator` itself would reject it) — this pins `getTokenFromResponse`'s OWN defence
         * for that state, so it bypasses `parseOrvalFixture` on purpose rather than resolving
         * through the keyed `responses` table.
         */
        vi.mocked(orvalMutator).mockImplementationOnce(() => Promise.resolve({}));

        return useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => {
                expect(useCredentialStore().accessToken).toBeUndefined();
            });
    });
});

describe('logout', () => {
    it('ends THIS session only and clears the state the guards read', () => {
        const auth = useAccountAuthStore();

        return auth
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => auth.logout())
            .then(() => {
                const session = useSessionStore();

                /**
                 * The single-session endpoint: other devices stay signed in, which is what a
                 * shared-machine logout should mean. `logoutEverywhere` is the wide one.
                 */
                expect(requestedUrls().at(-1)).toBe('/account/logout');
                /**
                 * The whole point of the action: a stale `isAuth` would let the guards wave the
                 * next navigation through with no token to back it.
                 */
                expect(useCredentialStore().accessToken).toBeUndefined();
                expect(session.viewer).toBeUndefined();
                expect(session.isAuth).toBe(false);
            });
    });

    it('falls back to the guest answer, which is none', () => {
        vi.stubEnv('VITE_UMAMI_WEBSITE_ID', 'site-1');
        vi.stubEnv('VITE_UMAMI_SRC', 'https://umami.example.com/script.js');
        const auth = useAccountAuthStore();

        return auth
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => auth.logout())
            .then(() => {
                // No guest answer on record, so the tracker is silenced once the account is gone.
                expect(localStorage.getItem('umami.disabled')).toBe('1');
                vi.unstubAllEnvs();
            });
    });

    it('drops the cached profile, so the next visitor is not served this one', () => {
        const auth = useAccountAuthStore();

        return auth
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => auth.logout())
            .then(() => {
                expect(useAccountProfileStore().profile).toBeUndefined();
            });
    });
});

describe('the password reset flow', () => {
    it('requests a token for an email', () =>
        useAccountAuthStore()
            .requestPasswordReset('ada@example.com')
            .then(() => {
                expect(requestedUrls()).toEqual(['/account/password/reset']);
            }));

    it('confirms with the token and the new password', () =>
        useAccountAuthStore()
            .confirmPasswordReset('reset-token', 'Hunter3!hunter3', 'Hunter3!hunter3')
            .then(() => {
                const last = vi.mocked(orvalMutator).mock.calls.at(-1)![0] as {
                    url: string;
                    data: Record<string, unknown>;
                };

                expect(last.url).toBe('/account/password/reset/confirm');
                expect(contractRequest(schemas.ConfirmPasswordResetBody, last.data)).toMatchObject({
                    token: 'reset-token'
                });
            }));
});

describe('a reset opened in a tab that is still signed in', () => {
    it('drops this tab’s session: the server ended it with every other one', () => {
        const auth = useAccountAuthStore();

        return auth
            .login('ada@example.com', 'hunter2hunter2')
            .then(() =>
                auth.confirmPasswordReset('reset-token', 'Hunter3!hunter3', 'Hunter3!hunter3')
            )
            .then(() => {
                const session = useSessionStore();

                expect(useCredentialStore().accessToken).toBeUndefined();
                expect(session.viewer).toBeUndefined();
                expect(session.isAuth).toBe(false);
            });
    });
});

describe('logoutEverywhere', () => {
    it('calls logout-all — the compromised-credentials button', () => {
        const auth = useAccountAuthStore();

        return auth
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => auth.logoutEverywhere())
            .then(() => {
                expect(requestedUrls().at(-1)).toBe('/account/sessions');
                expect(useSessionStore().isAuth).toBe(false);
            });
    });
});

describe('restoreFromCookies after a failed mode read', () => {
    it('asks for the mode again and opens a cookie session, instead of refreshing as jwt', () => {
        responses['GET /config'] = configAnswer({
            session: {
                mode: 'cookie',
                lifetimeSeconds: { short: 86_400, medium: 604_800, long: 2_592_000 }
            }
        });
        vi.mocked(orvalMutator).mockRejectedValueOnce(new Error('network down'));

        return useCredentialStore()
            .loadSessionMode()
            .then(() => {
                expect(useCredentialStore().mode).toBeUndefined();
                return useCredentialStore().restoreFromCookies();
            })
            .then(() => {
                expect(useCredentialStore().mode).toBe('cookie');
                expect(useSessionStore().hasSession).toBe(true);
                expect(requestedUrls()).not.toContain('/account/refresh');
            });
    });

    it('does nothing, and does not refresh, while the mode stays unknown', () => {
        vi.mocked(orvalMutator).mockRejectedValue(new Error('network down'));

        return useCredentialStore()
            .restoreFromCookies()
            .then(() => {
                expect(useSessionStore().hasSession).toBe(false);
                expect(requestedUrls()).not.toContain('/account/refresh');
            });
    });
});
