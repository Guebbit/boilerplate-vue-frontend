/**
 * @module
 * The person's own token list: "Never" for a token nothing used, the empty and failed texts, no
 * revoke where the server says none, and the page and sort kept in the address.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { createPersonalToken, listPersonalTokens, revokePersonalToken } from '@api';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import PersonalTokensList from '../views/PersonalTokensList.vue';
import { usePersonalTokensStore } from '../stores/own.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { useDialogStore } from '@/ui/dialog.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { aToken, aTokenPage } from './fixtures.ts';
import { queryClient } from '@/infrastructure/query-client.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    listPersonalTokens: vi.fn(),
    createPersonalToken: vi.fn(),
    revokePersonalToken: vi.fn(() => Promise.resolve())
}));

const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** Opens the list at `url` and returns the wrapper once its first read landed. */
const open = (url = '/en/account/personal-tokens') =>
    router.push(url).then(() => {
        const wrapper = mount(PersonalTokensList, {
            global: { plugins: [router, vuetify, i18n] }
        });
        return flushPromises().then(() => wrapper);
    });

beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
    signInForTest();
    const session = useSessionStore();
    session.viewer = { id: 'u1', email: 'u1@example.com', role: 'user' };
    session.setAbilities({
        tenant: [
            ['read', 'PersonalToken', { userId: 'u1' }],
            ['create', 'PersonalToken', { userId: 'u1' }]
        ]
    });
    vi.mocked(listPersonalTokens).mockResolvedValue(aTokenPage([aToken()]));
    return loadLocale('en');
});

describe('PersonalTokensList', () => {
    it('says "Never" for a token nothing used, with its prefix and worded permissions', () =>
        open().then((wrapper) => {
            expect(wrapper.get('[data-test=personal-token-last-used]').text()).toBe('Never');
            expect(wrapper.get('[data-test=personal-token-prefix]').text()).toBe('pat_a1b2c3d4');
            expect(wrapper.text()).toContain('Your account: read');
        }));

    it('says there are none yet on an empty answer', () => {
        vi.mocked(listPersonalTokens).mockResolvedValue(aTokenPage([]));

        return open().then((wrapper) => {
            expect(wrapper.text()).toContain('You have no personal tokens yet.');
        });
    });

    it('says the read failed instead of claiming there are none', () => {
        vi.mocked(listPersonalTokens).mockRejectedValue(aProblem(500, []));

        return open().then((wrapper) => {
            expect(wrapper.text()).toContain("Couldn't load this list. Try again.");
            expect(wrapper.text()).not.toContain('You have no personal tokens yet.');
        });
    });

    it('offers no revoke where the server says none', () => {
        vi.mocked(listPersonalTokens).mockResolvedValue(
            aTokenPage([aToken({ actions: { revoke: false } })])
        );

        return open().then((wrapper) => {
            expect(wrapper.find('[data-test=row-revoke]').exists()).toBe(false);
        });
    });

    it('asks, then revokes and toasts, naming the token', () => {
        const confirm = vi.fn((_request: { message: string }) => Promise.resolve(true));
        useDialogStore().confirm = confirm;

        return open()
            .then((wrapper) => {
                expect(wrapper.get('[data-test=row-revoke]').attributes('aria-label')).toBe(
                    'Revoke the token My script'
                );
                return wrapper.get('[data-test=row-revoke]').trigger('click').then(flushPromises);
            })
            .then(() => {
                expect(confirm.mock.calls[0]?.[0].message).toBe(
                    'Revoke My script? Any script using it stops working at once.'
                );
                expect(revokePersonalToken).toHaveBeenCalledWith('t1');
                expect(useNotificationsStore().messages.map((entry) => entry.message)).toContain(
                    'Token revoked'
                );
            });
    });

    it('draws a dash, not the flags, in the actions cell of a revoked row', () => {
        vi.mocked(listPersonalTokens).mockResolvedValue(
            aTokenPage([
                aToken({
                    status: 'revoked',
                    revokedAt: '2026-06-01T00:00:00.000Z',
                    actions: { revoke: false }
                })
            ])
        );

        return open().then((wrapper) => {
            const cell = wrapper.get('[data-test=list-row]').findAll('td').at(-1);
            expect(cell?.text()).toBe('—');
        });
    });

    it('offers to make a token only to a viewer who may', () =>
        open().then((wrapper) => {
            expect(wrapper.find('[data-test=personal-token-new]').exists()).toBe(true);
            useSessionStore().setAbilities({
                tenant: [['read', 'PersonalToken', { userId: 'u1' }]]
            });
            return flushPromises().then(() => {
                expect(wrapper.find('[data-test=personal-token-new]').exists()).toBe(false);
            });
        }));

    it('shows a token made since the last open, not the kept empty page', () => {
        vi.mocked(listPersonalTokens).mockResolvedValue(aTokenPage([]));
        const { status: _status, actions: _actions, ...minted } = aToken({ name: 'made after' });
        vi.mocked(createPersonalToken).mockResolvedValue({ ...minted, secret: 'pat_x' });

        return open()
            .then((wrapper) => {
                wrapper.unmount();
                return usePersonalTokensStore().createToken({
                    name: 'made after',
                    permissions: ['read:Account'],
                    expiresAt: '2027-01-01T00:00:00.000Z'
                });
            })
            .then(() => {
                vi.mocked(listPersonalTokens).mockResolvedValue(
                    aTokenPage([aToken({ name: 'made after' })])
                );
                return open();
            })
            .then((wrapper) => {
                expect(wrapper.text()).toContain('made after');
            });
    });

    it('reads the page, page size and sort its address names', () =>
        open('/en/account/personal-tokens?page=2&pageSize=20&sort=-expiresAt').then(() => {
            expect(listPersonalTokens).toHaveBeenCalledWith({
                page: 2,
                pageSize: 20,
                sort: ['-expiresAt']
            });
        }));

    it('keeps a new page in the address', () =>
        (vi.mocked(listPersonalTokens).mockResolvedValue(aTokenPage([aToken()], 25)), open()).then(
            (wrapper) => {
                return wrapper
                    .findComponent({ name: 'ListPagination' })
                    .setValue(2)
                    .then(flushPromises)
                    .then(() =>
                        // The write is a navigation, and one flush does not always see the end of it.
                        vi.waitFor(() => {
                            expect(router.currentRoute.value.query.page).toBe('2');
                        })
                    );
            }
        ));
});

describe('PersonalTokensList: the count', () => {
    it('says how many results there are', () =>
        open().then((wrapper) => {
            expect(wrapper.text()).toContain(i18n.global.t('generic.results-count', 1));
        }));
});

describe('PersonalTokensList: the rows of the last search under a new one that fails', () => {
    it('are not shown: the table says the load failed', () => {
        queryClient.clear();
        return open().then((wrapper) => {
            expect(wrapper.text()).toContain('My script');
            vi.mocked(listPersonalTokens).mockRejectedValue(new Error('network down'));
            return wrapper
                .get('th.v-data-table__th--sortable')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(wrapper.text()).not.toContain('My script');
                    expect(wrapper.text()).toContain("Couldn't load this list. Try again.");
                });
        });
    });
});
