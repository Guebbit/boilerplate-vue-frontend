/**
 * @module
 * While signed in, the account's analytics answer is the effective one: the consent buttons write
 * the account (`PATCH /account`) and never the guest cookie, and sign-out hands the banner back
 * to the cookie. A guest's answer is never copied onto an account. Mocks only the transport; the
 * consent, profile, auth and session stores are real.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { flushPromises } from '@vue/test-utils';
import { deleteCookie, getCookie } from '@guebbit/js-toolkit';

import { useAccountProfileStore } from '../stores/profile.ts';
import { useAccountAuthStore } from '../stores/auth.ts';
import { useCredentialStore } from '../stores/credential.ts';
import accountModule from '../module.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';
import { useObservabilityStore } from '@/infrastructure/observability/store.ts';
import { orvalMutator } from '@/infrastructure/http';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { configAnswer } from '../../../../tests/support/unit/config-answer.ts';

wireModulesIntoCore();

/**
 * An account record; `analyticsConsent` is added per test.
 */
const USER = { id: 'u1', username: 'ada', email: 'ada@example.com', role: 'customer' };

/** Canned response per `METHOD /url` key, set by each test before it acts. */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
    })
}));

/**
 * Every `PATCH /account` body the transport mock received, in order.
 */
const patchBodies = () =>
    vi
        .mocked(orvalMutator)
        .mock.calls.filter((call) => (call[0] as { method?: string }).method === 'PATCH')
        .map((call) => (call[0] as { data: Record<string, unknown> }).data);

/**
 * Signs in for real and loads the profile, with the account's answer as given.
 *
 * @param analyticsConsent - what the account record holds, `undefined` for never asked
 */
const signInHolding = (analyticsConsent?: boolean) => {
    responses['GET /account'] = accountView({ ...USER, analyticsConsent });
    useAccountProfileStore();
    return useAccountAuthStore()
        .login('ada@example.com', 'hunter2hunter2')
        .then(() => useAccountProfileStore().fetchProfile(true));
};

/**
 * A signed-in tab that never loaded a profile: what a reload or an outside sign-in leaves.
 */
const signedInWithoutProfile = () => {
    useCredentialStore().setAccessToken('jwt-token');
    useSessionStore().setViewer({ id: 'u1', email: 'ada@example.com', role: 'customer' });
};

/**
 * Keeps the next `PATCH /account` in flight until the returned function lets it answer.
 */
const holdSave = () => {
    const send = vi.mocked(orvalMutator).getMockImplementation() as typeof orvalMutator;
    const { promise, resolve } = Promise.withResolvers<null>();
    vi.mocked(orvalMutator).mockImplementationOnce((config, options) =>
        promise.then(() => send(config, options))
    );
    return () => resolve(null);
};

/**
 * A guest's yes in this browser, then a signed-in person whose account says no, and the question
 * reopened from the footer.
 */
const disagreeingAndReopened = () => {
    useAnalyticsConsentStore().grant();
    signedInWithoutProfile();
    const consent = useAnalyticsConsentStore();
    consent.setAccountChoice(false);
    consent.reopen();
    return consent;
};

/**
 * A guest's no in this browser, then a signed-in person whose account says no, and the question
 * reopened from the footer.
 */
const reopenedOverAGuestsNo = () => {
    useAnalyticsConsentStore().deny();
    signedInWithoutProfile();
    const consent = useAnalyticsConsentStore();
    consent.setAccountChoice(false);
    consent.reopen();
    return consent;
};

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    vi.stubEnv('VITE_UMAMI_WEBSITE_ID', 'site-1');
    vi.stubEnv('VITE_UMAMI_SRC', 'https://umami.example.com/script.js');
    deleteCookie('analyticsConsent');
    responses = {
        // Read by the module's boot work, below.
        'GET /config': configAnswer(),
        'POST /account/login': { token: 'jwt-token' },
        'PATCH /account': { ...USER, analyticsConsent: false }
    };
    // What boot does for this module: the listener that saves the banner's answer.
    accountModule.setup();
});

describe('the account answer while signed in', () => {
    it('hides the banner when the account holds an answer and the cookie is unknown', () =>
        signInHolding(true).then(() => {
            expect(useAnalyticsConsentStore().promptOpen).toBe(false);
        }));

    it('shows the banner when neither the account nor the cookie holds an answer', () =>
        signInHolding().then(() => {
            expect(useAnalyticsConsentStore().promptOpen).toBe(true);
        }));

    it('withdraws through the account, not the cookie', () =>
        signInHolding(true)
            .then(() => {
                const consent = useAnalyticsConsentStore();
                responses['GET /account'] = accountView({ ...USER, analyticsConsent: false });
                consent.reopen();
                consent.deny();

                return vi.waitFor(() => {
                    expect(patchBodies()).toEqual([{ analyticsConsent: false }]);
                    expect(consent.effective).toBe('denied');
                });
            })
            .then(() => {
                expect(getCookie('analyticsConsent')).toBeFalsy();
            }));

    it('grants through the account for an account that never answered', () =>
        signInHolding()
            .then(() => {
                responses['PATCH /account'] = { ...USER, analyticsConsent: true };
                responses['GET /account'] = accountView({ ...USER, analyticsConsent: true });
                useAnalyticsConsentStore().grant();

                return vi.waitFor(() => {
                    expect(patchBodies()).toEqual([{ analyticsConsent: true }]);
                    expect(useAnalyticsConsentStore().promptOpen).toBe(false);
                });
            })
            .then(() => {
                expect(getCookie('analyticsConsent')).toBeFalsy();
            }));

    it('hands the banner back to the cookie after logout', () =>
        signInHolding(true)
            .then(() => {
                expect(useAnalyticsConsentStore().effective).toBe('granted');

                return useAccountAuthStore().logout();
            })
            .then(() => {
                const consent = useAnalyticsConsentStore();
                expect(consent.effective).toBe('unknown');
                expect(consent.promptOpen).toBe(true);
            }));

    it('a guest answer still writes the cookie and no account', () => {
        useAccountProfileStore();
        useAnalyticsConsentStore().grant();

        expect(getCookie('analyticsConsent')).toBe('granted');
        expect(patchBodies()).toEqual([]);
    });
});

describe('an answer pressed with no profile loaded', () => {
    it.each([
        ['Accept', true],
        ['Decline', false]
    ])('saves %s to the account', (_button, granted) => {
        signedInWithoutProfile();
        responses['PATCH /account'] = { ...USER, analyticsConsent: granted };
        const consent = useAnalyticsConsentStore();
        consent.setAccountChoice(!granted);
        consent.reopen();

        if (granted) consent.grant();
        else consent.deny();

        return vi.waitFor(() => {
            expect(patchBodies()).toEqual([{ analyticsConsent: granted }]);
            expect(consent.effective).toBe(granted ? 'granted' : 'denied');
        });
    });

    it('says so and asks again when the save fails', () => {
        signedInWithoutProfile();
        // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
        vi.mocked(orvalMutator).mockImplementationOnce(() => Promise.reject(aProblem(500, [])));
        const consent = useAnalyticsConsentStore();
        consent.setAccountChoice(true);
        consent.reopen();

        consent.deny();

        return vi.waitFor(() => {
            expect(useNotificationsStore().messages).toHaveLength(1);
            expect(consent.promptOpen).toBe(true);
            // Not saved: the account's yes still applies.
            expect(consent.effective).toBe('granted');
        });
    });

    it('drops a yes that is saved after the person left', () => {
        const consent = reopenedOverAGuestsNo();
        const umami = vi.spyOn(useObservabilityStore(), 'setUmamiConsent');
        responses['PATCH /account'] = { ...USER, analyticsConsent: true };
        const release = holdSave();

        consent.grant();
        useCredentialStore().clearSession();
        release();

        return flushPromises().then(() => {
            expect(patchBodies()).toEqual([{ analyticsConsent: true }]);
            expect(consent.accountRead).toBe(false);
            expect(consent.effective).toBe('denied');
            expect(umami).not.toHaveBeenCalledWith(true);
        });
    });

    it('says nothing of a save that fails after the person left', () => {
        const consent = reopenedOverAGuestsNo();
        const { promise, reject } = Promise.withResolvers<never>();
        vi.mocked(orvalMutator).mockImplementationOnce(() => promise);

        consent.grant();
        useCredentialStore().clearSession();
        reject(aProblem(500, []));

        return flushPromises().then(() => {
            expect(patchBodies()).toEqual([{ analyticsConsent: true }]);
            expect(useNotificationsStore().messages).toHaveLength(0);
            expect(consent.promptOpen).toBe(false);
        });
    });
});

describe('an account that says no while this browser says yes', () => {
    it('does not say so while a reopened Accept is being saved', () => {
        const consent = disagreeingAndReopened();
        responses['PATCH /account'] = { ...USER, analyticsConsent: true };
        const release = holdSave();

        consent.grant();

        expect(consent.disagreementOpen).toBe(false);
        release();
        return vi.waitFor(() => {
            expect(consent.effective).toBe('granted');
            expect(consent.disagreementOpen).toBe(false);
        });
    });

    it('brings the line in only once a reopened Decline is saved', () => {
        const consent = disagreeingAndReopened();
        const release = holdSave();

        consent.deny();

        // A second tap on the same spot finds nothing to press.
        expect(consent.disagreementOpen).toBe(false);
        expect(consent.promptOpen).toBe(false);
        release();
        return vi.waitFor(() => {
            expect(consent.disagreementOpen).toBe(true);
        });
    });
});

describe('a guest answer and an account that never answered', () => {
    it('copies nothing onto the account, and asks for the account', () => {
        useAnalyticsConsentStore().grant();

        return signInHolding().then(() => {
            expect(patchBodies()).toEqual([]);
            expect(useAnalyticsConsentStore().promptOpen).toBe(true);
        });
    });
});
