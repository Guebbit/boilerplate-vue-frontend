/**
 * `AppVerificationBanner` — it keys on `viewer.verified`, not on a shop permission. A
 * platform-only operator holding no `Cart` subject at all must still see it while unverified, and
 * a verified customer must not see it just because they also hold `checkout:Cart`.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { ref } from 'vue';
import { createPinia } from 'pinia';
import AppVerificationBanner from '../components/AppVerificationBanner.vue';
import vuetify from '@/ui/vuetify';
import { formatDeadline } from '@/infrastructure/utils/formatters.ts';
import { setVisibility } from '../../../../tests/support/unit/badge-host.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';

/** Stub for the resend call. */
const resendEmailVerification = vi.fn<() => unknown>();

/** Stub for the profile store's read, the banner's second look. */
const fetchProfile = vi.fn<(...arguments_: unknown[]) => Promise<unknown>>();

vi.mock('../stores/profile.ts', () => ({
    useAccountProfileStore: () => ({ fetchProfile })
}));

/** The mocked session store: a viewer, or none. */
const session = {
    viewer: ref<{ email: string; verified: boolean; unverifiedLockAt?: string } | undefined>(
        undefined
    )
};

vi.mock('@/infrastructure/session.ts', () => ({
    useSessionStore: () => session
}));

vi.mock('../email-verification.ts', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../email-verification.ts')>()),
    resendEmailVerification: () => resendEmailVerification(),
    emailVerifyResendRetryAfter: () => undefined
}));

vi.mock('vue-i18n', async (importOriginal) => {
    const actual = await importOriginal<typeof import('vue-i18n')>();
    return {
        ...actual,
        useI18n: () => ({
            t: (key: string, options?: Record<string, string | number>) =>
                options ? `${key}:${Object.values(options).join('|')}` : key
        })
    };
});

/** Mounts the banner with a real Pinia and Vuetify. */
const mountBanner = () =>
    mount(AppVerificationBanner, { global: { plugins: [createPinia(), vuetify] } });

describe('AppVerificationBanner', () => {
    beforeEach(() => {
        session.viewer.value = undefined;
        resendEmailVerification.mockReset();
        fetchProfile.mockReset().mockResolvedValue(undefined);
    });

    it('shows no banner to a guest', () => {
        expect(mountBanner().find('[data-test="verify-banner"]').exists()).toBe(false);
    });

    it('shows the banner to an unverified visitor, whatever their shop permissions', () => {
        session.viewer.value = { email: 'ada@example.com', verified: false };

        expect(mountBanner().find('[data-test="verify-banner"]').exists()).toBe(true);
    });

    /**
     * The bug this reverses: the old `!can('checkout', 'Cart')` check hid the banner from any
     * platform-only operator, since a build with no shop module declares no `Cart` subject at all.
     */
    it('shows the banner to an unverified operator on a platform-only build', () => {
        session.viewer.value = { email: 'ops@example.com', verified: false };

        expect(mountBanner().find('[data-test="verify-banner"]').exists()).toBe(true);
    });

    it('sends one mail however often the button is pressed before the answer', async () => {
        session.viewer.value = { email: 'ada@example.com', verified: false };
        resendEmailVerification.mockReturnValue(new Promise(() => undefined));
        const button = mountBanner().get('[data-test="verify-resend"]');

        await Promise.all([button.trigger('click'), button.trigger('click')]);

        expect(resendEmailVerification).toHaveBeenCalledTimes(1);
    });

    it('reads the account again when Resend says it is already verified', async () => {
        session.viewer.value = { email: 'ada@example.com', verified: false };
        resendEmailVerification.mockRejectedValue(
            aProblem(409, [{ code: 'EMAIL_ALREADY_VERIFIED', message: 'Already verified.' }])
        );

        await mountBanner().get('[data-test="verify-resend"]').trigger('click');
        await flushPromises();

        expect(fetchProfile).toHaveBeenCalledExactlyOnceWith(true);
    });

    it('reads nothing when Resend is refused for another reason', async () => {
        session.viewer.value = { email: 'ada@example.com', verified: false };
        resendEmailVerification.mockRejectedValue(
            aProblem(429, [{ code: 'RATE_LIMITED', message: 'Wait a moment.' }])
        );

        await mountBanner().get('[data-test="verify-resend"]').trigger('click');
        await flushPromises();

        expect(fetchProfile).not.toHaveBeenCalled();
    });

    it('reads the account on the way back to the tab, without counting as activity', () => {
        session.viewer.value = { email: 'ada@example.com', verified: false };
        mountBanner();

        setVisibility('visible');

        expect(fetchProfile).toHaveBeenCalledExactlyOnceWith(
            true,
            undefined,
            expect.objectContaining({ headers: { 'Session-Passive': 'true' } })
        );
    });

    it.each([
        ['the tab goes away', 'hidden', { email: 'ada@example.com', verified: false }],
        ['the visitor is verified', 'visible', { email: 'ada@example.com', verified: true }],
        ['there is no viewer', 'visible', undefined]
    ] as const)('reads nothing when %s', (_name, state, viewer) => {
        session.viewer.value = viewer;
        mountBanner();

        setVisibility(state);

        expect(fetchProfile).not.toHaveBeenCalled();
    });

    it('stops listening once it is gone', () => {
        session.viewer.value = { email: 'ada@example.com', verified: false };
        mountBanner().unmount();

        setVisibility('visible');

        expect(fetchProfile).not.toHaveBeenCalled();
    });

    it('names the address and the lock date when the account has one', () => {
        const unverifiedLockAt = '2030-01-08T00:00:00.000Z';
        session.viewer.value = { email: 'ada@example.com', verified: false, unverifiedLockAt };

        expect(mountBanner().text()).toContain(
            `verification-banner.message-dated:ada@example.com|${formatDeadline(unverifiedLockAt)}`
        );
    });

    it('says the plain sentence when no lock is planned', () => {
        session.viewer.value = { email: 'ada@example.com', verified: false };

        const text = mountBanner().text();

        expect(text).toContain('verification-banner.message');
        expect(text).not.toContain('message-dated');
    });

    // Vuetify clips the alert's text, so an address with no place to break must be allowed to.
    it('lets a long address break anywhere', () => {
        session.viewer.value = { email: 'ada@example.com', verified: false };

        expect(mountBanner().get('[data-test="verify-banner"]').classes()).toContain(
            'wrap-anywhere'
        );
    });

    it('hides the banner once the visitor is verified', () => {
        session.viewer.value = { email: 'ada@example.com', verified: true };

        expect(mountBanner().find('[data-test="verify-banner"]').exists()).toBe(false);
    });
});
