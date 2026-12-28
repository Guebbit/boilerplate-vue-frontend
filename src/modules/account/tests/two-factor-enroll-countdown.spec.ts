/**
 * @module
 * `TwoFactorEnroll.vue`'s own accessibility fix: the same live-region split as
 * `two-factor-challenge-view.spec.ts` proves for the login challenge, for a delivered method's
 * setup code — `use-countdown.spec.ts` already proves the shared announcement logic itself.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import TwoFactorEnroll from '../components/TwoFactorEnroll.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { orvalMutator } from '@/infrastructure/http';

wireModulesIntoCore();

/** Canned response per `METHOD /url` key, set by each test before it acts. */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        const key = `${config.method?.toUpperCase()} ${config.url}`;
        return Promise.resolve(parseOrvalFixture(config.method, config.url, responses[key]));
    })
}));

/**
 * Mounts the enroll step for the email method, with its setup answer already canned.
 */
const mountEnroll = () => {
    responses = {
        // The profile is read again after a setup: it changed the user record.
        'GET /account': accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com',
            role: 'customer'
        }),
        'POST /account/2fa/methods/email/setup': {
            method: 'email',
            delivers: true,
            sentTo: 'a***a@example.com',
            resendAfter: 30,
            expiresAt: new Date(Date.now() + 300_000).toISOString()
        }
    };
    setActivePinia(createPinia());
    return mount(TwoFactorEnroll, {
        props: { method: 'email' },
        attachTo: document.body,
        global: { plugins: [vuetify, i18n] }
    });
};

beforeEach(() => {
    document.body.replaceChildren();
    return loadLocale('en');
});

afterEach(() => loadLocale('en'));

describe('TwoFactorEnroll — "send again"', () => {
    it('cannot be pressed while the typed code is checked', () => {
        setActivePinia(createPinia());
        const wrapper = mount(TwoFactorEnroll, {
            props: {
                method: 'email',
                initialSetup: {
                    method: 'email',
                    delivers: true,
                    sentTo: 'a***a@example.com',
                    resendAfter: 0,
                    expiresAt: new Date(Date.now() + 300_000).toISOString()
                }
            },
            global: { plugins: [vuetify, i18n] }
        });
        const resend = () => wrapper.get('[data-test=two-factor-resend]').attributes('disabled');
        // The confirm never answers.
        vi.mocked(orvalMutator).mockImplementationOnce(() => new Promise(() => undefined));

        return flushPromises()
            .then(() => {
                expect(resend()).toBeUndefined();
                return wrapper.get('[data-test=two-factor-enroll-code] input').setValue('123456');
            })
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(resend()).toBeDefined();
            });
    });

    it('holds Cancel and Enter until the server answers', () => {
        setActivePinia(createPinia());
        const wrapper = mount(TwoFactorEnroll, {
            props: {
                method: 'email',
                initialSetup: {
                    method: 'email',
                    delivers: true,
                    sentTo: 'a***a@example.com',
                    resendAfter: 30,
                    expiresAt: new Date(Date.now() + 300_000).toISOString()
                }
            },
            global: { plugins: [vuetify, i18n] }
        });
        // The resend never answers.
        vi.mocked(orvalMutator).mockImplementationOnce(() => new Promise(() => undefined));

        return flushPromises()
            .then(() => wrapper.get('[data-test=two-factor-resend]').trigger('click'))
            .then(() => wrapper.get('[data-test=two-factor-enroll-code] input').setValue('123456'))
            .then(() => wrapper.get('form').trigger('submit'))
            .then(flushPromises)
            .then(() => {
                expect(
                    wrapper.get('[data-test=two-factor-enroll-cancel]').attributes('disabled')
                ).toBeDefined();
                expect(vi.mocked(orvalMutator)).toHaveBeenCalledTimes(1);
            });
    });
});

describe('TwoFactorEnroll — the delivered code countdown', () => {
    it('keeps the visible ticking text out of any live region, offering a separate one', () =>
        flushPromises()
            .then(() => mountEnroll())
            .then((wrapper) => flushPromises().then(() => wrapper))
            .then((wrapper) => {
                const ticking = wrapper.find('p.opacity-muted:not([role])');
                const status = wrapper.find('[role=status]');

                expect(ticking.exists()).toBe(true);
                expect(ticking.text()).toContain('expires in');
                expect(status.exists()).toBe(true);
            }));

    it('says nothing aloud while the code has time left', () =>
        flushPromises()
            .then(() => mountEnroll())
            .then((wrapper) => flushPromises().then(() => wrapper))
            .then((wrapper) => {
                expect(wrapper.get('[role=status]').text()).toBe('');
            }));
});
