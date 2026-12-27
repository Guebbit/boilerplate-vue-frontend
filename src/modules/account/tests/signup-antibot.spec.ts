/**
 * @module
 * Mounts the real Signup page and proves the one new behaviour rung 3 adds: the token a
 * `human-check` slot contribution emits as `solved` reaches the wire as `antibot-challenge-token`
 * on `POST /account/signup`. The widget itself is stubbed with a fixed token — its own branching
 * (`none`/`altcha`/`turnstile`) is `src/modules/antibot/tests/human-check.spec.ts`'s job — and
 * `auth-signup.spec.ts` already proves the store forwards `options` unchanged, so this is only
 * about the VIEW wiring the two together.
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
import {
    provideHumanChecks,
    solvedHumanCheck
} from '../../../../tests/support/unit/human-check-stub.ts';
import { resetConfig } from '@/infrastructure/config.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

wireModulesIntoCore();

vi.mock('vue-router', () => ({
    RouterLink: { template: '<a><slot /></a>' },
    useRoute: () => ({ fullPath: '/', params: {}, query: {} }),
    useRouter: () => ({ push: vi.fn(), hasRoute: () => true })
}));

/** The token a visitor would only have after solving the real widget. */
const SOLVED_TOKEN = 'solved-token-xyz';

/** Stands in for the real widget: emits {@link SOLVED_TOKEN} as if already solved. */
const HumanCheckStub = solvedHumanCheck(SOLVED_TOKEN);

/** Canned responses, keyed `${METHOD} ${url}` — both routes this page calls on mount/submit. */
let responses: Record<string, unknown>;

/** When set, `POST /account/signup` is refused with it. */
let refusal: ReturnType<typeof aProblem> | undefined;

vi.mock('@/infrastructure/http', () => ({
    orvalMutator: vi.fn((config: { url: string; method: string }) => {
        // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's problem details are the client's rejection contract
        if (refusal && config.url === '/account/signup') return Promise.reject(refusal);
        return Promise.resolve(
            parseOrvalFixture(
                config.method,
                config.url,
                responses[`${config.method} ${config.url}`]
            )
        );
    })
}));

/**
 * Every call the transport received, with `config` and `options` headers merged the same way the
 * REAL `orvalMutator` merges them (`{...options?.headers, ...config.headers}`) — the mock above
 * only reads `config` to pick a canned response, so a header attached through `options` (exactly
 * how `withAntibotToken` attaches this one) never reaches it otherwise.
 */
const calls = () =>
    vi.mocked(orvalMutator).mock.calls.map(([config, options]) => {
        const { url, headers } = config as { url: string; headers?: Record<string, string> };
        const optionHeaders = (options as { headers?: Record<string, string> } | undefined)
            ?.headers;
        return { url, headers: { ...optionHeaders, ...headers } };
    });

/**
 * The config `POST /account/signup` was actually sent with, or `undefined` if it was never called.
 */
const signupRequest = () => calls().findLast((call) => call.url === '/account/signup');

/** Every `POST /account/signup` sent so far. */
const signupSends = () => calls().filter((call) => call.url === '/account/signup');

/**
 * Mounts the signup page with the real i18n and Vuetify.
 *
 * @param humanChecks - What modules contribute to the `human-check` slot.
 */
const mountSignup = (humanChecks = [HumanCheckStub]) =>
    mount(Signup, {
        global: {
            plugins: [vuetify, i18n],
            provide: provideHumanChecks(humanChecks)
        }
    });

/**
 * A password that satisfies the form's strength rules.
 */
const VALID_PASSWORD = 'Str0ng!Passw0rd';

/**
 * Fills in a minimally valid signup form and submits it.
 *
 * @param wrapper - The mounted page.
 */
const fillAndSubmit = (wrapper: ReturnType<typeof mountSignup>) => {
    const passwordFields = wrapper.findAll('input[type=password]');
    return wrapper
        .get('input[type=email]')
        .setValue('ada@example.com')
        .then(() => passwordFields[0].setValue(VALID_PASSWORD))
        .then(() => passwordFields[1].setValue(VALID_PASSWORD))
        .then(() => wrapper.get('[data-test=signup-terms-accepted] input').setValue(true))
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);
};

beforeEach(() => {
    setActivePinia(createPinia());
    resetConfig();
    vi.clearAllMocks();
    refusal = undefined;
    responses = {
        'GET /config': configAnswer(),
        /**
         * A minimal `User`, matching `auth-signup.spec.ts`'s own fixture — `SignupResponse` needs
         * a real object not the bodyless `undefined` a 204 resolves to.
         */
        'POST /account/signup': {
            id: 'u1',
            username: 'ada',
            email: 'ada@example.com'
        }
    };
    return loadLocale('en');
});

describe('Signup — the antibot header', () => {
    it('attaches the token the human check emitted as antibot-challenge-token', () => {
        const wrapper = mountSignup();

        return fillAndSubmit(wrapper).then(() => {
            expect(signupRequest()?.headers?.['antibot-challenge-token']).toBe(SOLVED_TOKEN);
        });
    });

    it('sends a solved check once: the next try carries none, and the box is told to empty', () => {
        refusal = aProblem(422, [{ code: 'VALIDATION_ERROR', message: 'Password was leaked' }]);
        const wrapper = mountSignup();

        return fillAndSubmit(wrapper)
            .then(() => {
                expect(wrapper.getComponent(HumanCheckStub).props('resetSignal')).toBe(1);
                return wrapper.get('form').trigger('submit').then(flushPromises);
            })
            .then(() => {
                expect(signupSends()).toHaveLength(2);
                expect(signupSends()[1]?.headers['antibot-challenge-token']).toBeUndefined();
            });
    });

    it('sends no header when no module contributes a human check', () => {
        const wrapper = mountSignup([]);

        return fillAndSubmit(wrapper).then(() => {
            // The signup was sent, just with no token.
            expect(signupRequest()).toBeDefined();
            expect(signupRequest()?.headers?.['antibot-challenge-token']).toBeUndefined();
        });
    });
});
