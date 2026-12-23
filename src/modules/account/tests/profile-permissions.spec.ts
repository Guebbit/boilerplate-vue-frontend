/**
 * @module
 * The permissions card lists the rules the server published, one row per subject: a subject its
 * owning module worded shows in words, one nobody worded shows as the contract spells it. The
 * installation group appears only for someone who holds platform rules, and a staff role still
 * waiting for an authenticator app says so.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import ProfilePermissions from '../components/ProfilePermissions.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { useSessionStore } from '@/infrastructure/session.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

/** Mounts the card over whatever the session holds now. */
const mountCard = () => mount(ProfilePermissions, { global: { plugins: [vuetify, i18n] } });

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('ProfilePermissions', () => {
    it('shows a row per subject, worded by its owner, with the actions after it', () => {
        useSessionStore().setAbilities({
            tenant: [
                ['read', 'Note'],
                ['update', 'Note'],
                ['read', 'User', { userId: 'u1' }]
            ]
        });

        const wrapper = mountCard();
        const rows = wrapper.findAll('[data-test=permission-row]');

        expect(rows.map((row) => row.attributes('data-subject'))).toEqual(['Note', 'User']);
        expect(rows.map((row) => [row.get('dt').text(), row.get('dd').text()])).toEqual([
            ['Notes', 'read, edit'],
            ['Accounts', 'read (your own only)']
        ]);
    });

    it('words the account group and the personal tokens, with the write verb', () => {
        useSessionStore().setAbilities({
            tenant: [
                ['read', 'Account', { userId: 'u1' }],
                ['write', 'Account', { userId: 'u1' }],
                ['read', 'PersonalToken', { userId: 'u1' }]
            ]
        });

        const rows = mountCard().findAll('[data-test=permission-row]');

        expect(rows.map((row) => [row.get('dt').text(), row.get('dd').text()])).toEqual([
            ['Your account', 'read (your own only), change (your own only)'],
            ['Personal tokens', 'read (your own only)']
        ]);
    });

    it('shows a subject nobody worded as the contract spells it', () => {
        useSessionStore().setAbilities({ tenant: [['read', 'Unworded']] });

        const row = mountCard().get('[data-test=permission-row]');

        expect([row.get('dt').text(), row.get('dd').text()]).toEqual(['Unworded', 'read']);
    });

    it('hides the installation group when there are no platform rules', () => {
        useSessionStore().setAbilities({ tenant: [['read', 'Note']] });

        const wrapper = mountCard();

        expect(wrapper.find('[data-test=permissions-tenant]').exists()).toBe(true);
        expect(wrapper.find('[data-test=permissions-platform]').exists()).toBe(false);
    });

    it('shows the installation group for someone who holds platform rules', () => {
        useSessionStore().setAbilities({
            tenant: [['read', 'Note']],
            platform: [['read', 'ObservabilitySnapshot']]
        });

        expect(mountCard().find('[data-test=permissions-platform]').exists()).toBe(true);
    });

    it('says the staff permissions wait for an authenticator app', () => {
        useSessionStore().setAbilities({ tenant: [['read', 'Note']], secondFactorRequired: true });

        expect(mountCard().get('[data-test=permissions-second-factor]').text()).toContain(
            'authenticator app'
        );
    });

    it('renders nothing for an account with no rules', () => {
        expect(mountCard().find('[data-test=profile-permissions]').exists()).toBe(false);
    });
});
