/**
 * `PrivacyPage` — opens with the missing-text box and its checklist of what each part still needs
 * written, then the operator's identity: the controller GDPR Art. 13(1)(a) names.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { Ref } from 'vue';
import PrivacyPage from '../views/PrivacyPage.vue';
import { publicConfig } from '@/infrastructure/config.ts';
import { i18n, loadLocale } from '@/i18n';
import { SLOTS_KEY, type Slots } from '@/kernel/slots.ts';
import vuetify from '@/ui/vuetify';
import { configAnswer } from '../../../../tests/support/unit/config-answer.ts';

vi.mock('@/infrastructure/config.ts', async () => {
    const { ref } = await import('vue');
    return {
        publicConfig: ref(),
        loadConfig: vi.fn(() => Promise.resolve()),
        resetConfig: vi.fn()
    };
});

beforeEach(() => {
    (publicConfig as Ref<unknown>).value = undefined;
    return loadLocale('en');
});

afterEach(() => {
    i18n.global.locale.value = 'en';
});

describe('PrivacyPage', () => {
    it('shows who the controller is once the config has loaded', () => {
        // `publicConfig` is a plain ref under the mock above; the single cast bridges the readonly type.
        (publicConfig as Ref<unknown>).value = configAnswer({
            operator: { ...configAnswer().operator, legalName: 'Example S.r.l.' }
        });
        const wrapper = mount(PrivacyPage, {
            global: {
                plugins: [vuetify, i18n],
                stubs: { StaticPageLinks: true, BrowserStorageTable: true }
            }
        });

        return flushPromises().then(() => {
            expect(wrapper.get('[data-test="operator-identity"]').text()).toContain(
                'Example S.r.l.'
            );
        });
    });

    it('puts the missing-text box before the operator block, and says no scope line of its own', () => {
        (publicConfig as Ref<unknown>).value = configAnswer();
        const wrapper = mount(PrivacyPage, {
            global: {
                plugins: [vuetify, i18n],
                stubs: { StaticPageLinks: true, BrowserStorageTable: true }
            }
        });

        return flushPromises().then(() => {
            const html = wrapper.html();
            const placeholderAt = html.indexOf('data-test="legal-placeholder"');
            const operatorAt = html.indexOf('data-test="operator-identity"');
            // `indexOf` is -1 for a missing box, which would also sort "before".
            expect(placeholderAt).toBeGreaterThanOrEqual(0);
            expect(operatorAt).toBeGreaterThanOrEqual(0);
            expect(placeholderAt).toBeLessThan(operatorAt);
            expect(wrapper.find('[data-test="privacy-scope"]').exists()).toBe(false);
        });
    });

    it('keeps the missing-text box and shows no operator block when none is set', () => {
        // `configAnswer` fills a missing operator with its default, so the spread removes it.
        (publicConfig as Ref<unknown>).value = { ...configAnswer(), operator: undefined };
        const wrapper = mount(PrivacyPage, {
            global: {
                plugins: [vuetify, i18n],
                stubs: { StaticPageLinks: true, BrowserStorageTable: true }
            }
        });

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test="legal-placeholder"]').exists()).toBe(true);
            expect(wrapper.find('[data-test="operator-identity"]').exists()).toBe(false);
        });
    });
});

/**
 * Mounts the page with what modules contribute to the `privacy-sections` slot.
 *
 * @param slots - What modules contribute to the shell's slots.
 */
const mountPage = (slots: Slots = {}) => {
    (publicConfig as Ref<unknown>).value = configAnswer();
    return mount(PrivacyPage, {
        global: {
            plugins: [vuetify, i18n],
            provide: { [SLOTS_KEY as symbol]: slots },
            stubs: { StaticPageLinks: true, BrowserStorageTable: true }
        }
    });
};

describe('PrivacyPage checklist', () => {
    it('lists the items true on every tier inside the red box, with no module present', () => {
        const wrapper = mountPage();

        const items = wrapper
            .get('[data-test="legal-missing"]')
            .findAll('[data-test="legal-checklist-item"]');
        expect(items.map((item) => item.text())).toEqual([
            expect.stringContaining('right to complain to the data-protection authority'),
            expect.stringContaining('usage statistics the consent banner asks about'),
            expect.stringContaining('crash reports sent from the browser'),
            expect.stringContaining('how to ask for them, also without an account'),
            expect.stringContaining(
                'what the server records about a visit (the address, the requests)'
            )
        ]);
        for (const item of items) {
            expect(item.text()).toContain('[Legal text needed] Describe');
            expect(item.text()).toContain('Lorem ipsum');
        }
    });

    it('adds what a module contributes, after its own, and nothing when none does', () => {
        const wrapper = mountPage({
            'privacy-sections': [
                { template: '<li data-test="from-a">a</li>' },
                { template: '<li data-test="from-b">b</li>' }
            ]
        });

        const items = wrapper.get('[data-test="privacy-checklist"]').findAll('li');
        const own = mountPage().findAll('[data-test="privacy-checklist"] li');
        expect(own.length).toBeGreaterThan(0);
        expect(items.map((item) => item.text()).slice(0, own.length)).toEqual(
            own.map((item) => item.text())
        );
        expect(items.slice(own.length).map((item) => item.attributes('data-test'))).toEqual([
            'from-a',
            'from-b'
        ]);
    });

    it('is written in Italian for an Italian visitor', () => {
        return loadLocale('it').then(() => {
            i18n.global.locale.value = 'it';
            const wrapper = mountPage();

            const list = wrapper.get('[data-test="privacy-checklist"]').text();
            expect(list).toContain('Testo legale necessario');
            expect(list).toContain('come richiederli, anche senza un account');
            expect(list).toContain('che cosa il server registra di una visita');
        });
    });
});
