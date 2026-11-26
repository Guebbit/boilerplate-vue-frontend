/**
 * `AccountStorageRows` — the cookies-and-storage rows `account` owns: what keeps a visitor signed in
 * and the OAuth hand-off keys. The two "remember me" rows print the lifetimes the deployment states.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import AccountStorageRows from '../components/AccountStorageRows.vue';
import { useCredentialStore } from '../stores/credential.ts';
import vuetify from '@/ui/vuetify';

vi.mock('vue-i18n', async (importOriginal) => {
    const actual = await importOriginal<typeof import('vue-i18n')>();
    return {
        ...actual,
        useI18n: () => ({
            t: (key: string, parameters?: Record<string, unknown>) =>
                parameters ? `${key} ${JSON.stringify(parameters)}` : key
        })
    };
});

/**
 * Mounts the rows; Vue builds elements one by one, so a bare `<tbody>` needs no table around it.
 */
const mountRows = () => {
    // The session config read is the credential store's own; these cases are about the rows.
    vi.spyOn(useCredentialStore(), 'loadSessionMode').mockResolvedValue(undefined);
    return mount(AccountStorageRows, { global: { plugins: [vuetify] } });
};

beforeEach(() => {
    setActivePinia(createPinia());
});

describe('AccountStorageRows', () => {
    it('prints the session tier the server states, and the staff cap when there is one', () => {
        useCredentialStore().lifetimes = {
            lifetimeSeconds: { short: 86_400, medium: 604_800, long: 1_209_600 },
            staffLifetimeSeconds: 7200
        };
        const wrapper = mountRows();

        expect(wrapper.find('[data-test="storage-row-session"]').text()).toContain(
            'lifetimeStaff {"days":14,"hours":2}'
        );
        expect(wrapper.find('[data-test="storage-row-rememberMe"]').text()).toContain(
            'rememberMe.lifetime {"days":14}'
        );
    });

    it('shows no number of its own before the session config has answered', () => {
        const wrapper = mountRows();

        expect(wrapper.find('[data-test="storage-row-rememberMe"]').text()).toContain('—');
    });

    it('lists the sign-in cookies and the OAuth hand-off keys, and nothing of the cart', () => {
        const wrapper = mountRows();

        expect(wrapper.find('[data-test="storage-row-isAuth"]').exists()).toBe(true);
        expect(wrapper.find('[data-test="storage-row-oauthState"]').exists()).toBe(true);
        expect(wrapper.find('[data-test="storage-row-guestCart"]').exists()).toBe(false);
    });
});
