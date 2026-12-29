/**
 * @module
 * Unit tests for the profile store's flows: fetch/update the record, the live password change,
 * email verification, and account deletion. Mocks only the transport and keys answers by request
 * URL, so every layer above it — the generated client, `session.ts`, the observability store,
 * `useStructureRestApi` — runs for real.
 *
 * A case that needs someone signed in either logs in through the real
 * `useAccountAuthStore().login`, as a caller would, or sets the person with `setViewer`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { deleteCookie, setCookie } from '@guebbit/js-toolkit';

import { useAccountProfileStore } from '../stores/profile.ts';
import { useAccountAuthStore } from '../stores/auth.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useCredentialStore } from '../stores/credential.ts';
import { orvalMutator } from '@/infrastructure/http';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractBody,
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

import * as schemas from '@api/schemas';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { forgetViewerQueries } from '../../../../tests/support/unit/forget-viewer-queries.ts';
import type { AccountView } from '@types';

wireModulesIntoCore();

/**
 * The caller's export, as `POST` and `GET /account/export` describe it.
 */
const EXPORT = {
    id: 'e1',
    status: 'building',
    createdAt: '2026-09-07T00:00:00.000Z',
    actions: { download: false, request: false }
};

/**
 * A representative user record, used across the fetch/update/role assertions below.
 */
const USER = { id: 'u1', username: 'ada', email: 'ada@example.com', role: 'customer' };

/**
 * The document inside the export file: the user's own data, every part empty but the profile.
 */
const EXPORT_DOCUMENT = contractBody(schemas.DownloadAccountExportResponse, {
    exportedAt: '2026-09-07T00:00:00.000Z',
    profile: USER,
    auditLog: [],
    consultations: { windowDays: 30, entries: [] },
    sessions: [],
    signInMethods: { providers: [], twoFactor: [] },
    apiKeys: [],
    personalTokens: [],
    roles: [],
    notes: []
});

/**
 * Responses per endpoint, rebuilt for each test so one case cannot leak into the next.
 *
 * Keyed by `METHOD /path` and consulted by the mock below. A test that needs a different answer
 * overwrites one entry rather than re-mocking the module, which keeps the default shape — the one
 * every other test relies on — in exactly one place.
 */
let responses: Record<string, unknown>;

/**
 * Requests still "on the wire", by `METHOD /path`: the answer waits for the promise, so a case
 * can change who is signed in before it lands. Rebuilt for each test.
 */
let held: Record<string, Promise<undefined>>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        return (held[key] ?? Promise.resolve()).then(() => {
            const answer = responses[key];
            // A `File` is the transport's form of a download: its document is proven where it is built.
            return answer instanceof File
                ? answer
                : parseOrvalFixture(config.method, config.url, answer);
        });
    })
}));

/**
 * Every request URL handed to the transport, in order.
 */
const requestedUrls = () =>
    vi.mocked(orvalMutator).mock.calls.map((call) => (call[0] as { url: string }).url);

/** Makes the next `GET /account` answer with a refusal. */
const refuseAccountRead = (status: number) => {
    const answer = Promise.withResolvers<undefined>();
    held['GET /account'] = answer.promise;
    answer.reject(aProblem(status, [{ code: 'REFUSED', message: 'Refused' }]));
};

/** Spends an email-change link, and answers the calls it made. */
const confirmNewAddress = () => {
    const before = requestedUrls().length;
    return useAccountProfileStore()
        .confirmEmailChange('a-token')
        .then(() => requestedUrls().slice(before));
};

beforeEach(() => {
    setActivePinia(createPinia());
    forgetViewerQueries();
    vi.clearAllMocks();
    held = {};
    responses = {
        'POST /account/login': { token: 'jwt-token' },
        'POST /account/sessions/current/touch': { lastActiveAt: '2026-10-24T10:00:00.000Z' },
        'GET /account': accountView(USER),
        /**
         * The rules the server would publish for this viewer. The store unpacks them with CASL's
         * own reader, so a fixture that is not packed is a fixture no client could use.
         * `202`: the account is locked now and erased at `purgeAt` unless restored first.
         */
        'DELETE /account': {
            requestedAt: '2026-10-24T10:00:00.000Z',
            purgeAt: '2026-11-23T10:00:00.000Z'
        },
        'POST /account/restore': undefined,
        // PATCH, not PUT — `updateProfile` sends only the fields it was given.
        'PATCH /account': { ...USER, username: 'ada2' },
        // A fresh access token for this session.
        'POST /account/password': { token: 'rotated-jwt' },
        'POST /account/email-verification/confirm': undefined,
        'POST /account/email-change': accountView({ ...USER, pendingEmail: 'new@example.com' }),
        'POST /account/email-change/confirm': undefined,
        'POST /account/email-change/undo': undefined,
        // The request answers `202` with the export and its status; the data comes later, by link.
        'POST /account/export': EXPORT,
        'GET /account/export': EXPORT,
        /**
         * The download is a file, not an envelope: the HTTP layer hands it over as a `File` named
         * by the server's `Content-Disposition`. The document inside is the user's own data.
         */
        'GET /account/export/file': new File(
            [JSON.stringify(EXPORT_DOCUMENT)],
            'account-export-2026-09-07.json',
            { type: 'application/json' }
        )
    };
});

describe('fetchProfile', () => {
    it('selects the identifier the profile updates address', () =>
        useAccountProfileStore()
            .fetchProfile(true)
            .then(() => {
                /**
                 * `updateProfile` rejects without this, so a fetch that loads the record but does
                 * not select it leaves the store readable and unwritable.
                 */
                expect(useAccountProfileStore().profile).toMatchObject({ id: 'u1' });
            }));

    it('publishes the viewer without a login having happened', () =>
        /**
         * The restore path: a returning visitor holds a refresh cookie, so `tryRestoreAuth` calls
         * this directly and the guards depend on it filling the projection.
         */
        useAccountProfileStore()
            .fetchProfile(true)
            .then(() => {
                expect(useSessionStore().viewer).toMatchObject({ id: 'u1' });
            }));
});

describe('the lock date of an address nobody confirmed', () => {
    const unverifiedLockAt = '2030-01-08T00:00:00.000Z';
    const readWithDate = () => ({ ...accountView(USER), unverifiedLockAt });

    it('reaches the viewer and stays out of the cached record', () => {
        responses['GET /account'] = readWithDate();

        return useAccountProfileStore()
            .fetchProfile(true)
            .then(() => {
                expect(useSessionStore().viewer?.unverifiedLockAt).toBe(unverifiedLockAt);
                expect(useAccountProfileStore().profile).not.toHaveProperty('unverifiedLockAt');
            });
    });

    it('is cleared by a later read that carries none', () => {
        responses['GET /account'] = readWithDate();
        const store = useAccountProfileStore();

        return store
            .fetchProfile(true)
            .then(() => {
                responses['GET /account'] = accountView(USER);
                return store.fetchProfile(true);
            })
            .then(() => {
                expect(useSessionStore().viewer?.unverifiedLockAt).toBeUndefined();
            });
    });

    it('stays on the viewer between a write and the read that follows it', () => {
        responses['GET /account'] = readWithDate();
        responses['PATCH /account'] = { ...USER, imageUrl: '/images/new.png' };
        const store = useAccountProfileStore();

        return store.fetchProfile(true).then(() => {
            const release = hold('GET /account');
            const write = store.updateProfile({ username: 'ada2' });

            return vi
                .waitFor(() => {
                    expect(useSessionStore().viewer?.imageUrl).toBe('/images/new.png');
                })
                .then(() => {
                    expect(useSessionStore().viewer?.unverifiedLockAt).toBe(unverifiedLockAt);
                    release();
                    return write;
                });
        });
    });
});

describe('the idle clock a profile answer carries', () => {
    it('reaches the credential through publishViewer, and the rules reach the shell', () => {
        responses['GET /account'] = {
            ...accountView(USER),
            activity: {
                lastActiveAt: '2026-01-01T00:00:00.000Z',
                idleTimeoutSeconds: 1800,
                idleRemainingSeconds: 1200
            }
        };

        return useAccountProfileStore()
            .fetchProfile(true)
            .then(() => {
                expect(useCredentialStore().idle?.timeoutMs).toBe(1_800_000);
                expect(useSessionStore().viewer).toMatchObject({ id: 'u1' });
            });
    });
});

describe('updateProfile', () => {
    it('rejects when no profile has been loaded', () =>
        /**
         * Not a thrown error: the caller is a form submit handler, and an unhandled rejection here
         * would surface as a silent no-op on the button.
         */
        expect(useAccountProfileStore().updateProfile({ username: 'ada2' })).rejects.toThrow(
            'invalid user'
        ));

    it('sends only the fields a user owns, to the self-service endpoint', () => {
        const store = useAccountProfileStore();

        return store
            .fetchProfile(true)
            .then(() => store.updateProfile({ username: 'ada2', role: 'admin' }))
            .then(() => {
                /**
                 * The write, not the refetch that follows it — `updateProfile` re-reads the
                 * record afterwards, so the LAST call is a GET.
                 */
                const last = vi
                    .mocked(orvalMutator)
                    .mock.calls.map(
                        (call) =>
                            call[0] as {
                                url: string;
                                method: string;
                                data: Record<string, unknown>;
                            }
                    )
                    .find(({ method }) => method?.toUpperCase() === 'PATCH')!;

                /**
                 * PATCH /account, never the admin write: routing self-service through
                 * `/users/{id}` answers 403 for anyone who is not an admin — every visitor
                 * editing their own record.
                 */
                expect(last.url).toBe('/account');
                /**
                 * `admin` was passed in and must NOT reach the wire: a user editing their own
                 * record cannot promote themselves, and the store is the only thing enforcing it.
                 * No `imageUrl` either: this call carries none, the same shape as a details-only
                 * save from `Profile.vue` — only `ProfileAvatar.vue` ever includes that key.
                 */
                expect(
                    Object.keys(
                        contractRequest(schemas.UpdateAccountBody, last.data) as object
                    ).toSorted()
                ).toEqual(
                    ['username', 'locale', 'phone', 'website', 'analyticsConsent'].toSorted()
                );
                expect(last.data.username).toBe('ada2');
            });
    });
});

describe('requestEmailChange', () => {
    it('posts the address to its own door and refetches the profile, never a PATCH', () => {
        const store = useAccountProfileStore();

        return store
            .fetchProfile(true)
            .then(() => store.requestEmailChange('new@example.com'))
            .then(() => {
                const writes = vi
                    .mocked(orvalMutator)
                    .mock.calls.map(
                        (call) => call[0] as { url: string; method?: string; data?: unknown }
                    )
                    .filter(({ method }) => method?.toUpperCase() !== 'GET');

                expect(writes.map(({ method, url }) => `${method?.toUpperCase()} ${url}`)).toEqual([
                    'POST /account/email-change'
                ]);
                expect(contractRequest(schemas.RequestEmailChangeBody, writes[0]?.data)).toEqual({
                    email: 'new@example.com'
                });
            });
    });

    it.each([
        ['the answer was lost', 0],
        ['a gateway answered for the server with a 502', 502],
        ['a gateway answered for the server with a 504', 504]
    ])('counts as done when %s and the address waits', (_name, status) => {
        responses['GET /account'] = accountView({ ...USER, pendingEmail: 'new@example.com' });
        vi.mocked(orvalMutator).mockRejectedValueOnce(aProblem(status, []));

        return expect(
            useAccountProfileStore().requestEmailChange(' New@Example.com ')
        ).resolves.toBeUndefined();
    });

    it('rejects with the same error when the answer was lost and nothing waits', () => {
        const lost = aProblem(0, []);
        vi.mocked(orvalMutator).mockRejectedValueOnce(lost);

        return expect(useAccountProfileStore().requestEmailChange('new@example.com')).rejects.toBe(
            lost
        );
    });

    it('reads nothing for the next person when the answer is lost after they signed in', () => {
        const lost = aProblem(0, []);
        const answer = Promise.withResolvers<undefined>();
        held['POST /account/email-change'] = answer.promise;
        useSessionStore().setViewer({ id: 'u1', email: USER.email });
        const asking = useAccountProfileStore().requestEmailChange('new@example.com');
        useSessionStore().setViewer({ id: 'u2', email: 'next@example.com' });
        answer.reject(lost);

        return expect(asking)
            .rejects.toBe(lost)
            .then(() => expect(requestedUrls()).not.toContain('/account'));
    });
});

describe('locale preference', () => {
    it('persists the chosen language through PATCH /account', () => {
        const store = useAccountProfileStore();

        return store
            .fetchProfile(true)
            .then(() => store.updateProfile({ locale: 'it' }))
            .then(() => {
                const patch = vi
                    .mocked(orvalMutator)
                    .mock.calls.map(
                        (call) =>
                            call[0] as { method?: string; url: string; data?: { locale?: string } }
                    )
                    .find(
                        (call) => call.method?.toUpperCase() === 'PATCH' && call.url === '/account'
                    );
                // The record carries the language, so the next login can re-apply it.
                expect(patch?.data?.locale).toBe('it');
            });
    });
});

describe('the account deletion flow', () => {
    it('ends the local session and answers the erasure date once the account is locked', () => {
        const profile = useAccountProfileStore();

        return useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => profile.requestAccountDelete())
            .then((schedule) => {
                const session = useSessionStore();

                /**
                 * The server ended every session in the same write: keeping this one would hold
                 * a token the next request finds dead.
                 */
                expect(requestedUrls().at(-1)).toBe('/account');
                expect(schedule).toEqual({
                    requestedAt: '2026-10-24T10:00:00.000Z',
                    purgeAt: '2026-11-23T10:00:00.000Z'
                });
                expect(useCredentialStore().accessToken).toBeUndefined();
                expect(session.isAuth).toBe(false);
                expect(profile.profile).toBeUndefined();
            });
    });

    it('restores with the mailed token and signs nobody in', () => {
        const session = useSessionStore();

        return useAccountProfileStore()
            .restoreAccount('restore-token')
            .then(() => {
                expect(requestedUrls().at(-1)).toBe('/account/restore');
                expect(session.isAuth).toBe(false);
            });
    });
});

describe('requestAccountExport', () => {
    it('answers the export and its status from POST /account/export, and carries no data', () =>
        useAccountProfileStore()
            .requestAccountExport()
            .then((data) => {
                // The write drops the tag held for `/account`; the profile is read again to hand it back.
                expect(requestedUrls()).toEqual(['/account/export', '/account']);
                expect(data).toEqual(EXPORT);
            }));
});

describe('fetchAccountExport', () => {
    it('reads where the export stands from GET /account/export', () =>
        useAccountProfileStore()
            .fetchAccountExport()
            .then((data) => {
                expect(requestedUrls().at(-1)).toBe('/account/export');
                expect(data).toEqual(EXPORT);
            }));

    it('answers nothing when there is no export: a 404', () => {
        vi.mocked(orvalMutator).mockRejectedValueOnce({ status: 404 });

        return useAccountProfileStore()
            .fetchAccountExport()
            .then((data) => expect(data).toBeUndefined());
    });

    it('rejects with that very error for anything but a 404', () => {
        const failure = { status: 500 };
        vi.mocked(orvalMutator).mockRejectedValueOnce(failure);

        return useAccountProfileStore()
            .fetchAccountExport()
            .then(
                () => {
                    throw new Error('fetchAccountExport() should have rejected');
                },
                (error: unknown) => expect(error).toBe(failure)
            );
    });
});

describe('downloadAccountExport', () => {
    it('returns the file GET /account/export/file sends, under the server-chosen name', () =>
        useAccountProfileStore()
            .downloadAccountExport()
            .then((file) => {
                expect(requestedUrls().at(-1)).toBe('/account/export/file');
                expect(file).toBeInstanceOf(File);
                expect(file).toHaveProperty('name', 'account-export-2026-09-07.json');
            }));
});

describe('the self-service actions', () => {
    it('changePassword sends all three fields and adopts the rotated access token', () =>
        useAccountProfileStore()
            .changePassword('old-secret', 'New-secret-1!', 'New-secret-1!')
            .then(() => {
                // The write drops the tag held for `/account`; the profile is read again to hand it back.
                expect(requestedUrls()).toEqual(['/account/password', '/account']);
                const last = vi.mocked(orvalMutator).mock.calls[0][0] as {
                    url: string;
                    data: Record<string, unknown>;
                };
                expect(
                    Object.keys(
                        contractRequest(schemas.ChangePasswordBody, last.data) as object
                    ).toSorted()
                ).toEqual(['currentPassword', 'password', 'passwordConfirm'].toSorted());
                /**
                 * The API revoked every other session and re-keyed this one; running on with the
                 * old token is the regression this pins against.
                 */
                expect(useCredentialStore().accessToken).toBe('rotated-jwt');
            }));

    it('confirmEmailVerification refetches the profile only for a live session', () => {
        const profile = useAccountProfileStore();
        // Guest first: spend a token with no session — no profile call may follow.
        return profile
            .confirmEmailVerification('a-token')
            .then(() => {
                expect(requestedUrls()).toEqual(['/account/email-verification/confirm']);
            })
            .then(() => useAccountAuthStore().login('ada@example.com', 'hunter2hunter2'))
            .then(() => profile.confirmEmailVerification('a-token'))
            .then(() => {
                /**
                 * Authenticated: the freshly verified record is pulled back in, and the rules
                 * that go with it follow.
                 * Unordered: the rules are fetched without being awaited — a shell that blocked on
                 * learning what to hide would be worse than one that hides too much for a moment
                 * — so the order they land in, and the idle-clock read after them, are not facts
                 * worth pinning.
                 */
                expect(requestedUrls().slice(-3)).toEqual(expect.arrayContaining(['/account']));
            });
    });

    describe('a Verify that got no answer, or a refusal', () => {
        const UNVERIFIED = { id: 'u1', email: USER.email, verified: false };
        const VERIFIED_AT = '2026-10-24T10:00:00.000Z';

        it.each([
            ['the answer was lost', 0],
            ['the link was refused', 422]
        ])('counts as confirmed when %s and the account says so', (_name, status) => {
            useSessionStore().setViewer(UNVERIFIED);
            responses['GET /account'] = accountView({ ...USER, verifiedAt: VERIFIED_AT });
            vi.mocked(orvalMutator).mockRejectedValueOnce(aProblem(status, []));

            return useAccountProfileStore()
                .confirmEmailVerification('a-token')
                .then(() => expect(useSessionStore().viewer?.verified).toBe(true));
        });

        it('rejects with the same error while the account is still unverified', () => {
            useSessionStore().setViewer(UNVERIFIED);
            const refusal = aProblem(422, []);
            vi.mocked(orvalMutator).mockRejectedValueOnce(refusal);

            return expect(
                useAccountProfileStore().confirmEmailVerification('a-token')
            ).rejects.toBe(refusal);
        });

        it.each([
            ['a guest', undefined],
            ['somebody verified before the press', { ...UNVERIFIED, verified: true }]
        ])('reads nothing for %s', (_name, viewer) => {
            useSessionStore().setViewer(viewer);
            const refusal = aProblem(422, []);
            vi.mocked(orvalMutator).mockRejectedValueOnce(refusal);

            return expect(useAccountProfileStore().confirmEmailVerification('a-token'))
                .rejects.toBe(refusal)
                .then(() => expect(requestedUrls()).not.toContain('/account'));
        });

        it('reads nothing for the next person when the refusal comes after they signed in', () => {
            const refusal = aProblem(422, []);
            const answer = Promise.withResolvers<undefined>();
            held['POST /account/email-verification/confirm'] = answer.promise;
            useSessionStore().setViewer(UNVERIFIED);
            const asking = useAccountProfileStore().confirmEmailVerification('a-token');
            useSessionStore().setViewer({ ...UNVERIFIED, id: 'u2', email: 'next@example.com' });
            answer.reject(refusal);

            return expect(asking)
                .rejects.toBe(refusal)
                .then(() => expect(requestedUrls()).not.toContain('/account'));
        });
    });

    it('fetchProfile hands its per-call options to the transport', () =>
        useAccountProfileStore()
            .fetchProfile(true, undefined, { headers: { 'Session-Passive': 'true' } })
            .then(() => {
                expect(vi.mocked(orvalMutator).mock.calls.at(-1)?.[1]).toMatchObject({
                    headers: { 'Session-Passive': 'true' }
                });
            }));

    it("undoEmailChange posts the token, refetches nothing and drops this tab's dead session", () => {
        const profile = useAccountProfileStore();

        return useAccountAuthStore()
            .login('ada@example.com', 'hunter2hunter2')
            .then(() => {
                const before = requestedUrls().length;
                return profile.undoEmailChange('a-token').then(() => before);
            })
            .then((before) => {
                expect(requestedUrls().slice(before)).toEqual(['/account/email-change/undo']);
                expect(useSessionStore().isAuth).toBe(false);
                expect(useCredentialStore().accessToken).toBeUndefined();
                expect(profile.profile).toBeUndefined();
            });
    });

    describe('confirmEmailChange', () => {
        beforeEach(() => useAccountAuthStore().login('ada@example.com', 'hunter2hunter2'));

        it('asks nothing more for a guest', () => {
            useCredentialStore().clearSession();

            return confirmNewAddress().then((urls) => {
                expect(urls).toEqual(['/account/email-change/confirm']);
            });
        });

        /** What a signed-in confirm sends, in order: the token is renewed while it still can be. */
        const SIGNED_IN_CALLS = [
            '/account/sessions/current/touch',
            '/account/email-change/confirm',
            '/account'
        ];

        it("ends this tab's session quietly when the server ended it", () => {
            refuseAccountRead(401);

            return confirmNewAddress().then((urls) => {
                expect(urls).toEqual(SIGNED_IN_CALLS);
                // The mark that keeps the 401 from a refresh and from "your session has expired".
                expect(vi.mocked(orvalMutator).mock.calls.at(-1)?.[1]).toMatchObject({
                    _refreshed: true
                });
                expect(useSessionStore().isAuth).toBe(false);
                expect(useSessionStore().expiredSignal).toBe(0);
                expect(useAccountProfileStore().profile).toBeUndefined();
            });
        });

        it.each([
            ["the session is somebody else's and still alive", undefined],
            ['the server could not say', 503]
        ])('keeps the session when %s', (_name, status) => {
            if (status) refuseAccountRead(status);

            return confirmNewAddress().then((urls) => {
                // Nothing changed for whoever is signed in here: the answer is not fetched again.
                expect(urls).toEqual(SIGNED_IN_CALLS);
                expect(useSessionStore().isAuth).toBe(true);
            });
        });
    });
});

/** How many `GET /account` the transport has seen. */
const accountReads = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter(
            ([config]) => config.method?.toUpperCase() === 'GET' && config.url === '/account'
        ).length;

/**
 * Holds the answer of one route until the returned `release` runs.
 *
 * @param route - the `METHOD /path` key
 * @returns the function that lets the answer through
 */
const hold = (route: string) => {
    const gate = Promise.withResolvers<undefined>();
    held[route] = gate.promise;
    return () => {
        gate.resolve(undefined);
    };
};

/**
 * Reads the account while the guest cookie says no, and answers what Umami was told.
 *
 * @param account - the account's own stored answer, `undefined` for never asked
 */
const umamiToldAfterFetch = (account: boolean | undefined) => {
    setCookie('analyticsConsent', 'denied', { path: '/' });
    responses['GET /account'] = accountView({ ...USER, analyticsConsent: account });
    const setUmamiConsent = vi
        .spyOn(useObservabilityStore(), 'setUmamiConsent')
        .mockReturnValue(false);
    return useAccountProfileStore()
        .fetchProfile(true)
        .then(() => setUmamiConsent);
};

/**
 * What a profile read tells the trackers: Umami follows the account's own answer, over the guest cookie.
 */
describe('fetchProfile and the trackers', () => {
    afterEach(() => deleteCookie('analyticsConsent'));

    it('holds Umami for an account that never answered while the guest cookie says no', () =>
        umamiToldAfterFetch(undefined).then((spy) => {
            expect(spy).toHaveBeenCalledWith(false);
        }));

    it("follows the account's yes over the guest cookie's no", () =>
        umamiToldAfterFetch(true).then((spy) => {
            expect(spy).toHaveBeenCalledWith(true);
        }));

    it('records the account answer before it tells Umami, so Umami reads the effective one', () => {
        responses['GET /account'] = accountView({ ...USER, analyticsConsent: true });
        const answerSeen: (boolean | undefined)[] = [];
        vi.spyOn(useObservabilityStore(), 'setUmamiConsent').mockImplementation(() => {
            answerSeen.push(useAnalyticsConsentStore().effectiveAnswer);
            return false;
        });

        return useAccountProfileStore()
            .fetchProfile(true)
            .then(() => {
                expect(answerSeen).toEqual([true]);
            });
    });
});

/**
 * An answer asked for by one person, landing when another (or nobody) is there: it is not for
 * them, so it publishes nothing, moves no tracker and triggers no read as the wrong person.
 */
describe('an answer that lands after the person left', () => {
    /** The person who asked, and the one who takes over. */
    const A = { id: 'u1', email: 'a@example.com' };
    const B = { id: 'u2', email: 'b@example.com' };

    describe('fetchProfile', () => {
        it('stores nothing and moves no tracker when the person signed out meanwhile', () => {
            responses['GET /account'] = accountView({ ...USER, analyticsConsent: true });
            useSessionStore().setViewer(A);
            const release = hold('GET /account');

            const read = useAccountProfileStore().fetchProfile(true);
            useCredentialStore().clearSession();
            release();

            return read.then((result) => {
                expect(result).toBeUndefined();
                expect(useSessionStore().viewer).toBeUndefined();
                expect(useAccountProfileStore().profile).toBeUndefined();
                expect(useAnalyticsConsentStore().effective).toBe('unknown');
            });
        });

        it('leaves the next person alone when they signed in meanwhile', () => {
            useSessionStore().setViewer(A);
            const release = hold('GET /account');

            const read = useAccountProfileStore().fetchProfile(true);
            useSessionStore().setViewer(B);
            release();

            return read.then((result) => {
                expect(result).toBeUndefined();
                expect(useSessionStore().viewer?.id).toBe('u2');
                expect(useAccountProfileStore().profile).toBeUndefined();
            });
        });

        it('still publishes a first read, even when a viewer lands meanwhile', () => {
            const release = hold('GET /account');

            const read = useAccountProfileStore().fetchProfile(true);
            useSessionStore().setViewer(B);
            release();

            return read.then(() => {
                expect(useSessionStore().viewer?.id).toBe('u1');
                expect(useAccountProfileStore().profile).toMatchObject({ id: 'u1' });
            });
        });

        it("never drops a sign-in's own answer (`known`)", () => {
            useSessionStore().setViewer(A);

            const read = useAccountProfileStore().fetchProfile(
                true,
                contractBody<AccountView>(
                    schemas.GetAccountResponse,
                    accountView({ ...USER, id: 'u2' })
                )
            );
            useSessionStore().setViewer(B);

            return read.then(() => {
                expect(useSessionStore().viewer?.id).toBe('u2');
                expect(useAccountProfileStore().profile).toMatchObject({ id: 'u2' });
            });
        });
    });

    describe('updateProfile', () => {
        it('resolves with the write but publishes nothing and reads nothing as a guest', () => {
            const profile = useAccountProfileStore();
            return profile
                .fetchProfile(true)
                .then(() => {
                    const release = hold('PATCH /account');
                    const reads = accountReads();
                    const write = profile.updateProfile({ username: 'ada2' });
                    useCredentialStore().clearSession();
                    release();
                    return write.then((result) => ({ result, reads }));
                })
                .then(({ result, reads }) => {
                    expect(result).toMatchObject({ username: 'ada2' });
                    expect(useSessionStore().viewer).toBeUndefined();
                    expect(accountReads()).toBe(reads);
                });
        });

        it('publishes nothing and reads nothing as the next person', () => {
            const profile = useAccountProfileStore();
            return profile
                .fetchProfile(true)
                .then(() => {
                    const release = hold('PATCH /account');
                    const reads = accountReads();
                    const write = profile.updateProfile({ username: 'ada2' });
                    useSessionStore().setViewer(B);
                    release();
                    return write.then(() => reads);
                })
                .then((reads) => {
                    expect(useSessionStore().viewer?.id).toBe('u2');
                    expect(accountReads()).toBe(reads);
                });
        });

        it('still publishes and refetches for the same person', () => {
            const profile = useAccountProfileStore();
            return profile.fetchProfile(true).then(() => {
                const reads = accountReads();
                return profile.updateProfile({ username: 'ada2' }).then(() => {
                    expect(accountReads()).toBe(reads + 1);
                });
            });
        });
    });

    describe('changePassword', () => {
        it('refuses to adopt the token of the person who left, and reads nothing', () => {
            useSessionStore().setViewer(A);
            useCredentialStore().setAccessToken('a-token');
            const release = hold('POST /account/password');
            const reads = accountReads();

            const change = useAccountProfileStore().changePassword(
                'old',
                'New-secret-1!',
                'New-secret-1!'
            );
            useSessionStore().setViewer(B);
            useCredentialStore().setAccessToken('b-token');
            release();

            return expect(change)
                .rejects.toThrow('REAUTH_VIEWER_CHANGED')
                .then(() => {
                    expect(useCredentialStore().accessToken).toBe('b-token');
                    expect(accountReads()).toBe(reads);
                });
        });
    });
});
