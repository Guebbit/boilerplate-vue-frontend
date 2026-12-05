/**
 * a live password change revokes every OTHER session server-side
 * (`postPasswordChange`, backend), so the device-sessions panel must refetch once the change
 * succeeds — otherwise it goes on showing sessions that no longer exist until its own next visit.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import ProfilePasswordChange from '../components/ProfilePasswordChange.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';

/** Stub for the store's `changePassword` action; resolves on success. */
const changePassword = vi.fn(() => Promise.resolve());

/** Stub for the sessions refetch the form triggers after a password change. */
const fetchSessions = vi.fn();

vi.mock('../stores/profile.ts', () => ({
    useAccountProfileStore: () => ({ changePassword })
}));

vi.mock('../stores/sessions.ts', () => ({
    useAccountSessionsStore: () => ({ fetchSessions })
}));

/** A password that satisfies the form's rules. */
const NEW_PASSWORD = 'Passw0rd!';

/**
 * Mounts the password-change form with a real Pinia and the app's i18n and Vuetify.
 *
 * Attached to the document, so focus is real: the viewer-change cases read `document.activeElement`.
 */
const mountForm = () =>
    mount(ProfilePasswordChange, {
        attachTo: document.body,
        global: { plugins: [createPinia(), vuetify, i18n] }
    });

beforeEach(() => {
    changePassword.mockReset().mockResolvedValue();
    fetchSessions.mockReset();
});

// The wrappers are unmounted by the shared setup (`enableAutoUnmount`); this clears what a case added by hand.
afterEach(() => {
    document.body.replaceChildren();
});

/**
 * Toggles the form open, fills every field, and submits — the shape a real visitor would drive
 * it in.
 */
const submitValidChange = async () => {
    const wrapper = mountForm();
    await wrapper.find('[data-test="toggle-change-password"]').trigger('click');
    await wrapper.find('[data-test="current-password"] input').setValue('current-password-1');
    await wrapper.find('[data-test="new-password"] input').setValue(NEW_PASSWORD);
    await wrapper.find('[data-test="new-password-confirm"] input').setValue(NEW_PASSWORD);
    await wrapper.find('form').trigger('submit.prevent');
    await flushAll();
    return wrapper;
};

/** A few microtask/timer ticks — the debounced breach check and the submit chain both need one. */
const flushAll = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('a successful password change', () => {
    it('refetches the device-sessions list', async () => {
        await loadLocale('en');
        await submitValidChange();

        expect(changePassword).toHaveBeenCalledWith(
            'current-password-1',
            NEW_PASSWORD,
            NEW_PASSWORD
        );
        expect(fetchSessions).toHaveBeenCalledOnce();
    });
});

/**
 * The form is on the Profile page, which stays mounted when the `login` broadcast of another tab
 * swaps the person. Nothing the first person typed or was told may be there for the second.
 */
describe('the person changes while the form is in use', () => {
    /** The two people. */
    const A = { id: 'A', email: 'a@x.test' };
    const B = { id: 'B', email: 'b@x.test' };

    /**
     * Opens the form as A and types into the current-password field.
     *
     * @returns the wrapper, with A signed in
     */
    const openAsA = async () => {
        await loadLocale('en');
        const wrapper = mountForm();
        useSessionStore().setViewer(A);
        await wrapper.find('[data-test="toggle-change-password"]').trigger('click');
        await wrapper.find('[data-test="current-password"] input').setValue('a-secret');
        return wrapper;
    };

    /** Another person takes over, and the watcher has run. */
    const switchToB = async () => {
        useSessionStore().setViewer(B);
        await flushAll();
    };

    it('empties and closes the form', async () => {
        const wrapper = await openAsA();

        await switchToB();

        const input = wrapper.find<HTMLInputElement>('[data-test="current-password"] input');
        expect(input.element.value).toBe('');
        expect(
            wrapper.find('[data-test="toggle-change-password"]').attributes('aria-expanded')
        ).toBe('false');
    });

    it('moves focus to the toggle when it was inside the form', async () => {
        const wrapper = await openAsA();
        wrapper.get<HTMLInputElement>('[data-test="current-password"] input').element.focus();

        await switchToB();

        expect(document.activeElement).toBe(
            wrapper.get('[data-test="toggle-change-password"]').element
        );
    });

    it('leaves focus alone when it was elsewhere', async () => {
        await openAsA();
        const elsewhere = document.createElement('button');
        document.body.append(elsewhere);
        elsewhere.focus();

        await switchToB();

        expect(document.activeElement).toBe(elsewhere);
    });

    it("shows none of A's field errors when B opens the form", async () => {
        const wrapper = await openAsA();
        await wrapper.find('[data-test="new-password"] input').setValue(NEW_PASSWORD);
        await wrapper.find('[data-test="new-password-confirm"] input').setValue('different-1!');
        await wrapper.find('form').trigger('submit.prevent');
        await flushAll();
        // The mismatch is on show when the person changes.
        expect(wrapper.text()).toContain('users-form.password-dont-match');

        await switchToB();
        await wrapper.find('[data-test="toggle-change-password"]').trigger('click');

        expect(wrapper.text()).not.toContain('users-form.password-dont-match');
    });

    it("shows none of A's server error when B opens the form", async () => {
        changePassword.mockRejectedValueOnce(new Error('server said no to A'));
        const wrapper = await openAsA();
        await wrapper.find('[data-test="new-password"] input').setValue(NEW_PASSWORD);
        await wrapper.find('[data-test="new-password-confirm"] input').setValue(NEW_PASSWORD);
        await wrapper.find('form').trigger('submit.prevent');
        await flushAll();
        expect(wrapper.find('[data-test="password-change-error"]').text()).toContain(
            'server said no to A'
        );

        await switchToB();
        await wrapper.find('[data-test="toggle-change-password"]').trigger('click');

        expect(wrapper.find('[data-test="password-change-error"]').exists()).toBe(false);
    });

    it("says nothing to B when A's change is refused after the switch", async () => {
        const answer = Promise.withResolvers<undefined>();
        changePassword.mockReturnValueOnce(answer.promise);
        const wrapper = await openAsA();
        await wrapper.find('[data-test="new-password"] input').setValue(NEW_PASSWORD);
        await wrapper.find('[data-test="new-password-confirm"] input').setValue(NEW_PASSWORD);
        await wrapper.find('form').trigger('submit.prevent');
        await switchToB();

        answer.reject(new Error('REAUTH_VIEWER_CHANGED'));
        await flushAll();
        await wrapper.find('[data-test="toggle-change-password"]').trigger('click');

        expect(wrapper.find('[data-test="password-change-error"]').exists()).toBe(false);
        expect(wrapper.text()).not.toContain('REAUTH_VIEWER_CHANGED');
    });

    it("gives B no success toast and no sessions refetch when A's change lands after the switch", async () => {
        const answer = Promise.withResolvers<undefined>();
        changePassword.mockReturnValueOnce(answer.promise);
        const wrapper = await openAsA();
        await wrapper.find('[data-test="new-password"] input').setValue(NEW_PASSWORD);
        await wrapper.find('[data-test="new-password-confirm"] input').setValue(NEW_PASSWORD);
        await wrapper.find('form').trigger('submit.prevent');
        await switchToB();

        answer.resolve(undefined);
        await flushAll();

        expect(useNotificationsStore().history).toHaveLength(0);
        expect(fetchSessions).not.toHaveBeenCalled();
    });
});
