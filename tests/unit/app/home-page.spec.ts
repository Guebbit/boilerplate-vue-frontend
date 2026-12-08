/**
 * @module
 * `Home.vue` — an empty shell: it renders what modules contribute to the `home` slot, and
 * nothing of its own but, in development, the panel after them.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import Home from '@/app/views/Home.vue';
import { SLOTS_KEY } from '@/kernel/slots';
import type { Slots } from '@/kernel/slots';

/** Stands in for the panel: its own contents are `tests/unit/app/development-panel.spec.ts`'s. */
vi.mock('@/app/dev/DevelopmentPanel.vue', () => ({
    __esModule: true,
    default: { template: '<section data-test="dev-panel">panel</section>' }
}));

afterEach(() => {
    vi.unstubAllEnvs();
});

/**
 * Mounts the page under a provided set of slot contributions.
 *
 * @param slots - What modules contribute to the `home` slot.
 */
const mountHome = (slots: Slots = {}) =>
    mount(Home, { global: { provide: { [SLOTS_KEY as symbol]: slots } } });

describe('Home', () => {
    it('renders only its own root when no module contributes', async () => {
        vi.stubEnv('DEV', false);
        const wrapper = mountHome();
        // The panel, if it were wanted, loads asynchronously: look after it had the time to.
        await flushPromises();

        expect(wrapper.find('#home-page').exists()).toBe(true);
        expect(wrapper.get('#home-page').text()).toBe('');
        expect(wrapper.find('[data-test=dev-panel]').exists()).toBe(false);
    });

    it('wears the development panel after the contributions in development', async () => {
        vi.stubEnv('DEV', true);
        const wrapper = mountHome({ home: [{ template: '<p data-test="landing">landing</p>' }] });
        await flushPromises();

        expect(
            wrapper.findAll('#home-page > *').map((child) => child.attributes('data-test'))
        ).toEqual(['landing', 'dev-panel']);
    });

    it('renders what a module contributes to the home slot', () => {
        vi.stubEnv('DEV', false);
        const wrapper = mountHome({ home: [{ template: '<p data-test="landing">landing</p>' }] });

        expect(wrapper.get('#home-page [data-test=landing]').text()).toBe('landing');
    });
});
