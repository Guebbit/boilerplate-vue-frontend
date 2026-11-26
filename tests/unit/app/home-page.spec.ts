/**
 * @module
 * `Home.vue` — an empty shell: it renders what modules contribute to the `home` slot, and
 * nothing of its own.
 */
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import Home from '@/app/views/Home.vue';
import { SLOTS_KEY } from '@/kernel/slots';
import type { Slots } from '@/kernel/slots';

/**
 * Mounts the page under a provided set of slot contributions.
 *
 * @param slots - What modules contribute to the `home` slot.
 */
const mountHome = (slots: Slots = {}) =>
    mount(Home, { global: { provide: { [SLOTS_KEY as symbol]: slots } } });

describe('Home', () => {
    it('renders only its own root when no module contributes', () => {
        const wrapper = mountHome();

        expect(wrapper.find('#home-page').exists()).toBe(true);
        expect(wrapper.get('#home-page').text()).toBe('');
    });

    it('renders what a module contributes to the home slot', () => {
        const wrapper = mountHome({ home: [{ template: '<p data-test="landing">landing</p>' }] });

        expect(wrapper.get('#home-page [data-test=landing]').text()).toBe('landing');
    });
});
