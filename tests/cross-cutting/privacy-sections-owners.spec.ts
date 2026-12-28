// requires-module: site
/**
 * Who adds to the privacy page's red box: `site`'s page, mounted with what EVERY enabled module
 * contributes to `privacy-sections`, lists its own items plus one for each module that processes
 * data of its own, and only for the modules this build has. One file for every tier.
 */
import { describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import type { Ref } from 'vue';
import PrivacyPage from '@/modules/site/views/PrivacyPage.vue';
import { publicConfig } from '@/infrastructure/config.ts';
import { i18n, loadLocale } from '@/i18n';
import { collectModuleSlots } from '@/kernel/registry';
import { SLOTS_KEY } from '@/kernel/slots';
import { enabledModules } from '@/modules';
import vuetify from '@/ui/vuetify';
import { configAnswer } from '../support/unit/config-answer.ts';

vi.mock('@/infrastructure/config.ts', async () => {
    const { ref } = await import('vue');
    return {
        publicConfig: ref(),
        loadConfig: vi.fn(() => Promise.resolve()),
        resetConfig: vi.fn()
    };
});

/**
 * The modules that add an item, and a phrase of the English description each adds. A module
 * missing from the build adds nothing.
 */
const OWNERS: Record<string, string> = {
    account: 'what happens when someone deletes their account',
    observability: 'Describe the security history',
    orders: 'when an order is held for review',
    tasks: 'the copies kept of contact-form messages'
};

describe('the privacy page checklist', () => {
    it('lists the site item and one per owner module the build has, and none of the others', async () => {
        await loadLocale('en');
        (publicConfig as Ref<unknown>).value = configAnswer();
        const wrapper = mount(PrivacyPage, {
            global: {
                plugins: [vuetify, i18n],
                provide: { [SLOTS_KEY as symbol]: collectModuleSlots(enabledModules) },
                stubs: { StaticPageLinks: true, BrowserStorageTable: true }
            }
        });
        const present = Object.keys(OWNERS).filter((name) =>
            enabledModules.some((module) => module.name === name)
        );
        /** The text of the checklist items on the page now. */
        const items = () =>
            wrapper.findAll('[data-test="legal-checklist-item"]').map((item) => item.text());
        /** How many items say `phrase`. */
        const saying = (phrase: string) => items().filter((text) => text.includes(phrase)).length;

        // The contributions are lazy components: wait until their chunks have rendered.
        await vi.waitFor(() => {
            for (const name of present) expect(saying(OWNERS[name])).toBe(1);
        });
        await flushPromises();

        // Site's own item is there on every tier, and a module the build lacks adds nothing.
        expect(saying('right to complain to the data-protection authority')).toBe(1);
        for (const [name, phrase] of Object.entries(OWNERS)) {
            expect(saying(phrase)).toBe(present.includes(name) ? 1 : 0);
        }
    });
});
