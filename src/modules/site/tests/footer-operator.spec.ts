/**
 * `FooterOperator` — the footer's operator line (e-Commerce Directive Art. 5): nothing until
 * `GET /config` has answered, then the legal name, with the VAT number when the operator has one.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { Ref } from 'vue';
import FooterOperator from '../components/FooterOperator.vue';
import { loadConfig, publicConfig } from '@/infrastructure/config.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { configAnswer } from '../../../../tests/support/unit/config-answer.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

vi.mock('@/infrastructure/config.ts', async () => {
    const { ref } = await import('vue');
    return {
        publicConfig: ref(),
        loadConfig: vi.fn(() => Promise.resolve()),
        resetConfig: vi.fn()
    };
});

/**
 * Makes `GET /config` read as this answer. `publicConfig` is a plain ref under the mock above, and
 * the real one is a readonly view of the same shape; the single cast bridges that.
 */
const answerConfig = (answer: object | undefined): void => {
    (publicConfig as Ref<unknown>).value = answer;
};

/** The identity the footer line prints. */
const OPERATOR = {
    legalName: 'Example S.r.l.',
    street: 'Via Roma 1',
    city: 'Milano',
    zip: '20100',
    country: 'IT',
    email: 'shop@example.com'
};

/** Mounts the line once `GET /config` has answered with this operator. */
const mountWithOperator = (operator: Record<string, unknown>) => {
    answerConfig(configAnswer({ operator }));
    const wrapper = mount(FooterOperator, { global: { plugins: [vuetify, i18n] } });
    return flushPromises().then(() => wrapper);
};

beforeEach(() => {
    answerConfig(undefined);
    return loadLocale('en');
});

describe('FooterOperator', () => {
    it('is not drawn until the config has loaded', () => {
        const wrapper = mount(FooterOperator, { global: { plugins: [vuetify, i18n] } });

        expect(wrapper.find('[data-test="footer-operator"]').exists()).toBe(false);
    });

    it('draws nothing when the config has no operator', () => {
        // `configAnswer` fills a missing operator with its default, so the spread removes it.
        answerConfig({ ...configAnswer(), operator: undefined });
        const wrapper = mount(FooterOperator, { global: { plugins: [vuetify, i18n] } });

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test="footer-operator"]').exists()).toBe(false);
        });
    });

    it('draws the line when its own request for the config is what answers', () => {
        vi.mocked(loadConfig).mockImplementationOnce(() => {
            answerConfig(configAnswer({ operator: OPERATOR }));
            return Promise.resolve(undefined);
        });
        const wrapper = mount(FooterOperator, { global: { plugins: [vuetify, i18n] } });

        return flushPromises().then(() => {
            expect(wrapper.find('[data-test="footer-operator"]').exists()).toBe(true);
        });
    });

    it('prints the legal name and the VAT number', () =>
        mountWithOperator({ ...OPERATOR, vatNumber: 'IT12345678901' }).then((wrapper) => {
            expect(wrapper.get('[data-test="footer-operator"]').text()).toBe(
                '© Example S.r.l. · VAT IT12345678901'
            );
        }));

    it('prints the name alone for an operator with no VAT number', () =>
        mountWithOperator(OPERATOR).then((wrapper) => {
            expect(wrapper.get('[data-test="footer-operator"]').text()).toBe('© Example S.r.l.');
        }));
});
