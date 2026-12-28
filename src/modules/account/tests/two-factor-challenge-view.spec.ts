/**
 * @module
 * `TwoFactorChallenge.vue`'s own accessibility fix: the visible ticking countdown is no
 * longer itself a live region — `use-countdown.spec.ts` already proves the announcement logic in
 * isolation, this proves the VIEW is actually wired to it — plus the "back to login" link an
 * expired challenge used to leave nobody without, a disabled submit button its only way forward.
 * It also proves the code is sent once: the button is greyed while the check is in flight.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import TwoFactorChallenge from '../views/TwoFactorChallenge.vue';
import { useAccountTwoFactorStore } from '../stores/two-factor.ts';
import { useAccountDeletionRestoreStore } from '../stores/deletion-restore.ts';
import { i18n, loadLocale } from '@/i18n';
import { queryClient } from '@/infrastructure/query-client.ts';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

/** The router's `push`, shared so a case can see where the view sent the visitor. */
const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('vue-router', () => ({
    RouterLink: { template: '<a><slot /></a>' },
    useRoute: () => ({ fullPath: '/', params: {}, query: {} }),
    useRouter: () => ({ push, replace: vi.fn() })
}));

/** The login and send calls, held open so a case can press the button again while one is in flight. */
const { loginTwoFactor, sendTwoFactorCode } = vi.hoisted(() => ({
    loginTwoFactor: vi.fn(() => new Promise(() => undefined)),
    sendTwoFactorCode: vi.fn(() => new Promise(() => undefined))
}));

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    loginTwoFactor,
    sendTwoFactorCode
}));

/** A login-time MFA challenge, its `expiresAt` the one thing each case below controls. */
const challengeExpiring = (expiresAt: string) => ({
    kind: 'mfa' as const,
    challenge: 'claim-check-token',
    expiresAt,
    methods: [{ method: 'email', delivers: true, target: 'a***a@example.com' }],
    defaultMethod: 'email'
});

/**
 * Mounts the 2FA challenge view with the real i18n and Vuetify.
 */
const mountChallenge = (options: { attachTo?: HTMLElement } = {}) =>
    mount(TwoFactorChallenge, {
        ...options,
        global: {
            plugins: [vuetify, i18n]
        }
    });

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

afterEach(() => loadLocale('en'));

describe('TwoFactorChallenge — the countdown', () => {
    it('keeps the visible ticking text out of any live region', () => {
        useAccountTwoFactorStore().beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );

        const wrapper = mountChallenge();
        const ticking = wrapper
            .find('[data-test=two-factor-challenge-code]')
            .element.closest('form')
            ?.querySelector('p:not([role])');

        expect(ticking?.textContent).toContain('expires in');
        // The live region is a SEPARATE element, not this one.
        expect(ticking?.getAttribute('role')).toBeNull();
    });

    it('offers a live region distinct from the ticking text', () => {
        useAccountTwoFactorStore().beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );

        const status = mountChallenge().find('form [role=status]');

        expect(status.exists()).toBe(true);
    });
});

describe('TwoFactorChallenge — an expired challenge', () => {
    it('disables submission and offers a way back to login, not only a disabled button', () => {
        useAccountTwoFactorStore().beginLoginChallenge(
            challengeExpiring(new Date(Date.now() - 1000).toISOString()),
            false
        );

        const wrapper = mountChallenge();

        expect(
            wrapper.find('[data-test=two-factor-challenge-submit]').attributes('disabled')
        ).toBeDefined();

        const backLink = wrapper.find('a');
        expect(backLink.exists()).toBe(true);
        expect(backLink.text()).toBe('Back to login');
    });

    it('announces the expired state through the live region', () => {
        useAccountTwoFactorStore().beginLoginChallenge(
            challengeExpiring(new Date(Date.now() - 1000).toISOString()),
            false
        );

        const status = mountChallenge().find('form [role=status]');

        expect(status.text()).toContain('expired');
    });
});

describe('TwoFactorChallenge — the way back to login', () => {
    it('is offered while the challenge is still live, not only once it has expired', () => {
        useAccountTwoFactorStore().beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );

        expect(
            mountChallenge().find('[data-test=two-factor-challenge-back-to-login]').exists()
        ).toBe(true);
    });

    it('a 429 on a guess is terminal: the challenge is dropped, the reason shown, only login offered', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        vi.spyOn(store, 'submitLoginCode').mockRejectedValue(
            aProblem(429, [{ code: 'RATE_LIMITED', message: 'Too many requests' }])
        );
        const wrapper = mountChallenge();

        return wrapper
            .get('[data-test=two-factor-challenge-code] input')
            .setValue('000000')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(store.challenge).toBeUndefined();
                expect(
                    wrapper.find('[data-test=two-factor-challenge-locked-out]').text()
                ).toContain('sign in again');
                expect(wrapper.find('[data-test=two-factor-challenge-submit]').exists()).toBe(
                    false
                );
                expect(
                    wrapper.find('[data-test=two-factor-challenge-back-to-login]').exists()
                ).toBe(true);
            });
    });

    it('a spent per-challenge budget says to sign in again, naming no wait', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        vi.spyOn(store, 'submitLoginCode').mockRejectedValue(
            aProblem(429, [
                { code: 'RATE_LIMITED', message: 'Too many', details: { policy: 'mfa-challenge' } }
            ])
        );
        const wrapper = mountChallenge();

        return wrapper
            .get('[data-test=two-factor-challenge-code] input')
            .setValue('000000')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                const text = wrapper.get('[data-test=two-factor-challenge-locked-out]').text();
                expect(text).toContain('Too many wrong codes');
                expect(text).not.toMatch(/minute/);
            });
    });

    it.each([
        [60, 'Wait 1 minute'],
        [125, 'Wait 3 minutes']
    ])('the account lock of %i s says the wait in whole minutes, rounded up', (seconds, words) => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        vi.spyOn(store, 'submitLoginCode').mockRejectedValue(
            aProblem(429, [
                {
                    code: 'RATE_LIMITED',
                    message: 'Locked',
                    details: { policy: 'mfa', retryAfter: seconds }
                }
            ])
        );
        const wrapper = mountChallenge();

        return wrapper
            .get('[data-test=two-factor-challenge-code] input')
            .setValue('000000')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(wrapper.get('[data-test=two-factor-challenge-locked-out]').text()).toContain(
                    words
                );
            });
    });

    it('the factors-off answer keeps the form and turns the backup-code mode on', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        vi.spyOn(store, 'submitLoginCode').mockRejectedValue(
            aProblem(422, [{ code: 'TWO_FACTOR_FACTORS_OFF', message: 'Use a backup code.' }])
        );
        const wrapper = mountChallenge();

        return wrapper
            .get('[data-test=two-factor-challenge-code] input')
            .setValue('000000')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(store.challenge).toBeDefined();
                expect(
                    wrapper
                        .get('[data-test=two-factor-challenge-code] input')
                        .attributes('inputmode')
                ).toBe('text');
                expect(
                    wrapper.get('[data-test=two-factor-challenge-submit-error]').text()
                ).toContain('Use a backup code.');
            });
    });

    it('a wrong code (422) is not terminal: the form stays for another try', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        vi.spyOn(store, 'submitLoginCode').mockRejectedValue(
            aProblem(422, [{ code: 'VALIDATION', message: 'That code is wrong.' }])
        );
        const wrapper = mountChallenge();

        return wrapper
            .get('[data-test=two-factor-challenge-code] input')
            .setValue('000000')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(store.challenge).toBeDefined();
                expect(wrapper.find('[data-test=two-factor-challenge-submit]').exists()).toBe(true);
            });
    });

    it('sends an account in its deletion grace to the restore offer, not to a session', () => {
        const store = useAccountTwoFactorStore();
        store.beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        vi.spyOn(store, 'submitLoginCode').mockResolvedValue('deletion-pending');
        push.mockResolvedValue(undefined);
        const wrapper = mountChallenge();

        return wrapper
            .get('[data-test=two-factor-challenge-code] input')
            .setValue('123456')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(push).toHaveBeenCalledExactlyOnceWith(
                    expect.objectContaining({ name: 'AccountRestoreChallenge' })
                );
            });
    });
});

describe('TwoFactorChallenge — while the code is being checked', () => {
    it('greys the submit button, so pressing it twice sends the code once', () => {
        useAccountTwoFactorStore().beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        // Attached to the document: jsdom submits a form from a click only when it is connected.
        const wrapper = mountChallenge({ attachTo: document.body });
        const submit = wrapper.get('[data-test=two-factor-challenge-submit]');
        loginTwoFactor.mockClear();

        return (
            wrapper
                .get('[data-test=two-factor-challenge-code] input')
                .setValue('123456')
                .then(() => submit.trigger('click'))
                .then(flushPromises)
                .then(() => submit.trigger('click'))
                .then(flushPromises)
                .then(() => {
                    expect(loginTwoFactor).toHaveBeenCalledTimes(1);
                    expect(submit.attributes('disabled')).toBeDefined();
                })
                // Release the held login call (clearing the cache cancels it) so it does not outlive the case.
                .finally(() => {
                    queryClient.clear();
                    return flushPromises().then(() => wrapper.unmount());
                })
        );
    });

    it('a cancelled check shows the error and sends the visitor nowhere', () => {
        useAccountTwoFactorStore().beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        const wrapper = mountChallenge({ attachTo: document.body });
        loginTwoFactor.mockClear();
        push.mockClear();

        return wrapper
            .get('[data-test=two-factor-challenge-code] input')
            .setValue('123456')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                // Clearing the query cache cancels the held call: `fetchAny` then settles empty.
                queryClient.clear();
                return flushPromises();
            })
            .then(() => {
                expect(wrapper.find('[data-test=two-factor-challenge-submit-error]').exists()).toBe(
                    true
                );
                expect(push).not.toHaveBeenCalled();
            })
            .finally(() => wrapper.unmount());
    });
});

describe('TwoFactorChallenge — left while the code is being checked', () => {
    it('moves nobody to the offer to keep the account, and drops it', () => {
        const store = useAccountTwoFactorStore();
        const offer = useAccountDeletionRestoreStore();
        store.beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        const answer = Promise.withResolvers<'deletion-pending'>();
        // The store opens the offer before it answers.
        vi.spyOn(store, 'submitLoginCode').mockReturnValue(answer.promise);
        push.mockClear();
        const wrapper = mountChallenge();

        return wrapper
            .get('[data-test=two-factor-challenge-code] input')
            .setValue('123456')
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                offer.begin(
                    {
                        kind: 'deletion-pending',
                        challenge: 'claim-check-token',
                        expiresAt: new Date(Date.now() + 300_000).toISOString(),
                        purgeAt: new Date(Date.now() + 86_400_000).toISOString()
                    },
                    false
                );
                wrapper.unmount();
                answer.resolve('deletion-pending');
                return flushPromises();
            })
            .then(() => {
                expect(push).not.toHaveBeenCalled();
                expect(offer.pending).toBeUndefined();
            });
    });
});

describe('TwoFactorChallenge — while a code is being sent', () => {
    it('sends one code however often the button is pressed', () => {
        useAccountTwoFactorStore().beginLoginChallenge(
            challengeExpiring(new Date(Date.now() + 300_000).toISOString()),
            false
        );
        const wrapper = mountChallenge({ attachTo: document.body });
        const press = () => wrapper.get('[data-test=two-factor-challenge-send]').trigger('click');
        sendTwoFactorCode.mockClear();

        return (
            // The send button follows the method picked on mount.
            flushPromises()
                .then(press)
                .then(flushPromises)
                // A keyboard press on a loading button: the overlay stops the mouse only.
                .then(press)
                .then(flushPromises)
                .then(() => expect(sendTwoFactorCode).toHaveBeenCalledTimes(1))
                // Release the held call (clearing the cache cancels it) so it does not outlive the case.
                .finally(() => {
                    queryClient.clear();
                    return flushPromises().then(() => wrapper.unmount());
                })
        );
    });
});
