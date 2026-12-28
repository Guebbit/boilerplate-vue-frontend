/**
 * @module
 * Unit tests for `useAccountTwoFactorStore()`: the enrollment machine (setup → confirm → backup codes),
 * the login-time challenge (send → submit, adopting the session on success), the `resendAfter`
 * countdown, and a 429 surfacing untouched for the view to branch on. Mocks only the transport,
 * same pattern as `sessions.spec.ts` and `auth-session.spec.ts`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';

import { flushPromises } from '@vue/test-utils';
import { useAccountTwoFactorStore } from '../stores/two-factor.ts';
import { useAccountDeletionRestoreStore } from '../stores/deletion-restore.ts';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import { useCredentialStore } from '../stores/credential.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { orvalMutator } from '@/infrastructure/http';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import {
    contractRequest,
    parseOrvalFixture
} from '../../../../tests/support/unit/orval-fixture-schema.ts';

import * as schemas from '@api/schemas';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';

wireModulesIntoCore();

/**
 * A rejection marker: an entry shaped this way makes the mocked transport reject instead of
 * resolve, for the 429/wrong-code cases.
 */
interface RejectWith {
    __reject: unknown;
}

/** Whether a canned response should reject instead of resolve. */
const isRejectWith = (value: unknown): value is RejectWith =>
    typeof value === 'object' && value !== null && '__reject' in value;

/** Canned response per `METHOD /url` key; a `{ __reject }` entry makes the call reject. */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        const entry = responses[key];
        return isRejectWith(entry)
            ? // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- simulating the API's own reject envelope, a plain object, exactly as `onResponseReject` produces it
              Promise.reject(entry.__reject)
            : Promise.resolve(parseOrvalFixture(config.method, config.url, entry));
    })
}));

/** The store the write cases drive. */
type Store = ReturnType<typeof useAccountTwoFactorStore>;

/** URLs of every request the mocked transport has seen, in call order. */
const requestedUrls = () =>
    vi.mocked(orvalMutator).mock.calls.map((call) => (call[0] as { url: string }).url);

/** The status answer for an account with two-factor off. */
const STATUS_OFF = {
    enabled: false,
    methods: [],
    available: [],
    backupCodesRemaining: 0
};

/**
 * Holds the next transport call open, so a loading flag can be read mid-flight.
 *
 * @returns The release function; calling it lets the gated call resolve.
 */
const gateNextCall = () => {
    let release: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => {
        release = resolve;
    });
    const send = vi.mocked(orvalMutator).getMockImplementation()!;
    vi.mocked(orvalMutator).mockImplementationOnce((config, options) =>
        gate.then(() => send(config, options))
    );
    return () => release?.();
};

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    // No entry of another case is read.
    queryClient.clear();
    responses = {
        /**
         * The caller's own rules. The session store fetches these for every identified viewer,
         * so every spec that logs somebody in needs an answer for them.
         */
        'GET /account/2fa': STATUS_OFF,
        // Every 2FA write reads the profile again: it changed the user record.
        'GET /account': accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com',
            role: 'customer'
        })
    };
});

describe('fetchStatus', () => {
    it('loads the account status', () => {
        const store = useAccountTwoFactorStore();
        return store.fetchStatus().then(() => {
            expect(store.status).toEqual(STATUS_OFF);
        });
    });
});

describe('the enrollment machine', () => {
    it('a device method (no delivery) resolves with the secret and otpauth URI, never cached on the store', () => {
        responses['POST /account/2fa/methods/totp/setup'] = {
            method: 'totp',
            delivers: false,
            secret: 'JBSWY3DPEHPK3PXP',
            otpauthUri: 'otpauth://totp/x'
        };
        const store = useAccountTwoFactorStore();
        return store.setupMethod('totp').then((payload) => {
            expect(payload).toMatchObject({ delivers: false, secret: 'JBSWY3DPEHPK3PXP' });
            expect(store).not.toHaveProperty('setup');
            expect(store.delivery).toBeUndefined();
        });
    });

    it('a delivered method resolves with the setup payload AND starts the resend countdown', () => {
        responses['POST /account/2fa/methods/email/setup'] = {
            method: 'email',
            delivers: true,
            sentTo: 'a***a@example.com',
            resendAfter: 30,
            expiresAt: '2026-01-01T00:10:00.000Z'
        };
        const store = useAccountTwoFactorStore();
        return store.setupMethod('email').then((payload) => {
            expect(payload).toMatchObject({ delivers: true, sentTo: 'a***a@example.com' });
            expect(store.delivery).toMatchObject({ sentTo: 'a***a@example.com', resendAfter: 30 });
            expect(store.secondsUntilResend).toBeGreaterThan(0);
        });
    });

    it.each([
        [
            'a confirm',
            'POST /account/2fa/methods/email/confirm',
            { method: 'email', backupCodes: ['aaa-111'], backupCodesRemaining: 1 },
            (store: Store) => store.confirmMethod('email', '123456')
        ],
        [
            'a regeneration',
            'POST /account/2fa/backup-codes',
            { backupCodes: ['aaa-111'], backupCodesRemaining: 1 },
            (store: Store) => store.regenerateBackupCodes('123456')
        ]
    ])(
        'hands out the codes of %s before the account is read again',
        (_name, key, answer, write) => {
            responses[key] = answer;
            const send = vi.mocked(orvalMutator).getMockImplementation()!;
            // The two reads after the write never answer.
            vi.mocked(orvalMutator).mockImplementation((config, options) =>
                config.method?.toUpperCase() === 'GET'
                    ? new Promise(() => undefined)
                    : send(config, options)
            );

            return Promise.race([
                write(useAccountTwoFactorStore()).then((result) => result?.backupCodes),
                flushPromises().then(() => 'still waiting')
            ])
                .then((first) => {
                    expect(first).toEqual(['aaa-111']);
                })
                .finally(() => vi.mocked(orvalMutator).mockImplementation(send));
        }
    );

    it('confirming the FIRST factor resolves with backup codes, refreshes status, never caches the secret', () => {
        responses['POST /account/2fa/methods/email/confirm'] = {
            method: 'email',
            backupCodes: ['aaa-111', 'bbb-222'],
            backupCodesRemaining: 2
        };
        responses['GET /account/2fa'] = {
            enabled: true,
            methods: [{ method: 'email', delivers: true, target: 'a***a@example.com' }],
            available: [],
            backupCodesRemaining: 2
        };
        const store = useAccountTwoFactorStore();
        return store.confirmMethod('email', '123456').then((confirmed) => {
            expect(confirmed?.backupCodes).toEqual(['aaa-111', 'bbb-222']);
            expect(store).not.toHaveProperty('confirmed');
            expect(store.status?.enabled).toBe(true);
        });
    });

    it('confirming a SECOND factor returns no backup codes — never presented as "no codes exist"', () => {
        responses['POST /account/2fa/methods/totp/confirm'] = {
            method: 'totp',
            backupCodesRemaining: 7
        };
        const store = useAccountTwoFactorStore();
        return store.confirmMethod('totp', '123456').then((confirmed) => {
            expect(confirmed?.backupCodes).toBeUndefined();
            expect(confirmed?.backupCodesRemaining).toBe(7);
        });
    });

    it('clearSetup drops the resend cooldown', () => {
        responses['POST /account/2fa/methods/email/setup'] = {
            method: 'email',
            delivers: true,
            sentTo: 'a***a@example.com',
            resendAfter: 30,
            expiresAt: '2026-01-01T00:10:00.000Z'
        };
        const store = useAccountTwoFactorStore();
        return store.setupMethod('email').then(() => {
            expect(store.secondsUntilResend).toBeGreaterThan(0);
            store.clearSetup();
            expect(store.secondsUntilResend).toBe(0);
        });
    });

    it('a 429 resend-too-soon rejection still reaches the caller, but starts the cooldown first', () => {
        responses['POST /account/2fa/methods/email/setup'] = {
            __reject: aProblem(429, [
                {
                    code: 'TWO_FACTOR_RESEND_TOO_SOON',
                    message: 'wait',
                    details: { retryAfter: 12 }
                }
            ])
        };
        const store = useAccountTwoFactorStore();
        return expect(store.setupMethod('email'))
            .rejects.toMatchObject({
                errors: [{ code: 'TWO_FACTOR_RESEND_TOO_SOON' }]
            })
            .then(() => {
                /**
                 * The button must not be hammerable while the SERVER is still refusing it — the
                 * countdown starts from its own `retryAfter`, not only from a successful send.
                 */
                expect(store.secondsUntilResend).toBe(12);
            });
    });

    it('a rejection with no retryAfter leaves the cooldown untouched', () => {
        responses['POST /account/2fa/methods/email/setup'] = {
            __reject: aProblem(400, [{ code: 'INVALID_METHOD', message: 'nope' }])
        };
        const store = useAccountTwoFactorStore();
        return expect(store.setupMethod('email'))
            .rejects.toMatchObject({ errors: [{ code: 'INVALID_METHOD' }] })
            .then(() => {
                expect(store.secondsUntilResend).toBe(0);
            });
    });

    it('regenerateBackupCodes resolves with the fresh set and refetches status, never caches it', () => {
        responses['POST /account/2fa/backup-codes'] = {
            backupCodes: ['ccc-333', 'ddd-444'],
            backupCodesRemaining: 10
        };
        responses['GET /account/2fa'] = {
            enabled: true,
            methods: [{ method: 'email', delivers: true, target: 'a***a@example.com' }],
            available: [],
            backupCodesRemaining: 10
        };
        const store = useAccountTwoFactorStore();
        return store.regenerateBackupCodes('123456').then((regenerated) => {
            expect(regenerated?.backupCodes).toEqual(['ccc-333', 'ddd-444']);
            expect(store).not.toHaveProperty('confirmed');
            expect(store.status?.backupCodesRemaining).toBe(10);
        });
    });

    it('a confirm that armed the account still resolves with its codes when the refresh after it fails', () => {
        responses['POST /account/2fa/methods/email/confirm'] = {
            method: 'email',
            backupCodes: ['aaa-111', 'bbb-222'],
            backupCodesRemaining: 2
        };
        responses['GET /account/2fa'] = {
            __reject: aProblem(500, [{ code: 'INTERNAL_SERVER_ERROR', message: 'Down.' }])
        };
        const store = useAccountTwoFactorStore();
        return store.confirmMethod('email', '123456').then((confirmed) => {
            expect(confirmed?.backupCodes).toEqual(['aaa-111', 'bbb-222']);
        });
    });

    it('a regenerate resolves with the fresh set when the refresh fails, so a retry mints no second one', () => {
        responses['POST /account/2fa/backup-codes'] = {
            backupCodes: ['ccc-333', 'ddd-444'],
            backupCodesRemaining: 10
        };
        responses['GET /account/2fa'] = {
            __reject: aProblem(500, [{ code: 'INTERNAL_SERVER_ERROR', message: 'Down.' }])
        };
        const store = useAccountTwoFactorStore();
        return store.regenerateBackupCodes('123456').then((regenerated) => {
            expect(regenerated?.backupCodes).toEqual(['ccc-333', 'ddd-444']);
        });
    });

    it('a remove and a disable resolve when the refresh fails, the write having worked', () => {
        responses['POST /account/2fa/methods/email/remove'] = {};
        responses['POST /account/2fa/disable'] = {};
        responses['GET /account/2fa'] = {
            __reject: aProblem(500, [{ code: 'INTERNAL_SERVER_ERROR', message: 'Down.' }])
        };
        const store = useAccountTwoFactorStore();
        return expect(
            store.removeMethod('email', '123456').then(() => store.disableAll('123456'))
        ).resolves.toEqual({});
    });

    it('removeMethod and disableAll each refetch status afterward', () => {
        responses['POST /account/2fa/methods/email/remove'] = {};
        responses['POST /account/2fa/disable'] = {};
        const store = useAccountTwoFactorStore();
        return store
            .removeMethod('email', '123456')
            .then(() => store.disableAll('123456'))
            .then(() => {
                expect(requestedUrls().filter((url) => url === '/account/2fa')).toHaveLength(2);
            });
    });
});

describe('a write that changes the user record reads the profile again', () => {
    /**
     * The write drops the tag held for `/account`; the read hands it back, so the profile's next
     * save is still checked.
     */
    it.each([
        [
            'setupMethod',
            'POST /account/2fa/methods/email/setup',
            (s: Store) => s.setupMethod('email')
        ],
        [
            'confirmMethod',
            'POST /account/2fa/methods/email/confirm',
            (s: Store) => s.confirmMethod('email', '123456')
        ],
        [
            'removeMethod',
            'POST /account/2fa/methods/email/remove',
            (s: Store) => s.removeMethod('email', '123456')
        ],
        ['disableAll', 'POST /account/2fa/disable', (s: Store) => s.disableAll('123456')],
        [
            'regenerateBackupCodes',
            'POST /account/2fa/backup-codes',
            (s: Store) => s.regenerateBackupCodes('123456')
        ]
    ])('%s', (_name, key, write) => {
        responses['POST /account/2fa/methods/email/setup'] = {
            method: 'email',
            delivers: false
        };
        responses['POST /account/2fa/methods/email/confirm'] = {
            method: 'email',
            backupCodesRemaining: 0
        };
        responses['POST /account/2fa/methods/email/remove'] = {};
        responses['POST /account/2fa/disable'] = {};
        responses['POST /account/2fa/backup-codes'] = { backupCodes: [], backupCodesRemaining: 0 };

        return write(useAccountTwoFactorStore()).then(() => {
            const urls = vi
                .mocked(orvalMutator)
                .mock.calls.map(
                    (call) =>
                        `${(call[0] as { method: string }).method.toUpperCase()} ${(call[0] as { url: string }).url}`
                );
            expect(urls).toContain(key);
            expect(urls).toContain('GET /account');
        });
    });
});

describe('every write reaches the API each time', () => {
    it('a second setup, a second removal and a second regeneration are not answered from the cache', () => {
        responses['POST /account/2fa/methods/email/setup'] = {
            method: 'email',
            delivers: true,
            sentTo: 'a***a@example.com',
            resendAfter: 30,
            expiresAt: '2026-01-01T00:10:00.000Z'
        };
        responses['POST /account/2fa/methods/email/remove'] = {};
        responses['POST /account/2fa/backup-codes'] = {
            backupCodes: ['aaa-111'],
            backupCodesRemaining: 10
        };
        const store = useAccountTwoFactorStore();
        return store
            .setupMethod('email')
            .then(() => store.setupMethod('email'))
            .then(() => store.removeMethod('email', '111111'))
            .then(() => store.removeMethod('email', '222222'))
            .then(() => store.regenerateBackupCodes('111111'))
            .then(() => store.regenerateBackupCodes('222222'))
            .then(() => {
                const urls = requestedUrls();
                expect(urls.filter((url) => url.endsWith('/setup'))).toHaveLength(2);
                expect(
                    urls.filter((url) => url === '/account/2fa/methods/email/remove')
                ).toHaveLength(2);
                expect(urls.filter((url) => url === '/account/2fa/backup-codes')).toHaveLength(2);
            });
    });

    it('a second confirm and a second disable are not answered from the cache either', () => {
        responses['POST /account/2fa/methods/email/confirm'] = {
            method: 'email',
            backupCodes: [],
            backupCodesRemaining: 10
        };
        responses['POST /account/2fa/disable'] = {};
        const store = useAccountTwoFactorStore();
        return store
            .confirmMethod('email', '111111')
            .then(() => store.confirmMethod('email', '222222'))
            .then(() => store.disableAll('111111'))
            .then(() => store.disableAll('222222'))
            .then(() => {
                const urls = requestedUrls();
                expect(urls.filter((url) => url.endsWith('/confirm'))).toHaveLength(2);
                expect(urls.filter((url) => url === '/account/2fa')).toHaveLength(4);
            });
    });
});

describe('proving a factor before changing one', () => {
    it('setupMethod sends the code in the body, and nothing for the first factor', () => {
        responses['POST /account/2fa/methods/totp/setup'] = {
            method: 'totp',
            delivers: false,
            secret: 'JBSWY3DPEHPK3PXP',
            otpauthUri: 'otpauth://totp/x'
        };
        const store = useAccountTwoFactorStore();
        return store
            .setupMethod('totp')
            .then(() => store.setupMethod('totp', '123456'))
            .then(() => {
                const bodies = vi
                    .mocked(orvalMutator)
                    .mock.calls.filter((call) =>
                        (call[0] as { url: string }).url.endsWith('/setup')
                    )
                    .map((call) => (call[0] as { data?: unknown }).data);
                expect(bodies).toEqual([undefined, { code: '123456' }]);
            });
    });

    it('sendMethodCode mails the account and starts the resend cooldown', () => {
        responses['POST /account/2fa/methods/email/send'] = {
            method: 'email',
            sentTo: 'a***a@example.com',
            resendAfter: 30,
            expiresAt: '2026-01-01T00:10:00.000Z'
        };
        const store = useAccountTwoFactorStore();
        return store.sendMethodCode('email').then((payload) => {
            expect(payload).toMatchObject({ sentTo: 'a***a@example.com' });
            expect(requestedUrls()).toEqual(['/account/2fa/methods/email/send']);
            expect(store.secondsUntilResend).toBeGreaterThan(0);
        });
    });
});

describe('the resend countdown', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('ticks down to zero and stops counting', () => {
        responses['POST /account/2fa/methods/email/setup'] = {
            method: 'email',
            delivers: true,
            sentTo: 'a***a@example.com',
            resendAfter: 2,
            expiresAt: '2026-01-01T00:10:00.000Z'
        };
        const store = useAccountTwoFactorStore();
        return store.setupMethod('email').then(() => {
            expect(store.secondsUntilResend).toBe(2);
            vi.advanceTimersByTime(3000);
            expect(store.secondsUntilResend).toBe(0);
        });
    });
});

describe('the login-time challenge', () => {
    const MFA_OUTCOME = {
        kind: 'mfa' as const,
        challenge: 'claim-check-token',
        expiresAt: '2026-01-01T00:05:00.000Z',
        methods: [{ method: 'email', delivers: true, target: 'a***a@example.com' }],
        defaultMethod: 'email'
    };

    it('sendLoginCode delivers a code against the live challenge and tracks its resend cooldown', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(MFA_OUTCOME, false);
        responses['POST /account/login/2fa/send'] = {
            method: 'email',
            sentTo: 'a***a@example.com',
            resendAfter: 15,
            expiresAt: '2026-01-01T00:05:00.000Z'
        };
        return store.sendLoginCode('email').then(() => {
            const last = vi.mocked(orvalMutator).mock.calls.at(-1)![0] as {
                url: string;
                data: Record<string, unknown>;
            };
            expect(last.url).toBe('/account/login/2fa/send');
            expect(contractRequest(schemas.SendTwoFactorCodeBody, last.data)).toEqual({
                challenge: 'claim-check-token',
                method: 'email'
            });
            expect(store.secondsUntilResend).toBeGreaterThan(0);
        });
    });

    it('sendLoginCode also starts the cooldown from a 429s own retryAfter', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(MFA_OUTCOME, false);
        responses['POST /account/login/2fa/send'] = {
            __reject: aProblem(429, [
                {
                    code: 'TWO_FACTOR_RESEND_TOO_SOON',
                    message: 'wait',
                    details: { retryAfter: 20 }
                }
            ])
        };
        return expect(store.sendLoginCode('email'))
            .rejects.toMatchObject({ errors: [{ code: 'TWO_FACTOR_RESEND_TOO_SOON' }] })
            .then(() => {
                expect(store.secondsUntilResend).toBe(20);
            });
    });

    it('submitLoginCode adopts the session — token, viewer, isAuth — and clears the challenge', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(MFA_OUTCOME, false);
        responses['POST /account/login/2fa'] = { token: 'stepped-up-jwt' };
        responses['GET /account'] = accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com',
            role: 'customer'
        });

        return store.submitLoginCode('123456').then(() => {
            const session = useSessionStore();
            expect(useCredentialStore().accessToken).toBe('stepped-up-jwt');
            expect(session.isAuth).toBe(true);
            expect(store.challenge).toBeUndefined();
        });
    });

    it('submitLoginCode opens the restore offer, and adopts no session, for an account in its deletion grace', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(MFA_OUTCOME, false);
        responses['POST /account/login/2fa'] = {
            deletionPending: true,
            challenge: 'restore-claim-check',
            expiresAt: '2026-10-24T10:05:00.000Z',
            purgeAt: '2026-11-23T00:00:00.000Z'
        };

        return store.submitLoginCode('123456').then((outcome) => {
            expect(outcome).toBe('deletion-pending');
            expect(useSessionStore().isAuth).toBe(false);
            expect(store.challenge).toBeUndefined();
            expect(useAccountDeletionRestoreStore().pending?.challenge).toBe('restore-claim-check');
        });
    });

    it('submitLoginCode carries a ticked remember-me box to the API as the long tier', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(MFA_OUTCOME, true);
        responses['POST /account/login/2fa'] = { token: 'stepped-up-jwt' };
        responses['GET /account'] = accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com',
            role: 'customer'
        });

        return store.submitLoginCode('123456').then(() => {
            const last = vi
                .mocked(orvalMutator)
                .mock.calls.find(
                    (call) => (call[0] as { url: string }).url === '/account/login/2fa'
                )![0] as { data: Record<string, unknown> };
            expect(contractRequest(schemas.LoginTwoFactorBody, last.data)).toEqual({
                challenge: 'claim-check-token',
                code: '123456',
                remember: 'long'
            });
        });
    });

    it('submitLoginCode sends no tier when the box was unticked', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(MFA_OUTCOME, false);
        responses['POST /account/login/2fa'] = { token: 'stepped-up-jwt' };
        responses['GET /account'] = accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com',
            role: 'customer'
        });

        return store.submitLoginCode('123456').then(() => {
            const last = vi
                .mocked(orvalMutator)
                .mock.calls.find(
                    (call) => (call[0] as { url: string }).url === '/account/login/2fa'
                )![0] as { data: Record<string, unknown> };
            expect(last.data.remember).toBeUndefined();
        });
    });

    it('a backup code takes the same path — the server tells the two apart, not this store', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(MFA_OUTCOME, false);
        responses['POST /account/login/2fa'] = { token: 'stepped-up-jwt' };
        responses['GET /account'] = accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com',
            role: 'customer'
        });

        return store.submitLoginCode('backup-code-xyz').then(() => {
            const last = vi
                .mocked(orvalMutator)
                .mock.calls.find(
                    (call) => (call[0] as { url: string }).url === '/account/login/2fa'
                )![0] as { data: Record<string, unknown> };
            expect(contractRequest(schemas.LoginTwoFactorBody, last.data)).toEqual({
                challenge: 'claim-check-token',
                code: 'backup-code-xyz'
            });
        });
    });

    it('rejects rather than calling the API when there is no live challenge', () => {
        const store = useAccountTwoFactorStore();
        return expect(store.sendLoginCode('email'))
            .rejects.toBeInstanceOf(Error)
            .then(() => expect(store.submitLoginCode('123456')).rejects.toBeInstanceOf(Error))
            .then(() => {
                expect(requestedUrls()).toEqual([]);
            });
    });

    it('clearChallenge drops the challenge and its delivery', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(MFA_OUTCOME, false);
        store.clearChallenge();
        expect(store.challenge).toBeUndefined();
        expect(store.delivery).toBeUndefined();
    });
});

describe('the OAuth-originated login-time challenge (1b)', () => {
    const OAUTH_CHALLENGE = {
        expiresAt: '2026-01-01T00:05:00.000Z',
        methods: [{ method: 'totp', delivers: false }],
        defaultMethod: 'totp'
    };

    it('beginOAuthChallenge opens a challenge with no token of its own', () => {
        const store = useAccountTwoFactorStore();
        store.beginOAuthChallenge(OAUTH_CHALLENGE);
        expect(store.challenge).toEqual({ ...OAUTH_CHALLENGE, challenge: undefined });
    });

    it('submitLoginCode omits `challenge` from the body — the backend reads it off its own cookie', () => {
        const store = useAccountTwoFactorStore();
        store.beginOAuthChallenge(OAUTH_CHALLENGE);
        responses['POST /account/login/2fa'] = { token: 'stepped-up-jwt' };
        responses['GET /account'] = accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com',
            role: 'customer'
        });

        return store.submitLoginCode('123456').then(() => {
            const last = vi
                .mocked(orvalMutator)
                .mock.calls.find(
                    (call) => (call[0] as { url: string }).url === '/account/login/2fa'
                )![0] as { data: Record<string, unknown> };
            expect(contractRequest(schemas.LoginTwoFactorBody, last.data)).toEqual({
                code: '123456'
            });
            expect(useCredentialStore().accessToken).toBe('stepped-up-jwt');
        });
    });

    it('sendLoginCode omits `challenge` from the body too', () => {
        const store = useAccountTwoFactorStore();
        store.beginOAuthChallenge(OAUTH_CHALLENGE);
        responses['POST /account/login/2fa/send'] = {
            method: 'email',
            sentTo: 'a***a@example.com',
            resendAfter: 15,
            expiresAt: '2026-01-01T00:05:00.000Z'
        };

        return store.sendLoginCode('email').then(() => {
            const last = vi.mocked(orvalMutator).mock.calls.at(-1)![0] as {
                data: Record<string, unknown>;
            };
            expect(contractRequest(schemas.SendTwoFactorCodeBody, last.data)).toEqual({
                method: 'email'
            });
        });
    });
});

describe('per-action loading flags', () => {
    it('a send raises sendingCode alone', () => {
        responses['POST /account/2fa/methods/email/setup'] = {
            method: 'email',
            delivers: true,
            sentTo: 'a***a@example.com',
            resendAfter: 30,
            expiresAt: '2026-01-01T00:10:00.000Z'
        };
        const store = useAccountTwoFactorStore();
        const release = gateNextCall();
        const pending = store.setupMethod('email');

        expect(store.sendingCode).toBe(true);
        expect(store.confirmingCode).toBe(false);
        expect(store.mutatingWithCode).toBe(false);
        release();
        return pending.then(() => {
            expect(store.sendingCode).toBe(false);
        });
    });

    it('a confirm raises confirmingCode alone', () => {
        responses['POST /account/2fa/methods/email/confirm'] = {
            method: 'email',
            backupCodes: ['aaa-111'],
            backupCodesRemaining: 1
        };
        const store = useAccountTwoFactorStore();
        const release = gateNextCall();
        const pending = store.confirmMethod('email', '123456');

        expect(store.confirmingCode).toBe(true);
        expect(store.sendingCode).toBe(false);
        release();
        return pending.then(() => {
            expect(store.confirmingCode).toBe(false);
        });
    });

    it('all three code-proved mutations answer the one prompt flag', () => {
        responses['POST /account/2fa/methods/email/remove'] = {};
        responses['POST /account/2fa/backup-codes'] = {
            backupCodes: ['ccc-333'],
            backupCodesRemaining: 10
        };
        const store = useAccountTwoFactorStore();

        const releaseRemove = gateNextCall();
        const removing = store.removeMethod('email', '123456');
        expect(store.mutatingWithCode).toBe(true);
        releaseRemove();

        return removing
            .then(() => {
                expect(store.mutatingWithCode).toBe(false);
                const releaseRegenerate = gateNextCall();
                const regenerating = store.regenerateBackupCodes('123456');
                expect(store.mutatingWithCode).toBe(true);
                releaseRegenerate();
                return regenerating;
            })
            .then(() => {
                expect(store.mutatingWithCode).toBe(false);
            });
    });
});

/** A signed-in person, by id. */
const person = (id: string) => asStub<SessionViewer>({ id, email: `${id}@x.y` });

/** The status answer with this many backup codes left. */
const statusWith = (backupCodesRemaining: number) =>
    parseOrvalFixture('GET', '/account/2fa', { ...STATUS_OFF, backupCodesRemaining });

/** The answers a secret-carrying write gives, marked with whose they are. */
const SECRET_WRITES: Record<
    string,
    { route: string; call: (s: Store) => Promise<unknown>; answer: (mark: string) => object }
> = {
    setupMethod: {
        route: 'POST /account/2fa/methods/totp/setup',
        call: (s: Store) => s.setupMethod('totp'),
        answer: (mark: string) => ({
            method: 'totp',
            delivers: false,
            secret: mark,
            otpauthUri: 'otpauth://x'
        })
    },
    confirmMethod: {
        route: 'POST /account/2fa/methods/totp/confirm',
        call: (s: Store) => s.confirmMethod('totp', '123456'),
        answer: (mark: string) => ({
            method: 'totp',
            backupCodes: [mark],
            backupCodesRemaining: 1
        })
    },
    regenerateBackupCodes: {
        route: 'POST /account/2fa/backup-codes',
        call: (s: Store) => s.regenerateBackupCodes('123456'),
        answer: (mark: string) => ({ backupCodes: [mark], backupCodesRemaining: 1 })
    }
};

describe('the two-factor state of the person who left', () => {
    it("forgets the previous person's status when they leave, and keeps it on a refresh", () => {
        const store = useAccountTwoFactorStore();
        useSessionStore().setViewer(person('a'));

        return store
            .fetchStatus()
            .then(() => {
                useSessionStore().setViewer(asStub<SessionViewer>({ id: 'a', email: 'new@x.y' }));
                return nextTick();
            })
            .then(() => {
                expect(store.status).toEqual(STATUS_OFF);
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                expect(store.status).toBeUndefined();
            });
    });

    it('keeps a login challenge opened while nobody is signed in through the sign-in', () => {
        const store = useAccountTwoFactorStore();
        store.beginOAuthChallenge({ expiresAt: '2026-01-01T00:10:00.000Z', methods: [] });

        useSessionStore().setViewer(person('b'));

        return nextTick().then(() => {
            expect(store.challenge).toBeDefined();
        });
    });

    it('drops a challenge when the person who was signed in leaves', () => {
        const store = useAccountTwoFactorStore();
        useSessionStore().setViewer(person('a'));

        return nextTick()
            .then(() => {
                store.beginOAuthChallenge({ expiresAt: '2026-01-01T00:10:00.000Z', methods: [] });
                useSessionStore().setViewer(person('b'));
                return nextTick();
            })
            .then(() => {
                expect(store.challenge).toBeUndefined();
            });
    });

    it('keeps the newer status read when the older one lands last', () => {
        const older = Promise.withResolvers<unknown>();
        const newer = Promise.withResolvers<unknown>();
        vi.mocked(orvalMutator)
            .mockImplementationOnce(() => older.promise)
            .mockImplementationOnce(() => newer.promise);
        const store = useAccountTwoFactorStore();

        const reads = Promise.all([store.fetchStatus(), store.fetchStatus()]);
        newer.resolve(statusWith(7));
        older.resolve(statusWith(1));

        return reads.then(() => {
            expect(store.status?.backupCodesRemaining).toBe(7);
        });
    });

    it.each(Object.entries(SECRET_WRITES))(
        "%s: a call of the person who left is not joined by the next person's, so a secret never changes hands",
        (_name, { route, call, answer }) => {
            const heldForA = Promise.withResolvers<unknown>();
            vi.mocked(orvalMutator).mockImplementationOnce(() => heldForA.promise);
            responses[route] = answer('B-MARK');
            const store = useAccountTwoFactorStore();
            useSessionStore().setViewer(person('a'));
            const asA = call(store);
            useSessionStore().setViewer(person('b'));

            return call(store)
                .then((reply) => {
                    expect(JSON.stringify(reply)).toContain('B-MARK');
                    expect(
                        vi
                            .mocked(orvalMutator)
                            .mock.calls.filter(([config]) => `POST ${config.url}` === route)
                    ).toHaveLength(2);
                    heldForA.resolve(parseOrvalFixture('POST', route.slice(5), answer('A-MARK')));
                    return asA;
                })
                .then((reply) => {
                    expect(JSON.stringify(reply)).toContain('A-MARK');
                });
        }
    );

    it.each(Object.entries(SECRET_WRITES))(
        '%s: the query cache holds nothing of the secret once it was handed out',
        (_name, { route, call, answer }) => {
            responses[route] = answer('SECRET-MARK');

            return call(useAccountTwoFactorStore()).then((reply) => {
                expect(JSON.stringify(reply)).toContain('SECRET-MARK');
                // Not `flushPromises`: an entry with no keep time leaves on a later `setTimeout`.
                return vi.waitFor(() => {
                    const held = queryClient
                        .getQueryCache()
                        .getAll()
                        .map((query) => query.state.data);
                    expect(JSON.stringify(held)).not.toContain('SECRET-MARK');
                });
            });
        }
    );

    it('two regenerations asked at once send one request and hand out the same codes', () => {
        responses['POST /account/2fa/backup-codes'] = {
            backupCodes: ['aaa-111'],
            backupCodesRemaining: 10
        };
        const store = useAccountTwoFactorStore();
        const release = gateNextCall();
        const both = Promise.all([
            store.regenerateBackupCodes('123456'),
            store.regenerateBackupCodes('123456')
        ]);
        release();

        return both.then(([first, second]) => {
            expect(
                requestedUrls().filter((url) => url === '/account/2fa/backup-codes')
            ).toHaveLength(1);
            expect(first?.backupCodes).toEqual(['aaa-111']);
            expect(second?.backupCodes).toEqual(['aaa-111']);
        });
    });

    it('still turns the busy flag on while a code is being sent', () => {
        responses['POST /account/2fa/methods/email/setup'] = { method: 'email', delivers: false };
        const release = gateNextCall();
        const store = useAccountTwoFactorStore();
        useSessionStore().setViewer(person('a'));

        const call = store.setupMethod('email');

        return vi
            .waitFor(() => {
                expect(store.sendingCode).toBe(true);
            })
            .then(() => {
                release();
                return call;
            });
    });
});
