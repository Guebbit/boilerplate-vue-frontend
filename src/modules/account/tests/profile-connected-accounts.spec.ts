/**
 * @module
 * The connected-accounts panel: one row per linked provider with its label and date, an empty
 * state, and a removal that asks first and only then calls the store.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import ProfileConnectedAccounts from '../components/ProfileConnectedAccounts.vue';
import { useDialogStore } from '@/ui/dialog.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

/** The mocked store's removal action. */
const unlinkProvider = vi.fn();

/** The mocked store's read of the list. */
const fetchLinks = vi.fn<() => Promise<unknown>>();

/** The mocked store's connect action: answers the consent URL. */
const startLink = vi.fn();

/** The providers the deployment offers, as the mocked providers store lists them. */
let offered: string[] = [];

/** What the mocked store currently lists. */
let links: { provider: string; connectedAt: string }[] = [];

vi.mock('../stores/oauth-links.ts', () => ({
    useAccountOAuthLinksStore: () => ({
        links,
        fetchLinks,
        unlinkProvider
    }),
    startProviderLink: (provider: string, options: unknown) =>
        startLink(provider, options) as Promise<string>
}));

vi.mock('../stores/oauth-providers.ts', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../stores/oauth-providers.ts')>()),
    useAccountOAuthProvidersStore: () => ({ providers: offered, fetchProviders: vi.fn() })
}));

// The store above is a plain object, not a real Pinia store — an identity `storeToRefs` is enough.
vi.mock('pinia', async (importOriginal) => ({
    ...(await importOriginal<typeof import('pinia')>()),
    storeToRefs: (store: unknown) => store
}));

/** Mounts the panel with the plugins it needs, before its read has answered. */
const mountPending = () =>
    mount(ProfileConnectedAccounts, { global: { plugins: [createPinia(), vuetify, i18n] } });

/** Mounts the panel and lets its read of the list answer. */
const mountPanel = async () => {
    const wrapper = mountPending();
    await flushPromises();
    return wrapper;
};

beforeEach(() => {
    vi.clearAllMocks();
    links = [{ provider: 'github', connectedAt: '2026-01-01T00:00:00.000Z' }];
    offered = [];
    fetchLinks.mockResolvedValue(undefined);
    return loadLocale('en');
});

describe('ProfileConnectedAccounts', () => {
    it('labels each provider the way the login buttons do', async () => {
        const wrapper = await mountPanel();

        expect(wrapper.find('[data-test="connected-item"]').text()).toContain('GitHub');
    });

    // An account made through a provider has no password, so the panel says nothing about one.
    it('says so when nothing is connected, and claims no password', async () => {
        links = [];
        const wrapper = await mountPanel();

        expect(wrapper.get('[data-test="connected-empty"]').text()).toBe(
            'No sign-in provider is connected.'
        );
    });

    it('does nothing when the confirmation is declined', async () => {
        unlinkProvider.mockResolvedValue([]);
        const wrapper = await mountPanel();
        vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(false);

        await wrapper.get('[data-test="connected-remove"]').trigger('click');
        await flushPromises();

        expect(unlinkProvider).not.toHaveBeenCalled();
    });

    it('removes the provider once the confirmation is accepted', async () => {
        unlinkProvider.mockResolvedValue([]);
        const wrapper = await mountPanel();
        vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);

        await wrapper.get('[data-test="connected-remove"]').trigger('click');

        await vi.waitFor(() => expect(unlinkProvider).toHaveBeenCalledWith('github'));
    });

    it('removes the provider once when the button is pressed twice before the first answer', async () => {
        unlinkProvider.mockResolvedValue([]);
        const wrapper = await mountPanel();
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);
        const button = wrapper.get('[data-test="connected-remove"]');

        await Promise.all([button.trigger('click'), button.trigger('click')]);
        await flushPromises();

        expect(confirm).toHaveBeenCalledTimes(1);
        expect(unlinkProvider).toHaveBeenCalledTimes(1);
    });
});

describe('ProfileConnectedAccounts — connecting a provider', () => {
    it('offers only the providers this deployment has that are not connected yet', async () => {
        offered = ['google', 'github'];
        const wrapper = await mountPanel();

        expect(wrapper.find('[data-test=connected-connect-github]').exists()).toBe(false);
        expect(wrapper.get('[data-test=connected-connect-google]').text()).toBe('Connect Google');
    });

    it('asks the server for the consent URL, with the page to come back to, and leaves for it', async () => {
        offered = ['google'];
        startLink.mockResolvedValue('https://accounts.example/consent?state=x');
        const assign = vi.fn();
        vi.stubGlobal('location', { pathname: '/en/profile', assign });
        const wrapper = await mountPanel();

        await wrapper.get('[data-test=connected-connect-google]').trigger('click');
        await flushPromises();

        expect(startLink).toHaveBeenCalledWith('google', {
            continueTo: '/en/profile',
            locale: 'en'
        });
        expect(assign).toHaveBeenCalledWith('https://accounts.example/consent?state=x');
        vi.unstubAllGlobals();
    });

    it('shows the refusal in place and stays on the page when the server says no', async () => {
        offered = ['google'];
        startLink.mockRejectedValue(
            Object.assign(new Error('refused'), {
                status: 404,
                errors: [{ message: 'No such provider.' }]
            })
        );
        const assign = vi.fn();
        vi.stubGlobal('location', { pathname: '/en/profile', assign });
        const wrapper = await mountPanel();

        await wrapper.get('[data-test=connected-connect-google]').trigger('click');
        await flushPromises();

        expect(assign).not.toHaveBeenCalled();
        expect(wrapper.get('[data-test=connected-action-error]').text()).toContain(
            'No such provider.'
        );
        vi.unstubAllGlobals();
    });
});

/** Until the list is read, the panel claims nothing about what is connected. */
describe('ProfileConnectedAccounts — before and without the list', () => {
    beforeEach(() => {
        links = [];
        offered = ['google'];
    });

    it('shows neither the empty text nor a button while the read is pending', () => {
        fetchLinks.mockReturnValue(new Promise(() => undefined));
        const wrapper = mountPending();

        expect(wrapper.find('[data-test=connected-empty]').exists()).toBe(false);
        expect(wrapper.find('[data-test=connected-connect-google]').exists()).toBe(false);
    });

    it('says the read failed and reads again on "Try again"', async () => {
        fetchLinks.mockRejectedValueOnce(new Error('network down'));
        const wrapper = await mountPanel();

        expect(wrapper.find('[data-test=connected-empty]').exists()).toBe(false);
        expect(wrapper.find('[data-test=connected-connect-google]').exists()).toBe(false);
        // Said by the alert, asked by the button: the words do not repeat "Try again".
        expect(wrapper.get('[data-test=connected-load-failed]').text()).toContain(
            i18n.global.t('generic.record-load-failed')
        );

        await wrapper.get('[data-test=connected-load-retry]').trigger('click');
        await flushPromises();

        expect(fetchLinks).toHaveBeenCalledTimes(2);
        expect(wrapper.find('[data-test=connected-load-failed]').exists()).toBe(false);
        expect(wrapper.find('[data-test=connected-empty]').exists()).toBe(true);
    });

    it('keeps the keyboard focus on "Try again" while it reads and after it fails again', async () => {
        const read = Promise.withResolvers<undefined>();
        fetchLinks
            .mockRejectedValueOnce(new Error('network down'))
            .mockReturnValueOnce(read.promise);
        const wrapper = mount(ProfileConnectedAccounts, {
            attachTo: document.body,
            global: { plugins: [createPinia(), vuetify, i18n] }
        });
        await flushPromises();
        const retry = wrapper.get<HTMLButtonElement>('[data-test=connected-load-retry]');
        retry.element.focus();

        await retry.trigger('click');
        expect(document.activeElement).toBe(retry.element);

        read.reject(new Error('still down'));
        await flushPromises();
        expect(document.activeElement).toBe(retry.element);
        wrapper.unmount();
    });

    it('hands the focus to the heading once "Try again" has read the list', async () => {
        fetchLinks.mockRejectedValueOnce(new Error('network down'));
        const wrapper = mount(ProfileConnectedAccounts, {
            attachTo: document.body,
            global: { plugins: [createPinia(), vuetify, i18n] }
        });
        await flushPromises();
        const retry = wrapper.get<HTMLButtonElement>('[data-test=connected-load-retry]');
        retry.element.focus();

        await retry.trigger('click');
        await flushPromises();

        expect(document.activeElement).toBe(wrapper.get('h2').element);
        wrapper.unmount();
    });

    it('leaves the focus where it went if it left "Try again" while the list was read', async () => {
        const read = Promise.withResolvers<undefined>();
        fetchLinks
            .mockRejectedValueOnce(new Error('network down'))
            .mockReturnValueOnce(read.promise);
        const field = document.createElement('input');
        document.body.append(field);
        const wrapper = mount(ProfileConnectedAccounts, {
            attachTo: document.body,
            global: { plugins: [createPinia(), vuetify, i18n] }
        });
        await flushPromises();
        const retry = wrapper.get<HTMLButtonElement>('[data-test=connected-load-retry]');
        retry.element.focus();

        await retry.trigger('click');
        field.focus();
        read.resolve(undefined);
        await flushPromises();

        expect(document.activeElement).toBe(field);
        wrapper.unmount();
        field.remove();
    });
});
