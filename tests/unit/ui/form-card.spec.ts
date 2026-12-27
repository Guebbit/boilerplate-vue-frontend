/**
 * `FormCard.vue` — the card `ProductCreate` and `UserCreate` submit through.
 *
 * The component itself is markup, and markup is not what this pins. What it pins is the seam the
 * markup created: the `<form>` now lives one level below the page that owns the form state, and
 * `useAppForm` reaches it through `defineExpose`. That indirection is invisible when it breaks —
 * a page whose `formElement` resolves to `undefined` still shows its errors, it just never moves
 * focus, which is a screen-reader user submitting into silence. `tests/cross-cutting/form-idiom`
 * checks that a page PASSES a `formElement`; only this checks there is something on the other end.
 *
 * The slotted fields are asserted to be inside that same element for the same reason: focus is
 * found by querying the container, so fields rendered beside it would be fields nothing can find.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import { nextTick, type Ref } from 'vue';
import FormCard from '@/ui/organisms/FormCard.vue';
import vuetify from '@/ui/vuetify';

/** Memory-history router the card mounts under. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale/products', name: 'ProductsList', component: { template: '<div />' } }
    ]
});

/** The default props: a back link to the products list. */
const BACK_LINK = { backTo: { name: 'ProductsList' }, backLabel: 'Back to the list' };

/** Mounts the card with the plugins it needs. */
const mountCard = (
    props: Record<string, unknown> = BACK_LINK,
    slots: Record<string, string> = {}
) =>
    mount(FormCard, {
        props: { submitLabel: 'Save', ...props },
        slots: { default: '<input class="field" name="title" />', ...slots },
        global: { plugins: [vuetify, router] }
    });

/**
 * What a parent's template ref actually receives.
 *
 * Read off `$.exposed` rather than `wrapper.vm`, and that is the entire point: a `<script setup>`
 * component is CLOSED, so `wrapper.vm` reaches its bindings whether they are exposed or not, and
 * an assertion through it passes with the `defineExpose` deleted — while the page it exists for
 * breaks.
 */
const exposedFormOf = (wrapper: ReturnType<typeof mountCard>) =>
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a .vue SFC's own instance type, and `.$` is the internal instance below that anyway — the one escape hatch this test needs, deliberately, per the comment above
    (wrapper.vm.$.exposed as { formElement?: Ref<HTMLFormElement | undefined> } | null)?.formElement
        ?.value;

describe('FormCard — the seam between the page and its form', () => {
    it('exposes the form element itself, not a wrapper around it', () => {
        const wrapper = mountCard();

        // What `useAppForm` receives, and what it will call `querySelector` on.
        expect(exposedFormOf(wrapper)).toBe(wrapper.find('form').element);
    });

    it('renders the slotted fields inside that element', () => {
        const wrapper = mountCard();

        expect(exposedFormOf(wrapper)?.querySelector('.field')).not.toBeNull();
    });

    it('reports a submit to the page rather than letting the browser send the form', () => {
        const wrapper = mountCard();

        return wrapper
            .find('form')
            .trigger('submit')
            .then(() => {
                expect(wrapper.emitted('submit')).toHaveLength(1);
            });
    });
});

describe('FormCard — size, back link and slots', () => {
    it('defaults to the wide card and narrows with size="md"', () => {
        expect(mountCard().classes()).toContain('max-w-xl');
        expect(mountCard({ size: 'md' }).classes()).toContain('max-w-md');
    });

    it('renders no back link without a target', () => {
        const wrapper = mountCard({});

        expect(wrapper.text()).not.toContain('Back');
        expect(wrapper.findAll('a')).toHaveLength(0);
    });

    it('lays the slots out in order: before, fields, submit, after-submit, footer', () => {
        const wrapper = mountCard(
            {},
            {
                before: '<p data-test="s-before" />',
                'after-submit': '<p data-test="s-after" />',
                footer: '<p data-test="s-footer" />'
            }
        );
        const html = wrapper.html();
        const order = ['s-before', 'class="field"', 'Save', 's-after', 's-footer'].map((needle) =>
            html.indexOf(needle)
        );

        expect(order.every((position) => position >= 0)).toBe(true);
        expect(order).toEqual(order.toSorted((a, b) => a - b));
        expect(wrapper.get('form').find('[data-test=s-after]').exists()).toBe(true);
        expect(wrapper.get('form').find('[data-test=s-footer]').exists()).toBe(false);
    });

    it('passes the submit colour and test hook to the button', () => {
        const wrapper = mountCard({ submitColor: 'error', submitTest: 'go' });

        expect(wrapper.get('[data-test=go]').classes()).toContain('bg-error');
    });
});

describe('FormCard — fields locked while a submit travels', () => {
    it('leaves the fields alone unless the page asks', () => {
        expect(mountCard({ loading: true }).find('fieldset').exists()).toBe(false);
    });

    it('hands the focus back to the field the browser took it from', async () => {
        const wrapper = mount(FormCard, {
            props: { submitLabel: 'Save', lockFields: true },
            slots: { default: '<input class="field" name="title" />' },
            attachTo: document.body,
            global: { plugins: [vuetify, router] }
        });
        const field = wrapper.get<HTMLInputElement>('.field').element;
        field.focus();

        await wrapper.setProps({ loading: true });
        // jsdom keeps the focus on a disabled field; a browser drops it to the body.
        field.blur();
        await wrapper.setProps({ loading: false });
        await nextTick();

        expect(document.activeElement).toBe(field);
    });
});
