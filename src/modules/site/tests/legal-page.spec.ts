/**
 * `LegalPage` — the Legal notice: the operator's identity once the backend has one, the red
 * missing-text box while it has not, and neither before the config is known.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { Ref } from 'vue';
import LegalPage from '../views/LegalPage.vue';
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

/**
 * Mounts the page under this config answer (`undefined`: not loaded yet). `publicConfig` is a
 * plain ref under the mock above; the single cast bridges the readonly type.
 */
const mountPage = (answer: unknown) => {
    (publicConfig as Ref<unknown>).value = answer;
    const wrapper = mount(LegalPage, {
        global: { plugins: [vuetify, i18n], stubs: { StaticPageLinks: true } }
    });
    return flushPromises().then(() => wrapper);
};

beforeEach(() => loadLocale('en'));

describe('LegalPage', () => {
    it('shows the red missing-text box and no operator block when the backend has no operator', async () => {
        // `configAnswer` fills a missing operator with its default, so the spread removes it.
        const wrapper = await mountPage({ ...configAnswer(), operator: undefined });

        expect(wrapper.find('[data-test="legal-placeholder"]').exists()).toBe(true);
        expect(wrapper.find('[data-test="operator-identity"]').exists()).toBe(false);
    });

    it('shows the operator block and no box when the operator is set', async () => {
        const wrapper = await mountPage(
            configAnswer({ operator: { ...configAnswer().operator, legalName: 'Example S.r.l.' } })
        );

        expect(wrapper.get('[data-test="operator-identity"]').text()).toContain('Example S.r.l.');
        expect(wrapper.find('[data-test="legal-placeholder"]').exists()).toBe(false);
    });

    it('shows neither while the config is unknown', async () => {
        const wrapper = await mountPage(undefined);

        expect(wrapper.find('[data-test="legal-placeholder"]').exists()).toBe(false);
        expect(wrapper.find('[data-test="operator-identity"]').exists()).toBe(false);
    });
});
