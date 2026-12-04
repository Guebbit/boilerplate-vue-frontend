/**
 * @module
 * The held-accounts page: the list of paused and flagged accounts with what each carries, the
 * two filters it sends, and the writes a person with `update:PurchaseHold` makes from it — replace
 * a hold, lift one, or mark a flagged account reviewed. A person who may only read sees the rows
 * and none of the writes.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { liftPurchaseHold, listPurchaseHolds, placePurchaseHold } from '@api';
import type { HeldAccount, HeldAccountsResponse } from '@types';
import HeldAccounts from '../views/HeldAccounts.vue';
import { usePurchaseHoldsStore } from '../purchase-holds-store';
import { useSessionStore } from '@/infrastructure/session.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest, signOutForTest } from '../../../../tests/support/unit/fake-session.ts';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    listPurchaseHolds: vi.fn(),
    placePurchaseHold: vi.fn(),
    liftPurchaseHold: vi.fn()
}));

/**
 * The real app router, scoped to the modules this suite enables: the page links a row to its
 * account's page.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** A far-future end, so a hold reads as in force whatever the clock. */
const LATER = '2999-01-01T12:00:00.000Z';

/** An account under a staff hold. */
const HELD: HeldAccount = {
    userId: 'u1',
    email: 'held@example.com',
    username: 'held',
    hold: {
        until: LATER,
        reason: 'staff',
        note: 'Please write to us.',
        setAt: '2026-10-19T10:00:00.000Z'
    }
};

/** An account the shop's rule flagged, with no hold in force. */
const FLAGGED: HeldAccount = {
    userId: 'u2',
    email: 'flagged@example.com',
    username: 'flagged',
    flaggedAt: '2026-10-19T10:00:00.000Z'
};

/**
 * What the list answers.
 *
 * @param items - the rows
 * @returns the response envelope
 */
const page = (items: HeldAccount[]): HeldAccountsResponse => ({
    items,
    meta: { page: 1, pageSize: 10, totalItems: items.length, totalPages: 1 }
});

/**
 * Signs a stub staff member in.
 *
 * @param can - the rules they hold
 */
const signIn = (can: [string, string][]) => {
    const session = useSessionStore();
    signInForTest();
    session.viewer = { id: 'staff-1', email: 'sam@example.com', role: 'moderator' };
    session.setAbilities({ tenant: can, platform: [] });
};

/** What a moderator holds on this page. */
const MANAGER: [string, string][] = [
    ['read', 'PurchaseHold'],
    ['update', 'PurchaseHold']
];

/**
 * Mounts the page with Vuetify's `v-dialog` shell stubbed so the hold dialog's content renders.
 */
const mountPage = () =>
    mount(HeldAccounts, {
        global: {
            plugins: [router, vuetify, i18n],
            stubs: { VDialog: { template: '<div><slot /></div>' } }
        }
    });

beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(listPurchaseHolds)
        .mockReset()
        .mockResolvedValue(page([HELD, FLAGGED]));
    vi.mocked(placePurchaseHold).mockReset().mockResolvedValue(HELD);
    vi.mocked(liftPurchaseHold).mockReset().mockResolvedValue(FLAGGED);
    return loadLocale('en').then(() =>
        router.push('/en/sales/held-accounts').then(() => router.isReady())
    );
});

describe('the held-accounts page', () => {
    it('lists each account with its hold and its review flag', async () => {
        signIn(MANAGER);
        const wrapper = mountPage();
        await flushPromises();

        const rows = wrapper.findAll('[data-test=list-row]');
        expect(rows).toHaveLength(2);
        expect(rows[0].get('[data-test=row-purchase-hold]').text()).toBe('Checkout paused');
        expect(rows[0].text()).toContain('Paused by staff');
        expect(rows[0].text()).toContain('Please write to us.');
        expect(rows[1].get('[data-test=row-needs-review]').text()).toContain('Needs review since');
        expect(rows[1].find('[data-test=row-purchase-hold]').exists()).toBe(false);
    });

    it('asks for the first page with no filter, and sends the two filters once picked', async () => {
        signIn(MANAGER);
        const wrapper = mountPage();
        await flushPromises();
        expect(listPurchaseHolds).toHaveBeenLastCalledWith({ page: 1, pageSize: 10 });

        const store = usePurchaseHoldsStore();
        store.filters.held = true;
        store.filters.review = true;
        await wrapper.get('form').trigger('submit');
        await flushPromises();

        expect(listPurchaseHolds).toHaveBeenLastCalledWith({
            page: 1,
            pageSize: 10,
            held: true,
            review: true
        });
    });

    it('shows a reader the rows and none of the writes', async () => {
        signIn([['read', 'PurchaseHold']]);
        const wrapper = mountPage();
        await flushPromises();

        expect(wrapper.findAll('[data-test=list-row]')).toHaveLength(2);
        expect(wrapper.find('[data-test=row-replace-hold]').exists()).toBe(false);
        expect(wrapper.find('[data-test=row-lift-hold]').exists()).toBe(false);
        expect(wrapper.find('[data-test=held-account-picker]').exists()).toBe(false);
    });

    it('lifts a hold at once, with no confirmation, and says so', async () => {
        signIn(MANAGER);
        const addMessage = vi.spyOn(useNotificationsStore(), 'addMessage');
        const wrapper = mountPage();
        await flushPromises();

        await wrapper.findAll('[data-test=row-lift-hold]')[0].trigger('click');
        await flushPromises();

        expect(liftPurchaseHold).toHaveBeenCalledWith('u1');
        expect(addMessage).toHaveBeenCalledWith(expect.stringContaining('lifted'));
    });

    it('marks a flagged account with no hold as reviewed, through the same lift, with its own toast', async () => {
        signIn(MANAGER);
        const addMessage = vi.spyOn(useNotificationsStore(), 'addMessage');
        const wrapper = mountPage();
        await flushPromises();

        const button = wrapper.findAll('[data-test=row-lift-hold]')[1];
        expect(button.text()).toBe('Mark as reviewed');
        await button.trigger('click');
        await flushPromises();

        expect(liftPurchaseHold).toHaveBeenCalledWith('u2');
        expect(addMessage).toHaveBeenCalledWith(expect.stringContaining('marked as reviewed'));
    });

    it('replaces a hold with what the dialog collected', async () => {
        signIn(MANAGER);
        const wrapper = mountPage();
        await flushPromises();

        await wrapper.findAll('[data-test=row-replace-hold]')[0].trigger('click');
        await flushPromises();
        await wrapper.get('[data-test=user-purchase-hold-confirm]').trigger('click');
        await flushPromises();

        const [userId, body] = vi.mocked(placePurchaseHold).mock.calls[0];
        expect(userId).toBe('u1');
        // The hold ends at the close of the chosen day, UTC.
        expect(body.until).toMatch(/T23:59:59\.999Z$/);
    });

    it('tells a failed write in place and keeps the page', async () => {
        signIn(MANAGER);
        vi.mocked(liftPurchaseHold).mockRejectedValue(new Error('refused'));
        const wrapper = mountPage();
        await flushPromises();

        await wrapper.findAll('[data-test=row-lift-hold]')[0].trigger('click');
        await flushPromises();

        expect(wrapper.get('[data-test=held-accounts-row-action-error]').text()).not.toBe('');
        expect(wrapper.findAll('[data-test=list-row]')).toHaveLength(2);
    });
});

describe('the held-accounts page — a failed load', () => {
    it('tells the table the load failed, not "nothing held", when the read fails', async () => {
        signIn(MANAGER);
        vi.mocked(listPurchaseHolds).mockRejectedValue(new Error('network down'));

        const wrapper = mountPage();
        await flushPromises();

        expect(wrapper.get('table').text()).toContain("Couldn't load this list. Try again.");
    });

    it('empties the rows at a sign-out without touching the page or the URL the list is on', async () => {
        signIn(MANAGER);
        const store = usePurchaseHoldsStore();
        store.filters.review = true;
        store.pageCurrent = 2;
        const wrapper = mountPage();
        await flushPromises();
        expect(wrapper.findAll('[data-test=list-row]')).toHaveLength(2);
        const replace = vi.spyOn(router, 'replace');
        replace.mockClear();

        signOutForTest();
        await flushPromises();

        expect(wrapper.findAll('[data-test=list-row]')).toHaveLength(0);
        expect(store.pageCurrent).toBe(2);
        expect(replace).not.toHaveBeenCalled();
    });
});
