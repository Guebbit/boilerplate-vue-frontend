/**
 * @module
 * Page-level spec for the users list's header sort: the header sorts the WHOLE result on the
 * server, so a click on an API-sortable column becomes `filters.sort` and a fresh search from
 * page 1, and a column the API cannot sort by stays inert. Same template as the orders list's
 * "sorting from the header" suite; the sort plumbing itself is `useServerSort`'s.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { searchUsers } from '@api';
import { createPinia, setActivePinia } from 'pinia';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import UsersList from '../views/UsersList.vue';
import { useUsersStore } from '../store.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import {
    aUser,
    ALL_USER_ACTIONS,
    NO_USER_ACTIONS,
    userActionsOf
} from '../../../../tests/support/unit/fixtures-users.ts';
import { contractResponse } from '../../../../tests/support/unit/orval-fixture-schema.ts';
import * as schemas from '@api/schemas';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import UserAccessDialog from '../components/UserAccessDialog.vue';
import { useSessionStore } from '@/infrastructure/session.ts';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';
import { queryClient } from '@/infrastructure/query-client.ts';

wireModulesIntoCore();

/*
 * The one client call the page's search makes; answered with a one-row page so the table, and so
 * its headers, render.
 */
vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@api')>()),
    searchUsers: vi.fn()
}));

/**
 * The real app router, scoped to the modules this test suite enables.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Mounts the page against a one-row result and waits for the first search to settle.
 *
 * @param items - The rows the search answers; one default user when omitted.
 * @returns The mounted wrapper.
 */
const mountWithRows = async (items: ReturnType<typeof aUser>[] = [aUser()]) => {
    vi.mocked(searchUsers).mockResolvedValue(
        asStub<Awaited<ReturnType<typeof searchUsers>>>(
            contractResponse(schemas.SearchUsersResponse, {
                items,
                meta: { page: 1, pageSize: 10, totalItems: items.length, totalPages: 1 }
            })
        )
    );
    const wrapper = mount(UsersList, {
        global: {
            plugins: [router, vuetify, i18n]
        }
    });
    await flushPromises();
    return wrapper;
};

/**
 * Finds a table header cell by its visible title.
 *
 * @param wrapper - The mounted page.
 * @param title - The column title as rendered.
 * @returns The matching `<th>`, or `undefined`.
 */
const headOf = (wrapper: Awaited<ReturnType<typeof mountWithRows>>, title: string) =>
    wrapper.findAll('th').find((head) => head.text().includes(title));

beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    return loadLocale('en').then(() => router.push('/en/users').then(() => router.isReady()));
});

describe('UsersList — sorting from the header', () => {
    it('sends the clicked column to the API as the sort, and keeps it in the store', async () => {
        const wrapper = await mountWithRows();

        await headOf(wrapper, 'Email')?.trigger('click');
        await flushPromises();

        expect(useUsersStore().filters.sort).toBe('email');
        expect(searchUsers).toHaveBeenLastCalledWith(expect.objectContaining({ sort: ['email'] }));
    });

    it('sorts descending on the second click of the same column', async () => {
        const wrapper = await mountWithRows();

        await headOf(wrapper, 'Username')?.trigger('click');
        await headOf(wrapper, 'Username')?.trigger('click');
        await flushPromises();

        expect(useUsersStore().filters.sort).toBe('-username');
        expect(searchUsers).toHaveBeenLastCalledWith(
            expect.objectContaining({ sort: ['-username'] })
        );
    });

    it('leaves the columns the API cannot sort by inert', async () => {
        const wrapper = await mountWithRows();

        expect(headOf(wrapper, 'Role')?.classes()).not.toContain('v-data-table__th--sortable');
        expect(headOf(wrapper, 'Active')?.classes()).not.toContain('v-data-table__th--sortable');
        expect(headOf(wrapper, 'Email')?.classes()).toContain('v-data-table__th--sortable');
        expect(headOf(wrapper, 'Created at')?.classes()).toContain('v-data-table__th--sortable');
    });
});

/** A soft-deleted account scheduled for erasure by its owner, restorable by this admin. */
const scheduledRow = () =>
    aUser({
        id: 'u1',
        username: 'leaving',
        deletedAt: '2026-10-01T00:00:00.000Z',
        purgeAt: '2026-10-31T00:00:00.000Z',
        actions: { ...ALL_USER_ACTIONS, delete: false }
    });

/**
 * The row actions are the server's answer for THIS admin on THIS account (the route's key and the
 * rank rule together), not the session's: a moderator may edit, ban and erase a customer and none
 * of those on a support agent; support may edit a customer and not ban or erase.
 */
describe('UsersList — the row actions follow each row’s own `actions`', () => {
    it('offers every write on a row that allows them, and only the view on one that allows none', async () => {
        const wrapper = await mountWithRows([
            aUser({
                id: 'u1',
                username: 'customer',
                actions: { ...ALL_USER_ACTIONS, restore: false }
            }),
            aUser({
                id: 'u2',
                username: 'support',
                actions: NO_USER_ACTIONS
            })
        ]);

        const rows = wrapper.findAll('tbody tr');
        const writesOf = (row: (typeof rows)[number]) =>
            row
                .findAll('[data-test]')
                .map((button) => button.attributes('data-test'))
                .filter((name) => name?.startsWith('row-') && name !== 'row-view')
                .toSorted();

        expect(writesOf(rows[0])).toEqual([
            'row-access',
            'row-delete',
            'row-edit',
            'row-hard-delete'
        ]);
        expect(writesOf(rows[1])).toEqual([]);
        expect(rows[1].find('[data-test=row-view]').exists()).toBe(true);
    });

    it('offers restore, not delete, on a row the server says is restorable', async () => {
        const wrapper = await mountWithRows([
            aUser({
                id: 'u1',
                username: 'gone',
                deletedAt: '2026-10-01T00:00:00.000Z',
                actions: { ...ALL_USER_ACTIONS, delete: false }
            })
        ]);

        const row = wrapper.get('tbody tr');

        expect(row.find('[data-test=row-restore]').exists()).toBe(true);
        expect(row.find('[data-test=row-delete]').exists()).toBe(false);
    });

    describe('a row its owner asked to delete', () => {
        it('shows when it is erased', async () => {
            const wrapper = await mountWithRows([scheduledRow()]);

            expect(wrapper.get('[data-test=row-erases-on]').text()).toContain('Erases on');
            expect(wrapper.get('[data-test=row-erases-on]').text()).toMatch(/\d{1,2}:\d{2}/);
        });

        it('shows no such chip on an account an admin soft-deleted', async () => {
            const wrapper = await mountWithRows([
                aUser({
                    id: 'u1',
                    deletedAt: '2026-10-01T00:00:00.000Z',
                    actions: { ...ALL_USER_ACTIONS, delete: false }
                })
            ]);

            expect(wrapper.find('[data-test=row-erases-on]').exists()).toBe(false);
        });

        it('asks first, naming the owner’s right, and restores nothing when declined', async () => {
            const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(false);
            const restore = vi.spyOn(useUsersStore(), 'restoreUser');
            const wrapper = await mountWithRows([scheduledRow()]);

            await wrapper.get('[data-test=row-restore]').trigger('click');
            await flushPromises();

            expect(confirm).toHaveBeenCalledExactlyOnceWith(
                expect.objectContaining({
                    message: expect.stringContaining(
                        'leaving asked for this account to be erased'
                    ) as string
                })
            );
            expect(restore).not.toHaveBeenCalled();
        });

        it('restores once the admin says restore anyway', async () => {
            vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);
            const restore = vi.spyOn(useUsersStore(), 'restoreUser').mockResolvedValue(undefined);
            const wrapper = await mountWithRows([scheduledRow()]);

            await wrapper.get('[data-test=row-restore]').trigger('click');
            await flushPromises();

            expect(restore).toHaveBeenCalledExactlyOnceWith('u1');
        });

        it('restores an admin’s own soft delete with no question', async () => {
            const confirm = vi.spyOn(useDialogStore(), 'confirm');
            const restore = vi.spyOn(useUsersStore(), 'restoreUser').mockResolvedValue(undefined);
            const wrapper = await mountWithRows([
                aUser({
                    id: 'u2',
                    deletedAt: '2026-10-01T00:00:00.000Z',
                    actions: { ...ALL_USER_ACTIONS, delete: false }
                })
            ]);

            await wrapper.get('[data-test=row-restore]').trigger('click');
            await flushPromises();

            expect(confirm).not.toHaveBeenCalled();
            expect(restore).toHaveBeenCalledExactlyOnceWith('u2');
        });
    });

    it('offers edit and access, but no delete, on a row that allows only the profile edit', async () => {
        const wrapper = await mountWithRows([
            aUser({
                id: 'u1',
                username: 'customer',
                actions: userActionsOf({ update: true, assignRole: true })
            })
        ]);

        const row = wrapper.get('tbody tr');

        expect(row.find('[data-test=row-edit]').exists()).toBe(true);
        expect(row.find('[data-test=row-access]').exists()).toBe(true);
        expect(row.find('[data-test=row-delete]').exists()).toBe(false);
        expect(row.find('[data-test=row-hard-delete]').exists()).toBe(false);
    });

    it('offers the access shortcut on a ban-only row, which edits nothing else', async () => {
        const wrapper = await mountWithRows([
            aUser({
                id: 'u1',
                username: 'customer',
                actions: userActionsOf({
                    activate: true,
                    deactivate: true
                })
            })
        ]);

        const row = wrapper.get('tbody tr');

        expect(row.find('[data-test=row-access]').exists()).toBe(true);
        expect(row.find('[data-test=row-edit]').exists()).toBe(false);
    });
});

describe('UsersList — a failed load', () => {
    it('tells the table the load failed, not "no data", when the search fails', async () => {
        vi.mocked(searchUsers).mockRejectedValue(new Error('network down'));

        const wrapper = mount(UsersList, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        expect(wrapper.get('table').text()).toContain("Couldn't load this list. Try again.");
        expect(wrapper.get('table').text()).not.toContain('No data available');
    });
});

describe('UsersList — the count and a late failure', () => {
    it('says how many results there are', async () => {
        const wrapper = await mountWithRows([aUser({ id: 'u1' }), aUser({ id: 'u2' })]);

        expect(wrapper.text()).toContain(i18n.global.t('generic.results-count', 2));
    });

    it('names the action when an access change fails after the page was left', async () => {
        signInForTest();
        useSessionStore().viewer = {
            id: 'operator1',
            email: 'operator@example.com',
            role: 'admin'
        };
        const write = Promise.withResolvers<never>();
        vi.spyOn(useUsersStore(), 'applyAccessChange').mockReturnValue(write.promise);
        const wrapper = await mountWithRows([aUser({ id: 'u1', actions: ALL_USER_ACTIONS })]);

        await wrapper.get('[data-test=row-access]').trigger('click');
        await flushPromises();
        emitOn(wrapper.findComponent(UserAccessDialog), 'confirm', { active: false });
        await flushPromises();
        wrapper.unmount();
        write.reject(new Error('refused'));
        await flushPromises();

        expect(useNotificationsStore().history.map(({ message }) => message)).toEqual([
            "The user's access could not be changed."
        ]);
    });
});

describe('UsersList — the rows of the last search under a new one that fails', () => {
    beforeEach(() => {
        queryClient.clear();
        setActivePinia(createPinia());
    });

    it('are not shown: the table says the load failed', async () => {
        const wrapper = await mountWithRows([aUser({ id: 'u1', email: 'ada@example.com' })]);
        vi.mocked(searchUsers).mockRejectedValue(new Error('network down'));

        await wrapper.get('th.v-data-table__th--sortable').trigger('click');
        await flushPromises();

        expect(wrapper.get('table').text()).not.toContain('ada@example.com');
        expect(wrapper.get('table').text()).toContain("Couldn't load this list. Try again.");
    });

    it('stay when only a refresh of the same search fails', async () => {
        const wrapper = await mountWithRows([aUser({ id: 'u1', email: 'ada@example.com' })]);
        vi.mocked(searchUsers).mockRejectedValue(new Error('network down'));

        await queryClient.invalidateQueries();
        await flushPromises();

        expect(wrapper.get('table').text()).toContain('ada@example.com');
    });
});

/** Presses Search and waits for what it asks. */
const submit = (wrapper: Awaited<ReturnType<typeof mountWithRows>>) =>
    wrapper
        .get('form')
        .trigger('submit')
        .then(() => flushPromises());

describe('UsersList — asking the server every time', () => {
    beforeEach(() => {
        queryClient.clear();
    });

    it('asks again for a Search that changed nothing', async () => {
        const wrapper = await mountWithRows();
        await wrapper.get('[data-test=filter-text] input').setValue('zebra');
        await submit(wrapper);
        const before = vi.mocked(searchUsers).mock.calls.length;

        await submit(wrapper);

        expect(searchUsers).toHaveBeenCalledTimes(before + 1);
    });

    it('asks again for a page already seen', async () => {
        const wrapper = await mountWithRows();
        vi.mocked(searchUsers).mockResolvedValue(
            asStub<Awaited<ReturnType<typeof searchUsers>>>(
                contractResponse(schemas.SearchUsersResponse, {
                    items: [aUser()],
                    meta: { page: 1, pageSize: 10, totalItems: 20, totalPages: 2 }
                })
            )
        );
        await submit(wrapper);
        const toPageTwo = () =>
            wrapper
                .findAll('[data-test=pagination] button')
                .find((button) => button.text() === '2')
                ?.trigger('click')
                .then(() => flushPromises());
        await toPageTwo();
        await submit(wrapper);
        const before = vi.mocked(searchUsers).mock.calls.length;

        await toPageTwo();

        expect(searchUsers).toHaveBeenCalledTimes(before + 1);
        expect(searchUsers).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    });

    it('asks again when the page is opened again', async () => {
        const first = await mountWithRows();
        first.unmount();
        const before = vi.mocked(searchUsers).mock.calls.length;

        await mountWithRows();

        expect(searchUsers).toHaveBeenCalledTimes(before + 1);
    });
});

/** The one row's own words: the filters above the table hold the same ones. */
const rowText = (wrapper: Awaited<ReturnType<typeof mountWithRows>>) =>
    wrapper.get('tbody tr').text();

describe('UsersList — the status of a deleted account', () => {
    it('shows a deleted account as Deleted, not Enabled', async () => {
        const wrapper = await mountWithRows([
            aUser({ active: true, deletedAt: '2026-10-01T00:00:00.000Z' })
        ]);

        expect(rowText(wrapper)).toContain('Deleted');
        expect(rowText(wrapper)).not.toContain('Enabled');
    });

    it('keeps Disabled beside Deleted on a deleted account that is disabled too', async () => {
        const wrapper = await mountWithRows([
            aUser({ active: false, deletedAt: '2026-10-01T00:00:00.000Z' })
        ]);

        expect(rowText(wrapper)).toContain('Disabled');
        expect(rowText(wrapper)).toContain('Deleted');
    });
});
