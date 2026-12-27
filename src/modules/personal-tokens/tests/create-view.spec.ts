/**
 * @module
 * The real mint page, the two calls stubbed at `@api`: the select offers exactly what the server
 * answered, a refused rule is named by its title, the limit's refusal keeps the typed values, and
 * the secret and its curl line are gone once the visitor continues.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { VSelect } from 'vuetify/components';
import { createPersonalToken, getPersonalTokenOptions } from '@api';
import PersonalTokenCreate from '../views/PersonalTokenCreate.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { useSessionStore } from '@/infrastructure/session.ts';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { aToken } from './fixtures.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    getPersonalTokenOptions: vi.fn(),
    createPersonalToken: vi.fn()
}));

/** What the options read answers: the viewer's own account rule, and everyone's notes. */
const OPTIONS = {
    permissions: ['read:Account', 'readAll:Note'],
    maxExpiresAt: '2099-12-31T00:00:00.000Z'
};

/** The secret a mint answers with. */
const SECRET = 'pat_a1b2c3d4_thesecret';

const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** Mounts the page. `VDialog` is a pass-through: the real one teleports its card away. */
const mountPage = () =>
    mount(PersonalTokenCreate, {
        global: {
            plugins: [router, vuetify, i18n],
            stubs: {
                RouterLink: { template: '<a><slot /></a>' },
                VDialog: {
                    props: ['modelValue'],
                    template: '<div v-if="modelValue" v-bind="$attrs"><slot /></div>'
                }
            }
        }
    });

/** Fills the three fields and submits. */
const submit = (wrapper: ReturnType<typeof mountPage>) =>
    wrapper
        .get('[data-test=personal-token-name] input')
        .setValue('my script')
        .then(() => wrapper.findComponent(VSelect).setValue(['read:Account']))
        .then(() =>
            wrapper.get('[data-test=personal-token-expires-at] input').setValue('2099-01-01T10:00')
        )
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);

beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
    signInForTest();
    const session = useSessionStore();
    session.viewer = { id: 'u1', email: 'u1@example.com', role: 'user' };
    session.setAbilities({ tenant: [['read', 'Account', { userId: 'u1' }]] });
    vi.mocked(getPersonalTokenOptions).mockResolvedValue(OPTIONS);
    return loadLocale('en').then(() => router.push('/en/account/personal-tokens/create'));
});

describe('PersonalTokenCreate: what may be picked', () => {
    it("offers exactly the answer's list, grouped, with the viewer's own ones marked", () => {
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.findComponent(VSelect).props('items')).toEqual([
                { type: 'subheader', title: 'Your account' },
                { title: 'Your account: read (your own only)', value: 'read:Account' },
                { type: 'subheader', title: 'Notes' },
                { title: "Notes: read everyone's", value: 'readAll:Note' }
            ]);
        });
    });

    it('holds Create off while the options are loading', () => {
        vi.mocked(getPersonalTokenOptions).mockReturnValue(new Promise(() => {}));
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.findComponent(VSelect).props('loading')).toBe(true);
            expect(wrapper.get('button[type=submit]').attributes('disabled')).toBeDefined();
        });
    });

    it('replaces the form with a retry when the read fails, and loads on the retry', () => {
        vi.mocked(getPersonalTokenOptions).mockRejectedValueOnce(aProblem(500, []));
        const wrapper = mountPage();

        return flushPromises()
            .then(() => {
                expect(wrapper.text()).toContain('Could not load what a token may do.');
                expect(wrapper.find('form').exists()).toBe(false);
                return wrapper.get('[data-test=personal-token-options-retry]').trigger('click');
            })
            .then(flushPromises)
            .then(() => {
                expect(wrapper.find('form').exists()).toBe(true);
                expect(getPersonalTokenOptions).toHaveBeenCalledTimes(2);
            });
    });

    it('speaks of the second factor only while the server says it is required', () => {
        const wrapper = mountPage();

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test=personal-token-second-factor]').exists()).toBe(false);
            useSessionStore().setAbilities({ tenant: [], secondFactorRequired: true });
            return flushPromises().then(() => {
                expect(wrapper.get('[data-test=personal-token-second-factor]').text()).toBe(
                    'Your staff permissions appear here once an authenticator app is on.'
                );
            });
        });
    });
});

describe('PersonalTokenCreate: refusals', () => {
    it('names a refused rule by its title, on the select', () => {
        vi.mocked(createPersonalToken).mockRejectedValue(
            aProblem(422, [
                {
                    code: 'VALIDATION_ERROR',
                    message: 'Permission not held',
                    details: { field: 'permissions', permissions: ['read:Account'] },
                    field: 'permissions'
                }
            ])
        );
        const wrapper = mountPage();

        return flushPromises()
            .then(() => submit(wrapper))
            .then(() => {
                expect(wrapper.get('[data-test=personal-token-permissions]').text()).toContain(
                    'Cannot be given to this token: Your account: read (your own only)'
                );
            });
    });

    it('shows the limit’s own message and keeps what was typed', () => {
        const message = 'You already hold the most personal tokens allowed. Revoke one first.';
        vi.mocked(createPersonalToken).mockRejectedValue(
            aProblem(409, [{ code: 'PERSONAL_TOKEN_LIMIT_REACHED', message }])
        );
        const wrapper = mountPage();

        return flushPromises()
            .then(() => submit(wrapper))
            .then(() => {
                expect(wrapper.get('[data-test=personal-token-create-error]').text()).toContain(
                    message
                );
                expect(wrapper.get('[data-test=personal-token-name] input').element).toHaveProperty(
                    'value',
                    'my script'
                );
            });
    });
});

describe('PersonalTokenCreate: the one-time secret', () => {
    it('says the token was made and its secret lost, when the page was left first', () => {
        const { status: _status, actions: _actions, ...token } = aToken();
        const answer = Promise.withResolvers<Awaited<ReturnType<typeof createPersonalToken>>>();
        vi.mocked(createPersonalToken).mockReturnValue(answer.promise);
        const wrapper = mountPage();

        return flushPromises()
            .then(() => submit(wrapper))
            .then(() => {
                wrapper.unmount();
                answer.resolve({ ...token, secret: SECRET });
                return flushPromises();
            })
            .then(() => {
                expect(useNotificationsStore().history.map(({ message }) => message)).toEqual([
                    'The token my script was created but its secret was not shown. Revoke it and make a new one.'
                ]);
            });
    });

    it('shows the secret with a curl line, and neither after Done', () => {
        const { status: _status, actions: _actions, ...token } = aToken();
        vi.mocked(createPersonalToken).mockResolvedValue({ ...token, secret: SECRET });
        const wrapper = mountPage();

        return flushPromises()
            .then(() => submit(wrapper))
            .then(() => {
                expect(wrapper.get('[data-test=personal-token-curl]').text()).toBe(
                    `curl -i -H "Authorization: Bearer ${SECRET}" ${location.origin}/locales`
                );
                return wrapper
                    .get('[data-test=secret-reveal-confirm-saved] input')
                    .setValue(true)
                    .then(() => wrapper.get('[data-test=secret-reveal-continue]').trigger('click'))
                    .then(flushPromises);
            })
            .then(() => {
                expect(wrapper.find('[data-test=personal-token-curl]').exists()).toBe(false);
                expect(wrapper.html()).not.toContain(SECRET);
            });
    });
});
