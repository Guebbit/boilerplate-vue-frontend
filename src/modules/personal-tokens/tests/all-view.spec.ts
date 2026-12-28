/**
 * @module
 * The staff list: a whole token typed or pasted never reaches the request or the address and one a
 * link carried is rewritten, the owner filter, the three revoke questions and the audit link.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { listAllPersonalTokens } from '@api';
import PersonalTokensAll from '../views/PersonalTokensAll.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import PageSizeSelect from '@/ui/molecules/PageSizeSelect.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { useDialogStore, type DialogRequest } from '@/ui/dialog.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { typeKeyByKey } from '../../../../tests/support/unit/type-key-by-key.ts';
import { useAllPersonalTokensStore } from '../stores/all.ts';
import { aToken, aTokenPage } from './fixtures.ts';
import { queryClient } from '@/infrastructure/query-client.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    listAllPersonalTokens: vi.fn(),
    revokePersonalTokenAsStaff: vi.fn(() => Promise.resolve())
}));

/** A row of someone else's. */
const CARLA = aToken({ id: 't2', name: 'carla script', owner: { id: 'c1', username: 'carla' } });

/** The secret part of a whole token. */
const SECRET = 'x'.repeat(43);

const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** Signs in as staff, with or without `read:AuditLog`. */
const signIn = (mayReadAudit: boolean) => {
    signInForTest();
    const session = useSessionStore();
    session.viewer = { id: 'a1', email: 'admin@example.com', role: 'admin' };
    session.setAbilities({
        tenant: [
            ['readAll', 'PersonalToken'],
            ['deleteAll', 'PersonalToken'],
            ...(mayReadAudit ? [['read', 'AuditLog']] : [])
        ]
    });
};

/** Opens the list at `url` and returns the wrapper once its first read landed. */
const open = (url = '/en/personal-tokens') =>
    router.push(url).then(() => {
        const wrapper = mount(PersonalTokensAll, {
            global: { plugins: [router, vuetify, i18n] }
        });
        return flushPromises().then(() => wrapper);
    });

/** The filter box's input. */
const box = (wrapper: Awaited<ReturnType<typeof open>>) =>
    wrapper.get('[data-test=filter-credential] input');

/** The token filter of the last request. */
const sentCredential = () => vi.mocked(listAllPersonalTokens).mock.lastCall?.[0]?.credential;

/**
 * What left the page: the request's token filter, the address's, and whether a secret is in it.
 * The address write is a navigation, and one flush does not always see the end of it: a case that
 * reads it does so inside `vi.waitFor`.
 */
const sent = () => ({
    request: sentCredential(),
    address: router.currentRoute.value.query.credential,
    leaked: router.currentRoute.value.fullPath.includes('xxxx')
});

/** What must have left the page: the name in both, and none of the secret. */
const onlyTheName = (name: string) => ({ request: name, address: name, leaked: false });

/** Opens the list and presses the row's revoke, answering no; resolves to the question asked. */
const askToRevoke = () => {
    const confirm = vi.fn((_request: DialogRequest) => Promise.resolve(false));
    useDialogStore().confirm = confirm;
    return open()
        .then((wrapper) => wrapper.get('[data-test=row-revoke]').trigger('click'))
        .then(flushPromises)
        .then(() => confirm.mock.calls[0]?.[0]);
};

beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
    signIn(false);
    vi.mocked(listAllPersonalTokens).mockResolvedValue(aTokenPage([CARLA], 25));
    return loadLocale('en');
});

describe('PersonalTokensAll: a whole token in the filter', () => {
    it.each(['sk_a1b2c3d4', 'pat_a1b2c3d4'])('searches on the name only for a pasted %s', (name) =>
        open().then((wrapper) =>
            box(wrapper)
                .setValue(` ${name}_${SECRET}\n`)
                .then(() => wrapper.get('form').trigger('submit'))
                .then(flushPromises)
                .then(() =>
                    vi.waitFor(() => {
                        expect(sent()).toEqual(onlyTheName(name));
                    })
                )
        )
    );

    it.each(['sk_a1b2c3d4', 'pat_a1b2c3d4'])(
        'never holds a secret character of a %s typed by hand',
        (name) =>
            open().then((wrapper) => {
                const typed = `${name}_${SECRET}`;
                const store = useAllPersonalTokensStore();

                return typeKeyByKey(
                    wrapper.get<HTMLInputElement>('[data-test=filter-credential] input'),
                    typed,
                    () => store.filters.credential
                ).then((held) => {
                    expect(held).toEqual(
                        Array.from({ length: typed.length }, (_, index) => name.slice(0, index + 1))
                    );
                });
            })
    );

    it('writes only the name when the page size changes before any search', () =>
        open().then((wrapper) =>
            box(wrapper)
                .setValue(`pat_a1b2c3d4_${SECRET}`)
                .then(() => {
                    emitOn(wrapper.findComponent(PageSizeSelect), 'update:modelValue', 20);
                    return flushPromises();
                })
                .then(() =>
                    vi.waitFor(() => {
                        expect(router.currentRoute.value.query.credential).toBe('pat_a1b2c3d4');
                        expect(router.currentRoute.value.fullPath).not.toContain('xxxx');
                    })
                )
        ));

    it('sends and writes only the name on a sort before any search', () =>
        open().then((wrapper) =>
            box(wrapper)
                .setValue(`pat_a1b2c3d4_${SECRET}`)
                .then(() => {
                    emitOn(wrapper.findComponent({ name: 'DataTable' }), 'update:sortBy', [
                        { key: 'createdAt', order: 'desc' }
                    ]);
                    return flushPromises();
                })
                .then(() =>
                    vi.waitFor(() => {
                        expect(sent()).toEqual(onlyTheName('pat_a1b2c3d4'));
                    })
                )
        ));

    it('writes only the name on a page change before any search', () =>
        open().then((wrapper) =>
            box(wrapper)
                .setValue(`sk_a1b2c3d4_${SECRET}`)
                .then(() => {
                    emitOn(wrapper.findComponent(ListPagination), 'update:modelValue', 2);
                    return flushPromises();
                })
                .then(() =>
                    vi.waitFor(() => {
                        expect(router.currentRoute.value.query.credential).toBe('sk_a1b2c3d4');
                        expect(router.currentRoute.value.fullPath).not.toContain('xxxx');
                    })
                )
        ));

    it('rewrites an opened link that carries a whole token', () =>
        open(`/en/personal-tokens?credential=pat_a1b2c3d4_${SECRET}`).then((wrapper) =>
            vi.waitFor(() => {
                expect(sent()).toEqual(onlyTheName('pat_a1b2c3d4'));
                expect(box(wrapper).element).toHaveProperty('value', 'pat_a1b2c3d4');
            })
        ));
});

describe('PersonalTokensAll: the rows and the box', () => {
    it('asks again on the next open, not showing the kept page', () =>
        open().then((first) => {
            first.unmount();
            vi.mocked(listAllPersonalTokens).mockResolvedValue(
                aTokenPage([aToken({ ...CARLA, name: 'made since' })])
            );
            return open().then((wrapper) => {
                expect(wrapper.text()).toContain('made since');
            });
        }));

    it('spells a permission as its raw rule id, not in words about the reader', () =>
        open().then((wrapper) => {
            const chips = wrapper.findAll('.v-chip__content').map((chip) => chip.text());
            expect(chips).toContain('read:Account');
            expect(chips).not.toContain('Your account: read');
        }));

    it('shows the name again when a whole token is pasted over it', () =>
        open('/en/personal-tokens?credential=pat_a1b2c3d4').then((wrapper) =>
            box(wrapper)
                .setValue(`pat_a1b2c3d4_${SECRET}`)
                .then(flushPromises)
                .then(() => {
                    expect(box(wrapper).element).toHaveProperty('value', 'pat_a1b2c3d4');
                })
        ));
});

describe('PersonalTokensAll: the owner filter', () => {
    it("narrows to a row's owner, dropping the token filter, in the address and the request", () =>
        open('/en/personal-tokens?credential=pat_a1b2c3d4&sort=-createdAt').then((wrapper) =>
            wrapper
                .get('[data-test=personal-token-owner]')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(vi.mocked(listAllPersonalTokens).mock.lastCall?.[0]).toMatchObject({
                        owner: 'c1',
                        credential: undefined,
                        sort: ['-createdAt']
                    });
                    return vi.waitFor(() => {
                        expect(router.currentRoute.value.query).toEqual({
                            owner: 'c1',
                            sort: '-createdAt'
                        });
                        expect(wrapper.get('[data-test=personal-token-owner-chip]').text()).toBe(
                            'Owner: carla'
                        );
                    });
                })
        ));

    it('opens filtered on ?owner=, and the chip closes it and searches again', () => {
        vi.mocked(listAllPersonalTokens).mockResolvedValue(aTokenPage([]));

        return open('/en/personal-tokens?owner=c1').then((wrapper) => {
            const chip = wrapper.get('[data-test=personal-token-owner-chip]');
            // No row names the owner: the id stands in.
            expect(chip.text()).toBe('Owner: c1');
            expect(vi.mocked(listAllPersonalTokens).mock.lastCall?.[0]).toMatchObject({
                owner: 'c1'
            });

            return chip
                .get('[aria-label="Remove the owner filter"]')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(wrapper.find('[data-test=personal-token-owner-chip]').exists()).toBe(
                        false
                    );
                    expect(vi.mocked(listAllPersonalTokens).mock.lastCall?.[0]).toMatchObject({
                        owner: undefined
                    });
                    return vi.waitFor(() => {
                        expect(router.currentRoute.value.query).toEqual({});
                    });
                });
        });
    });
});

describe('PersonalTokensAll: the revoke question', () => {
    it('names the owner and says they are told', () =>
        askToRevoke().then((request) => {
            expect(request?.message).toBe(
                'Revoke carla script, which belongs to carla? Any script using it stops at once. What it already set up, such as a webhook, keeps running. carla is told by email who revoked it.'
            );
        }));

    it('speaks of "its owner" when the account is gone', () => {
        vi.mocked(listAllPersonalTokens).mockResolvedValue(
            aTokenPage([aToken({ name: 'orphan' })])
        );

        return askToRevoke().then((request) => {
            expect(request?.message).toBe(
                'Revoke orphan? Any script using it stops at once. What it already set up, such as a webhook, keeps running. Its owner is told by email who revoked it.'
            );
        });
    });

    it("asks the own list's question for the viewer's own token", () => {
        vi.mocked(listAllPersonalTokens).mockResolvedValue(
            aTokenPage([aToken({ name: 'mine', owner: { id: 'a1', username: 'admin' } })])
        );

        return askToRevoke().then((request) => {
            expect(request?.message).toBe(
                'Revoke mine? Any script using it stops working at once.'
            );
        });
    });

    it('links to the trail on the token’s public name, for a viewer who may read it', () => {
        signIn(true);

        return askToRevoke().then((request) => {
            const link = request?.link;
            if (!link) throw new Error('the revoke question carries no link');
            expect(router.resolve(link.to).fullPath).toBe(
                '/en/audit?audit-credential=pat_a1b2c3d4'
            );
            expect(link.label).toBe('Recorded actions of this token (opens in a new tab)');
            expect(link.note).toContain('does not prove the token is safe');
        });
    });

    it('carries no link without read:AuditLog', () =>
        askToRevoke().then((request) => {
            expect(request).not.toHaveProperty('link');
        }));
});

describe('PersonalTokensAll: the count', () => {
    it('says how many results there are', () =>
        open().then((wrapper) => {
            expect(wrapper.text()).toContain(i18n.global.t('generic.results-count', 25));
        }));
});

describe('PersonalTokensAll: the rows of the last search under a new one that fails', () => {
    it('are not shown: the table says the load failed', () => {
        queryClient.clear();
        return open().then((wrapper) => {
            expect(wrapper.text()).toContain('carla script');
            vi.mocked(listAllPersonalTokens).mockRejectedValue(new Error('network down'));
            return wrapper
                .get('th.v-data-table__th--sortable')
                .trigger('click')
                .then(flushPromises)
                .then(() => {
                    expect(wrapper.text()).not.toContain('carla script');
                    expect(wrapper.text()).toContain("Couldn't load this list. Try again.");
                });
        });
    });
});
