/**
 * @module
 * The about card says what the account is: a full account shows every line, a bare customer shows
 * its role (a customer, as the server sends none) and creation date and "Not verified".
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ProfileAbout from '../components/ProfileAbout.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import type { AccountView } from '@types';

wireModulesIntoCore();

/** The profile the mocked store holds. */
const held = vi.hoisted(() => ({ profile: undefined as undefined | { value: unknown } }));

vi.mock('../stores/profile.ts', async () => {
    const { ref: makeRef } = await import('vue');
    held.profile = makeRef<unknown>();
    return { useAccountProfileStore: () => ({ profile: held.profile }) };
});

/**
 * The store above is a plain object, so `storeToRefs` is an identity pass-through.
 */
vi.mock('pinia', async (importOriginal) => ({
    ...(await importOriginal<typeof import('pinia')>()),
    storeToRefs: (store: unknown) => store
}));

/** Puts a profile into the store and mounts the card over it. */
const mountWith = (profile?: Partial<AccountView>) => {
    if (held.profile) held.profile.value = profile ? asStub<AccountView>(profile) : undefined;
    return mount(ProfileAbout, { global: { plugins: [vuetify, i18n] } });
};

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('ProfileAbout', () => {
    it('shows every line of a full account', () => {
        const wrapper = mountWith({
            role: 'editor',
            createdAt: '2026-01-02T09:00:00.000Z',
            verifiedAt: '2026-01-03T09:00:00.000Z',
            termsAcceptedAt: '2026-01-02T09:00:00.000Z',
            termsVersion: '2026-01',
            analyticsConsent: true,
            analyticsConsentAt: '2026-01-02T09:00:00.000Z'
        });

        const text = wrapper.get('[data-test=profile-about]').text();

        expect(wrapper.get('[data-test=profile-about-role]').text()).toBe('editor');
        expect(wrapper.get('[data-test=profile-about-created]').text()).not.toBe('');
        expect(text).toContain('Terms accepted');
        expect(text).toContain('2026-01,');
        expect(text).toContain('Statistics consent');
        expect(text).toMatch(/Yes, /);
        expect(text).not.toContain('Not verified');
    });

    it('shows a bare customer as a customer, created, and not verified', () => {
        const wrapper = mountWith({ createdAt: '2026-01-02T09:00:00.000Z' });

        const text = wrapper.get('[data-test=profile-about]').text();

        expect(wrapper.get('[data-test=profile-about-role]').text()).toBe('Customer');
        expect(text).toContain('Not verified');
        expect(text).not.toContain('Terms accepted');
        expect(text).not.toContain('Statistics consent');
    });

    it('says No with its date for a refusal, since the date moves on a refusal too', () => {
        const wrapper = mountWith({
            createdAt: '2026-01-02T09:00:00.000Z',
            analyticsConsent: false,
            analyticsConsentAt: '2026-02-02T09:00:00.000Z'
        });

        expect(wrapper.get('[data-test=profile-about]').text()).toMatch(/No, /);
    });

    it('shows the answer alone when it carries no date', () => {
        const wrapper = mountWith({
            createdAt: '2026-01-02T09:00:00.000Z',
            analyticsConsent: true
        });

        expect(wrapper.get('[data-test=profile-about]').text()).not.toMatch(/Yes, /);
        expect(wrapper.get('[data-test=profile-about]').text()).toContain('Yes');
    });

    it('renders nothing while there is no profile', () => {
        expect(mountWith().find('[data-test=profile-about]').exists()).toBe(false);
    });
});
