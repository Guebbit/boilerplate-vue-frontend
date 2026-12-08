/**
 * `PrivacyPage` — opens with the missing-text box, then the operator's identity: the controller
 * GDPR Art. 13(1)(a) names.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { Ref } from 'vue';
import PrivacyPage from '../views/PrivacyPage.vue';
import { publicConfig } from '@/infrastructure/config.ts';
import { i18n, loadLocale } from '@/i18n';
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

describe('PrivacyPage', () => {
    it('shows who the controller is once the config has loaded', () => {
        // `publicConfig` is a plain ref under the mock above; the single cast bridges the readonly type.
        (publicConfig as Ref<unknown>).value = configAnswer();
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
            expect(html.indexOf('data-test="legal-placeholder"')).toBeLessThan(
                html.indexOf('data-test="operator-identity"')
            );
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
