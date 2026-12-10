/**
 * The Vuetify icon set that renders lucide components. `IconValue` is wider than a component (a
 * string, an array), and a stray string used to render as an unknown element with no error.
 */
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { Check } from 'lucide-vue-next';
import type { IconProps } from 'vuetify';
import { lucideAliases, lucideIconSet } from '@/ui/vuetify/icons.ts';

/**
 * Renders the icon set's `component` for one icon, as Vuetify's `VIcon` does.
 *
 * @param icon - the `IconValue` handed to the set
 * @returns the mounted wrapper
 */
const render = (icon: IconProps['icon']) =>
    mount({ render: () => h(lucideIconSet.component, { icon, tag: 'i' }) });

describe('lucideIconSet', () => {
    it('renders a lucide component at the text-relative size', () => {
        expect(render(Check).find('svg').attributes()).toMatchObject({
            width: '1.25em',
            'stroke-width': '2'
        });
    });

    it('renders every alias the app defines', () => {
        for (const icon of Object.values(lucideAliases)) expect(() => render(icon)).not.toThrow();
    });

    it.each([['mdi-check'], [['M0 0']]])('refuses %j, which is not a component', (icon) => {
        expect(() => render(icon)).toThrow(new TypeError('lucide set got a non-component icon'));
    });
});
