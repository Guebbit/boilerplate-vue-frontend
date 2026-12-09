// requires-module: account
/**
 * Who adds to the Terms page's red box: `account`'s page, mounted with what EVERY enabled module
 * contributes to `terms-sections`, lists one item per piece of the terms of sale a module owns, and
 * only for the modules this build has. A build with none of them lists no sale item. One file for
 * every tier.
 */
import { describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { Ref } from 'vue';
import TermsPage from '@/modules/account/views/TermsPage.vue';
import { publicConfig } from '@/infrastructure/config.ts';
import { i18n, loadLocale } from '@/i18n';
import { collectModuleSlots } from '@/kernel/registry';
import { SLOTS_KEY } from '@/kernel/slots';
import { enabledModules } from '@/modules';
import vuetify from '@/ui/vuetify';
import { configAnswer } from '../support/unit/config-answer.ts';
import { wireModulesIntoCore } from '../support/unit/wire-modules.ts';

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
 * The modules that add an item, and a phrase of the English description each item says. A module
 * missing from the build adds nothing.
 */
const OWNERS: Record<string, string[]> = {
    payments: ['the prices and payment'],
    delivery: ['the delivery'],
    inventory: ['the preorder limit'],
    shop: ['the backorder promise', 'Accessibility statement'],
    returns: ['the right of withdrawal', 'the 2-year legal guarantee'],
    orders: ['pausing new orders after repeated cancellations']
};

describe('the Terms page checklist', () => {
    it('lists one item per phrase of each owner module the build has, and none of the others', async () => {
        await loadLocale('en');
        (publicConfig as Ref<unknown>).value = configAnswer();
        const wrapper = mount(TermsPage, {
            global: {
                plugins: [vuetify, i18n],
                provide: { [SLOTS_KEY as symbol]: collectModuleSlots(enabledModules) },
                stubs: { StaticPageLinks: true }
            }
        });
        const present = Object.keys(OWNERS).filter((name) =>
            enabledModules.some((module) => module.name === name)
        );
        /** The text of the checklist on the page now. */
        const items = () =>
            wrapper.findAll('[data-test="terms-checklist"] > li').map((item) => item.text());
        /** How many items say `phrase`. */
        const saying = (phrase: string) => items().filter((text) => text.includes(phrase)).length;

        // The contributions are lazy components: wait until their chunks have rendered.
        await vi.waitFor(() => {
            for (const name of present) {
                for (const phrase of OWNERS[name]) expect(saying(phrase)).toBe(1);
            }
        });
        await flushPromises();

        // A module the build lacks adds nothing.
        for (const [name, phrases] of Object.entries(OWNERS)) {
            for (const phrase of phrases)
                expect(saying(phrase)).toBe(present.includes(name) ? 1 : 0);
        }
        // The cart links to these two sections by hash: the ids ride on the owners' items.
        expect(wrapper.find('#terms-withdrawal').exists()).toBe(present.includes('returns'));
        expect(wrapper.find('#terms-delivery').exists()).toBe(present.includes('delivery'));
        // Without any owner there is no list at all.
        expect(wrapper.find('[data-test="terms-checklist"]').exists()).toBe(present.length > 0);
    });
});
