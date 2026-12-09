/**
 * `TermsPage` — opens with the missing-text box, names the version of the Terms in force, as
 * `GET /config` states it, once the config has loaded, shows the operator block only when a
 * module contributes one, and lists in the box what each module adds to `terms-sections`.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { Ref } from 'vue';
import TermsPage from '../views/TermsPage.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { publicConfig } from '@/infrastructure/config.ts';
import { SLOTS_KEY } from '@/kernel/slots.ts';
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
 * Makes `GET /config` read as this answer. `publicConfig` is a plain ref under the mock above, and
 * the real one is a readonly view of the same shape; the single cast bridges that.
 */
const answerConfig = (answer: ReturnType<typeof configAnswer> | undefined): void => {
    (publicConfig as Ref<unknown>).value = answer;
};

beforeEach(() => {
    answerConfig(undefined);
    return loadLocale('en');
});

describe('TermsPage', () => {
    it('shows the Terms version the config states', () => {
        answerConfig(configAnswer({ termsVersion: '2026-10' }));
        const wrapper = mount(TermsPage, {
            global: { plugins: [vuetify, i18n], stubs: { StaticPageLinks: true } }
        });

        return flushPromises().then(() => {
            expect(wrapper.get('[data-test="terms-version"]').text()).toBe('Version 2026-10');
        });
    });

    it('shows no version before the config has loaded', () => {
        const wrapper = mount(TermsPage, {
            global: { plugins: [vuetify, i18n], stubs: { StaticPageLinks: true } }
        });

        expect(wrapper.find('[data-test="terms-version"]').exists()).toBe(false);
    });

    it('renders the operator block a module contributes, and none when no module does', () => {
        const block = { template: '<dl data-test="operator-block">operator</dl>' };
        const withSlot = mount(TermsPage, {
            global: {
                plugins: [vuetify, i18n],
                stubs: { StaticPageLinks: true },
                provide: { [SLOTS_KEY as symbol]: { 'operator-identity': [block] } }
            }
        });
        const bare = mount(TermsPage, {
            global: { plugins: [vuetify, i18n], stubs: { StaticPageLinks: true } }
        });

        expect(withSlot.find('[data-test="operator-block"]').exists()).toBe(true);
        expect(bare.find('[data-test="operator-block"]').exists()).toBe(false);
    });

    it('opens with the missing-text box, before the operator block, and carries no accessibility statement', () => {
        const block = { template: '<dl data-test="operator-block">operator</dl>' };
        const wrapper = mount(TermsPage, {
            global: {
                plugins: [vuetify, i18n],
                stubs: { StaticPageLinks: true },
                provide: { [SLOTS_KEY as symbol]: { 'operator-identity': [block] } }
            }
        });
        const html = wrapper.html();

        expect(html.indexOf('data-test="legal-placeholder"')).toBeLessThan(
            html.indexOf('data-test="operator-block"')
        );
        expect(wrapper.find('[data-test="terms-accessibility"]').exists()).toBe(false);
    });

    it('lists in the box what modules contribute, in module order, and no list when none does', () => {
        const slots = {
            'terms-sections': [
                { template: '<li data-test="from-a">a</li>' },
                { template: '<li data-test="from-b">b</li>' }
            ]
        };
        const withSlot = mount(TermsPage, {
            global: {
                plugins: [vuetify, i18n],
                stubs: { StaticPageLinks: true },
                provide: { [SLOTS_KEY as symbol]: slots }
            }
        });
        const bare = mount(TermsPage, {
            global: { plugins: [vuetify, i18n], stubs: { StaticPageLinks: true } }
        });

        const items = withSlot
            .get('[data-test="legal-missing"] [data-test="terms-checklist"]')
            .findAll('li');
        expect(items.map((item) => item.attributes('data-test'))).toEqual(['from-a', 'from-b']);
        expect(bare.find('[data-test="terms-checklist"]').exists()).toBe(false);
    });
});
