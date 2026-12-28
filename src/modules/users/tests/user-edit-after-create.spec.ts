/**
 * @module
 * The edit page of an account that was just created, against the real store and the real HTTP
 * chain, with a fake server that answers a few milliseconds late: a create's answer is kept as the
 * record, so only a read at the page's opening holds the version tag a save is checked with.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { h } from 'vue';
import { createRouter, createMemoryHistory, RouterView } from 'vue-router';
import { delay, http, HttpResponse } from 'msw';
import { server } from '../../../../tests/support/unit/msw-server.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { useSessionStore } from '@/infrastructure/session.ts';
import { queryClient } from '@/infrastructure/query-client.ts';
import { clearEtags } from '@/infrastructure/http/etag.ts';
import { onResponseReject } from '@/infrastructure/http/interceptors.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { signInForTest } from '../../../../tests/support/unit/fake-session.ts';
import { installInterceptors } from '../../../../tests/support/unit/install-interceptors.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { aUser, ALL_USER_ACTIONS } from '../../../../tests/support/unit/fixtures-users.ts';
import { useUsersStore } from '../store.ts';

wireModulesIntoCore();
await installInterceptors();

const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** How long the fake server takes to read. */
const READ_MS = 5;

/** The account the admin creates. */
const CREATED = aUser({ id: 'u1', active: true, role: 'customer', actions: ALL_USER_ACTIONS });

/** What the fake server holds. */
const remote = { user: CREATED, version: 1 };

/** The tag of the version the server holds. */
const tag = () => `"${remote.version.toString()}"`;

/** The record with its tag, the answer of a create, a read and a good write. */
const answer = () => HttpResponse.json(remote.user, { headers: { ETag: tag() } });

/** Stores a phone, as the owner's own save or the admin's does. */
const storePhone = (phone: string) => {
    remote.user = { ...remote.user, phone };
    remote.version += 1;
};

/** The fake server: the create, the read and a versioned save. */
const handlers = [
    http.post('*/users', answer),
    http.get('*/users/u1', () => delay(READ_MS).then(answer)),
    http.patch('*/users/u1', ({ request }) => {
        const sent = request.headers.get('if-match');
        if (sent !== null && sent !== tag())
            return HttpResponse.json(
                aProblem(412, [{ code: 'REFUSED', message: 'Precondition failed' }]),
                { status: 412 }
            );
        return request.json().then((body) => {
            storePhone((body as { phone: string }).phone);
            return answer();
        });
    })
];

/** Waits until nothing is in flight and the page has rendered what came back. */
const settle = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, READ_MS * 10));
    await flushPromises();
    if (queryClient.isFetching() + queryClient.isMutating() > 0) await settle();
};

beforeEach(async () => {
    setActivePinia(createPinia());
    queryClient.clear();
    clearEtags();
    document.body.replaceChildren();
    remote.user = CREATED;
    remote.version = 1;
    server.use(...handlers);
    // As the real credential does with a non-401: on to the app's own error shape.
    signInForTest({ onUnauthorized: onResponseReject });
    useSessionStore().setViewer({ id: 'u-1', email: 'a@x.test' });
    await loadLocale('en');
});

describe('UserEdit, opened after a create', () => {
    it('refuses a save over a phone the owner added after the account was created', async () => {
        await useUsersStore().createUser({ email: CREATED.email, username: CREATED.username });
        await router.push('/en/users/u1/edit');
        await router.isReady();
        const wrapper = mount(
            { render: () => h(RouterView) },
            {
                attachTo: document.body,
                global: {
                    plugins: [router, vuetify, i18n],
                    stubs: { LayoutDefault: { template: '<div><slot /></div>' } }
                }
            }
        );
        await vi.waitFor(() =>
            expect(
                wrapper.get<HTMLInputElement>('[data-test=user-edit-username] input').element.value
            ).toBe(CREATED.username)
        );
        await settle();
        storePhone('+15550111');

        await wrapper.get('[data-test=user-edit-phone] input').setValue('+15550100');
        await wrapper.get('form').trigger('submit');
        await settle();

        expect(remote.user.phone).toBe('+15550111');
        expect(wrapper.get('[data-test=user-edit-submit-error]').text()).toContain(
            'Someone else changed this'
        );
    });
});
