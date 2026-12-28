/**
 * @module
 * Mounts the real Signup page and proves where a new account lands: on the page the visitor was
 * reading when the `?continue=` says so ("Sign up" in the app bar carries the same value "Log in"
 * does), on Home when it says nothing, and never off-site — only a single same-origin relative
 * path is followed. And that statistics are opt-in: the box starts empty and an untouched form sends
 * `analyticsConsent: false`. The transport is mocked at `orvalMutator`; the breach check the password field
 * queues is canceled by unmounting, as `signup-antibot.spec.ts` explains.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import Signup from '../views/Signup.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { orvalMutator } from '@/infrastructure/http';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { parseOrvalFixture } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { configAnswer } from '../../../../tests/support/unit/config-answer.ts';
import { resetConfig } from '@/infrastructure/config.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { setCookie } from '@guebbit/js-toolkit';
import { BROWSER_STORAGE_NAME } from '@/infrastructure/browser-storage.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { accountView } from '../../../../tests/support/unit/account-view.ts';

wireModulesIntoCore();

/**
 * The query the mocked route reports; each case sets it before mounting.
 */
let currentQuery: Record<string, unknown>;

/**
 * Every `router.push` the page made, shared across `useRouter()` calls like the real instance.
 */
const pushSpy = vi.fn();

vi.mock('vue-router', () => ({
    RouterLink: { template: '<a><slot /></a>' },
    useRoute: () => ({ fullPath: '/', params: {}, query: currentQuery }),
    useRouter: () => ({ push: pushSpy, hasRoute: () => true })
}));

/**
 * Canned responses, keyed `${METHOD} ${url}`.
 */
let responses: Record<string, unknown>;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) =>
        Promise.resolve(
            parseOrvalFixture(
                config.method,
                config.url,
                responses[`${config.method} ${config.url}`]
            )
        )
    )
}));

/**
 * A password the shared composition rule accepts.
 */
const VALID_PASSWORD = 'Str0ng!Passw0rd';

/**
 * Mounts the page, fills in a valid form, submits it and settles.
 *
 * @returns A promise resolving once the signup flow has finished.
 */
const signUp = () => fillAndSubmit(mountSignup()).then(flushPromises);

/** The page, with the real i18n and Vuetify. */
const mountSignup = () =>
    mount(Signup, {
        global: {
            plugins: [vuetify, i18n]
        }
    });

/** Fills in a valid form and sends it. */
const fillAndSubmit = (wrapper: ReturnType<typeof mountSignup>) => {
    const passwordFields = wrapper.findAll('input[type=password]');
    return wrapper
        .get('input[type=email]')
        .setValue('ada@example.com')
        .then(() => passwordFields[0].setValue(VALID_PASSWORD))
        .then(() => passwordFields[1].setValue(VALID_PASSWORD))
        .then(() => wrapper.get('[data-test=signup-terms-accepted] input').setValue(true))
        .then(() => wrapper.get('form').trigger('submit'));
};

/** Sends the form, holds the answer, leaves the page, and lets the answer in. */
const leaveDuringSignUp = () => {
    const held = Promise.withResolvers<undefined>();
    const transport = vi.mocked(orvalMutator);
    const answer = transport.getMockImplementation()!;
    // Only the sign-up is held: the page asks for the public config on its own.
    transport.mockImplementation((config, options) => {
        const sent = answer(config, options);
        return (config as { url: string }).url === '/account/signup'
            ? held.promise.then(() => sent)
            : sent;
    });
    const wrapper = mountSignup();
    return fillAndSubmit(wrapper)
        .then(flushPromises)
        .then(() => {
            wrapper.unmount();
            held.resolve(undefined);
            return flushPromises();
        })
        .finally(() => transport.mockImplementation(answer));
};

beforeEach(() => {
    setActivePinia(createPinia());
    resetConfig();
    vi.clearAllMocks();
    currentQuery = {};
    // What the server leaves in the browser when it signs the new account in.
    setCookie(BROWSER_STORAGE_NAME.isAuth, 'true', { path: '/', secure: true });
    responses = {
        'GET /config': configAnswer(),
        'POST /account/signup': {
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com'
        }
    };
    return loadLocale('en');
});

describe('Signup — where the new account lands', () => {
    it('goes back to the page named by a same-origin ?continue=', () => {
        currentQuery = { continue: '/en/products/p1' };

        return signUp().then(() => {
            expect(pushSpy).toHaveBeenCalledWith('/en/products/p1');
        });
    });

    it('goes to Home when there is no ?continue=', () =>
        signUp().then(() => {
            expect(pushSpy).toHaveBeenCalledTimes(1);
            expect(pushSpy).toHaveBeenCalledWith(expect.objectContaining({ name: 'Home' }));
        }));

    it.each([
        ['a protocol-relative URL', '//evil.example'],
        ['an absolute URL', 'https://evil.example'],
        ['a repeated param', ['/en/cart', '/en/checkout']]
    ])('never follows %s, and lands on Home instead', (_label, value) => {
        currentQuery = { continue: value };

        return signUp().then(() => {
            expect(pushSpy).toHaveBeenCalledTimes(1);
            expect(pushSpy).toHaveBeenCalledWith(expect.objectContaining({ name: 'Home' }));
        });
    });
});

describe('Signup — an answer that signed nobody in', () => {
    it('goes to sign-in with a neutral sentence, keeping ?continue=', () => {
        // A repeated send is answered like the first, without the cookies.
        setCookie(BROWSER_STORAGE_NAME.isAuth, '', { days: -1, path: '/', secure: true });
        currentQuery = { continue: '/en/products/p1' };

        return signUp().then(() => {
            expect(pushSpy).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({
                    name: 'Login',
                    query: { continue: '/en/products/p1' }
                })
            );
            expect(useNotificationsStore().messages.map(({ message }) => message)).toEqual([
                'We have your sign-up. Sign in to go on.'
            ]);
        });
    });
});

describe('Signup — left while the answer travels', () => {
    it('moves nobody, and takes the new session up itself', () => {
        responses['GET /account'] = accountView({
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com'
        });
        responses['POST /account/refresh'] = {
            token: 'jwt-token',
            abilities: accountView({}).abilities
        };

        return leaveDuringSignUp().then(() =>
            vi.waitFor(() => {
                expect(useSessionStore().viewer?.id).toBe('u1');
                expect(pushSpy).not.toHaveBeenCalled();
            })
        );
    });

    it('says to sign in, and moves nobody there, when nobody was signed in', () => {
        setCookie(BROWSER_STORAGE_NAME.isAuth, '', { days: -1, path: '/', secure: true });

        return leaveDuringSignUp().then(() => {
            expect(pushSpy).not.toHaveBeenCalled();
            expect(useNotificationsStore().messages.map(({ message }) => message)).toEqual([
                'We have your sign-up. Sign in to go on.'
            ]);
        });
    });
});

describe('Signup — the statistics choice', () => {
    it('starts empty, and an untouched form sends no consent', () => {
        const box = mount(Signup, { global: { plugins: [vuetify, i18n] } }).get<HTMLInputElement>(
            '[data-test=signup-analytics-consent] input'
        );
        expect(box.element.checked).toBe(false);

        return signUp().then(() => {
            const signupCall = vi
                .mocked(orvalMutator)
                .mock.calls.find(
                    ([config]) => (config as { url: string }).url === '/account/signup'
                );
            // The request body is the fields the form holds; `signUp` never touches the box.
            expect((signupCall?.[0] as { data: unknown } | undefined)?.data).toMatchObject({
                analyticsConsent: false
            });
        });
    });
});
