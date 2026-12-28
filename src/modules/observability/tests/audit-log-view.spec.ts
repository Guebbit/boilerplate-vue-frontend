/**
 * @module
 * `AuditLog.vue` — the page reads the record off its own query string and hands it to
 * `AdminAuditTab`, so a "History" link (`UserTarget.vue`/`OrderTarget.vue`) and the plain `/audit`
 * nav entry land on the same page scoped correctly either way. The first blocks stub the tab (its
 * fetching is `admin-audit-tab.spec.ts`'s job); the last mounts the real one, since a History link's
 * `target` becoming the filter's `audit-target` is between the two.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { listAuditEntries } from '@api';
import * as schemas from '@api/schemas';
import PageHeader from '@/ui/molecules/PageHeader.vue';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import AuditLog from '../views/AuditLog.vue';
import AdminAuditTab from '../components/AdminAuditTab.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';

wireModulesIntoCore();

/** An empty audit answer: only what is asked for matters here. */
const PAGE = { items: [], meta: { page: 1, pageSize: 50, totalItems: 0, totalPages: 0 } };

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listAuditEntries: vi.fn(() =>
        Promise.resolve(contractResponse(schemas.ListAuditEntriesResponse, PAGE))
    )
}));

/** Memory-history router carrying the real module routes. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** Mounts the site audit-log page with the real router, i18n and Vuetify. */
const mountAuditLog = () =>
    mount(AuditLog, {
        global: {
            plugins: [router, vuetify, i18n],
            stubs: {
                AdminAuditTab: true
            }
        }
    });

beforeEach(() => loadLocale('en'));

describe('with no target query param', () => {
    it("passes no target to AdminAuditTab — the site's whole trail", () => {
        return router.push('/en/audit').then(() => {
            const wrapper = mountAuditLog();

            const tab = wrapper.getComponent(AdminAuditTab);
            expect(tab.props('endpoint')).toBe('tenant');
            expect(tab.props('target')).toBeUndefined();
        });
    });
});

describe('with a target query param', () => {
    it("passes it straight through — a record's history", () => {
        return router.push('/en/audit?target=o1').then(() => {
            const wrapper = mountAuditLog();

            expect(wrapper.getComponent(AdminAuditTab).props('target')).toBe('o1');
        });
    });
});

/** Opens the page at `path` and waits for the first read. */
const openAt = (path: string) =>
    router.push(path).then(() => {
        const pinia = createPinia();
        setActivePinia(pinia);
        const wrapper = mount(AuditLog, { global: { plugins: [router, vuetify, i18n, pinia] } });
        return flushPromises().then(() => wrapper);
    });

/** Waits for the address to have dropped `target` and to hold this `audit-target`. */
const addressReads = (auditTarget: string | undefined) =>
    vi.waitFor(() => {
        expect(router.currentRoute.value.query.target).toBeUndefined();
        expect(router.currentRoute.value.query['audit-target']).toBe(auditTarget);
    });

const titleOf = (wrapper: ReturnType<typeof mountAuditLog>): unknown =>
    wrapper.getComponent(PageHeader).props('title');

const lastRead = () => vi.mocked(listAuditEntries).mock.lastCall?.[0];

describe('a History link, on the real tab', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("becomes the filter's own key, and names the record", () =>
        openAt('/en/audit?target=o1').then((wrapper) =>
            addressReads('o1').then(() => {
                expect(titleOf(wrapper)).toBe('History of o1');
                expect(lastRead()).toMatchObject({ target: 'o1' });
            })
        ));

    it('gives way to an `audit-target` already in the address', () =>
        openAt('/en/audit?target=o1&audit-target=o2').then((wrapper) =>
            addressReads('o2').then(() => {
                expect(titleOf(wrapper)).toBe('History of o2');
                expect(lastRead()).toMatchObject({ target: 'o2' });
            })
        ));

    it('names nobody after Reset', () =>
        openAt('/en/audit?target=o1').then((wrapper) =>
            addressReads('o1')
                .then(() => wrapper.get('[data-test=search-reset]').trigger('click'))
                .then(() => addressReads(undefined))
                .then(() => {
                    expect(titleOf(wrapper)).toBe(i18n.global.t('audit-log-page.page-title'));
                })
        ));

    it('names the record of the next search', () =>
        openAt('/en/audit?target=o1').then((wrapper) =>
            addressReads('o1')
                .then(() => wrapper.get('[data-test=filter-target] input').setValue('o3'))
                .then(() => wrapper.get('form').trigger('submit'))
                .then(() => addressReads('o3'))
                .then(() => {
                    expect(titleOf(wrapper)).toBe('History of o3');
                })
        ));

    it('is only dropped when the address repeats it', () =>
        openAt('/en/audit?target=o1&target=o2').then((wrapper) =>
            addressReads(undefined).then(() => {
                expect(titleOf(wrapper)).toBe(i18n.global.t('audit-log-page.page-title'));
                expect(lastRead()).not.toHaveProperty('target', expect.anything());
            })
        ));
});
