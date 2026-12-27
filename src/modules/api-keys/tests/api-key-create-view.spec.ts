/**
 * @module
 * Mounts the real credential mint page and answers the mint with the backend's refusal of
 * permissions the caller does not hold (422, `details.permissions`). The refusal names each key on
 * the permissions field, and it must stay there while the visitor edits OTHER fields: the form
 * re-checks itself live once errors are on display, and only an edit to the permissions clears it.
 * `mintCredential` is spied at the api-keys store.
 *
 * The reveal dialog also carries a curl line with the shown secret: it is on screen while the dialog
 * is, and nowhere after Continue.
 */
import { afterEach, describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import ApiKeyCreate from '../views/ApiKeyCreate.vue';
import { useApiKeysStore } from '../store';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { asStub } from '../../../../tests/support/stub.ts';

wireModulesIntoCore();

/**
 * The permission key the refusal names.
 */
const REFUSED = 'read:ObservabilitySnapshot';

/**
 * The message the page puts on the permissions field for {@link REFUSED}.
 */
const REFUSED_MESSAGE = `Cannot be given to this key: ${REFUSED}`;

/**
 * The real app router: the page links back to the list through it.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Mounts the page with the mint spied BEFORE mount, refusing {@link REFUSED}.
 *
 * @returns The mounted page.
 */
const mountPage = () => {
    vi.spyOn(useApiKeysStore(), 'mintCredential').mockRejectedValue(
        aProblem(422, [
            {
                code: 'VALIDATION_ERROR',
                message: 'Permission not held',
                details: { field: 'permissions', permissions: [REFUSED] },
                field: 'permissions'
            }
        ])
    );
    return mount(ApiKeyCreate, {
        global: {
            plugins: [router, vuetify, i18n],
            stubs: { RouterLink: { template: '<a><slot /></a>' } }
        }
    });
};

/**
 * Fills every field validly and submits, so the mint runs and is refused.
 *
 * @param wrapper - The mounted page.
 * @returns A promise settling once the refusal is on screen.
 */
const submitRefused = (wrapper: ReturnType<typeof mountPage>) =>
    wrapper
        .get('[data-test=api-key-name] input')
        .setValue('ci key')
        .then(() => wrapper.findComponent({ name: 'VCombobox' }).setValue([REFUSED]))
        .then(() =>
            wrapper.get('[data-test=api-key-expires-at] input').setValue('2099-01-01T10:00')
        )
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);

/** The permissions field's rendered text, error message included. */
const permissionsField = (wrapper: ReturnType<typeof mountPage>) =>
    wrapper.get('[data-test=api-key-permissions]');

describe('ApiKeyCreate: a refused permission', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        return loadLocale('en').then(() =>
            router.push('/en/api-keys/create').then(() => router.isReady())
        );
    });

    it('says the permissions are fixed once the key is created', () => {
        const wrapper = mountPage();

        expect(wrapper.get('[data-test=api-key-fixed-permissions]').text()).toBe(
            'The permissions are fixed once the key is created. To change them, mint a new key and revoke the old one.'
        );
    });

    it('names the refused key on the permissions field', () => {
        const wrapper = mountPage();

        return submitRefused(wrapper).then(() => {
            expect(permissionsField(wrapper).text()).toContain(REFUSED_MESSAGE);
        });
    });

    it('keeps the refusal while the visitor edits another field', () => {
        const wrapper = mountPage();

        return submitRefused(wrapper)
            .then(() => wrapper.get('[data-test=api-key-name] input').setValue('ci key 2'))
            .then(() => {
                expect(permissionsField(wrapper).text()).toContain(REFUSED_MESSAGE);
            });
    });

    it('clears the refusal once the visitor changes the permissions', () => {
        const wrapper = mountPage();

        return submitRefused(wrapper)
            .then(() => wrapper.findComponent({ name: 'VCombobox' }).setValue(['read:User']))
            .then(() => {
                expect(permissionsField(wrapper).text()).not.toContain(REFUSED_MESSAGE);
            });
    });
});

/**
 * The secret the mocked mint answers with.
 */
const SECRET = 'sk_a1b2c3d4_thesecret';

/**
 * Mounts the page with the mint answering {@link SECRET}. `VDialog` is a pass-through: the real
 * one teleports its card to `document.body`, and what is under test is what the page puts in it.
 *
 * @returns The mounted page.
 */
const mountMinting = () => {
    vi.spyOn(useApiKeysStore(), 'mintCredential').mockResolvedValue({
        id: 'key1',
        name: 'ci key',
        publicPrefix: 'a1b2c3d4',
        permissions: ['read:User'],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        expiresAt: '2099-01-01T10:00:00.000Z',
        secret: SECRET
    });
    return mount(ApiKeyCreate, {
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
};

/**
 * Submits the form and lets the mint land, so the reveal dialog is open.
 *
 * @param wrapper - The mounted page.
 * @returns A promise settling once the dialog is on screen.
 */
const mint = (wrapper: ReturnType<typeof mountMinting>) =>
    wrapper
        .get('[data-test=api-key-name] input')
        .setValue('ci key')
        .then(() => wrapper.findComponent({ name: 'VCombobox' }).setValue(['read:User']))
        .then(() =>
            wrapper.get('[data-test=api-key-expires-at] input').setValue('2099-01-01T10:00')
        )
        .then(() => wrapper.get('form').trigger('submit'))
        .then(flushPromises);

describe('ApiKeyCreate: the curl line in the reveal dialog', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        return loadLocale('en').then(() =>
            router.push('/en/api-keys/create').then(() => router.isReady())
        );
    });

    afterEach(() => {
        delete (globalThis as { __APP_CONFIG?: unknown }).__APP_CONFIG;
    });

    it('holds the shown secret once and calls GET /locales on the API base', () => {
        (globalThis as { __APP_CONFIG?: unknown }).__APP_CONFIG = {
            API_URL: 'https://api.example.test/'
        };
        const wrapper = mountMinting();

        return mint(wrapper).then(() => {
            const line = wrapper.get('[data-test=api-key-curl]').text();
            expect(line).toBe(
                `curl -i -H "Authorization: Bearer ${SECRET}" https://api.example.test/locales`
            );
            expect(line.split(SECRET)).toHaveLength(2);
        });
    });

    it('calls the page own origin when the API is served from it', () => {
        const wrapper = mountMinting();

        return mint(wrapper).then(() => {
            expect(wrapper.get('[data-test=api-key-curl]').text()).toBe(
                `curl -i -H "Authorization: Bearer ${SECRET}" ${location.origin}/locales`
            );
        });
    });

    it('is gone with the dialog once the visitor continues', () => {
        const wrapper = mountMinting();

        return mint(wrapper)
            .then(() => wrapper.get('[data-test=secret-reveal-confirm-saved] input').setValue(true))
            .then(() => wrapper.get('[data-test=secret-reveal-continue]').trigger('click'))
            .then(flushPromises)
            .then(() => {
                expect(wrapper.find('[data-test=api-key-curl]').exists()).toBe(false);
                expect(wrapper.html()).not.toContain(SECRET);
            });
    });
});

/** Presses Create, leaves, and lets the mint answer; `meanwhile` runs before the answer. */
const mintAndLeave = (meanwhile: () => void = () => undefined) => {
    type Minted = Awaited<ReturnType<ReturnType<typeof useApiKeysStore>['mintCredential']>>;
    const answer = Promise.withResolvers<Minted>();
    vi.spyOn(useApiKeysStore(), 'mintCredential').mockReturnValue(answer.promise);
    const wrapper = mount(ApiKeyCreate, {
        global: {
            plugins: [router, vuetify, i18n],
            stubs: { RouterLink: { template: '<a><slot /></a>' } }
        }
    });
    return mint(wrapper)
        .then(() => {
            wrapper.unmount();
            meanwhile();
            answer.resolve(asStub<NonNullable<Minted>>({ id: 'key1', secret: SECRET }));
            return flushPromises();
        })
        .then(() => useNotificationsStore().history.map(({ message }) => message));
};

describe('ApiKeyCreate: the answer lands after the page was left', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
        signInForTest();
        useSessionStore().viewer = { id: 'u1', email: 'u1@example.com', role: 'admin' };
        return loadLocale('en').then(() =>
            router.push('/en/api-keys/create').then(() => router.isReady())
        );
    });

    it('says the key was made and its secret lost', () =>
        mintAndLeave().then((toasts) => {
            expect(toasts).toEqual([
                'The key ci key was created but its secret was not shown. Revoke it and make a new one.'
            ]);
        }));

    it('says nothing to whoever signed in after', () =>
        mintAndLeave(() => {
            useSessionStore().viewer = { id: 'u2', email: 'u2@example.com', role: 'admin' };
        }).then((toasts) => {
            expect(toasts).toEqual([]);
        }));
});
