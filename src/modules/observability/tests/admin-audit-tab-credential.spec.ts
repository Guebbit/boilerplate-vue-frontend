/**
 * @module
 * A whole key in the audit tab's credential box or link must not reach the address bar. The box
 * cuts it as it is typed or pasted, so a page change that never searched writes the name only; a
 * link that carries the whole token is rewritten.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { VTextField } from 'vuetify/components';
import * as schemas from '@api/schemas';
import AdminAuditTab from '../components/AdminAuditTab.vue';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import { typeKeyByKey } from '../../../../tests/support/unit/type-key-by-key.ts';

wireModulesIntoCore();

/** An audit answer with more pages than one, so the pager has somewhere to go. */
const PAGE = { items: [], meta: { page: 1, pageSize: 50, totalItems: 200, totalPages: 4 } };

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listAuditEntries: vi.fn(() =>
        Promise.resolve(contractResponse(schemas.ListAuditEntriesResponse, PAGE))
    )
}));

/** A whole personal token: the name, then the secret. */
const WHOLE = `pat_a1b2c3d4_${'x'.repeat(43)}`;

/** Memory-history router carrying the real module routes. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Waits for the address to hold the name. The write is a navigation, and one flush does not always
 * see the end of it.
 */
const addressNamed = () =>
    vi.waitFor(() => {
        expect(router.currentRoute.value.query['audit-credential']).toBe('pat_a1b2c3d4');
    });

/** Mounts the tenant trail. */
const mountTab = () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    return mount(AdminAuditTab, {
        props: { endpoint: 'tenant' },
        global: { plugins: [vuetify, i18n, pinia, router] }
    });
};

beforeEach(() => {
    vi.clearAllMocks();
    return router.push('/en/audit').then(() => loadLocale('en'));
});

describe('the audit credential filter and the address', () => {
    it('writes only the name on a page change after a paste that never searched', () => {
        const wrapper = mountTab();

        return flushPromises()
            .then(() => wrapper.get('[data-test=filter-credential] input').setValue(WHOLE))
            .then(() => {
                emitOn(wrapper.findComponent(ListPagination), 'update:modelValue', 2);
                return addressNamed();
            })
            .then(() => {
                expect(router.currentRoute.value.fullPath).not.toContain('xxxx');
            });
    });

    it('rewrites a link that carries the whole token', () =>
        router
            .push(`/en/audit?audit-credential=${WHOLE}`)
            .then(() => {
                mountTab();
                return addressNamed();
            })
            .then(() => {
                expect(router.currentRoute.value.fullPath).not.toContain('xxxx');
            }));

    it('shows the name again when a whole token is pasted over it', () => {
        const wrapper = mountTab();
        const box = () => wrapper.get('[data-test=filter-credential] input');

        return flushPromises()
            .then(() => box().setValue('pat_a1b2c3d4'))
            .then(() => box().setValue(WHOLE))
            .then(flushPromises)
            .then(() => {
                expect(box().element).toHaveProperty('value', 'pat_a1b2c3d4');
            });
    });

    it('never holds a secret character of a token typed by hand', () => {
        const wrapper = mountTab();
        const held = (): unknown =>
            wrapper
                .findAllComponents(VTextField)
                .find((field) => field.attributes('data-test') === 'filter-credential')
                ?.props('modelValue');

        return flushPromises()
            .then(() =>
                typeKeyByKey(
                    wrapper.get<HTMLInputElement>('[data-test=filter-credential] input'),
                    WHOLE,
                    held
                )
            )
            .then((values) => {
                expect(values).toEqual(
                    Array.from({ length: WHOLE.length }, (_, index) =>
                        'pat_a1b2c3d4'.slice(0, index + 1)
                    )
                );
            });
    });
});
