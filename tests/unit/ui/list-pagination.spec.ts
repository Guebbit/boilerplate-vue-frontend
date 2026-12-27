/**
 * `ListPagination.vue` — twenty lines, and every one of them a boundary.
 *
 * The component is a thin wrapper over `v-pagination`, and the only logic it adds is `v-if="length
 * > 1"`. That single comparison is the whole component, and it is exactly the kind of thing an
 * example-based test written for the happy path never touches: every list in the app has several
 * pages while it is being developed.
 *
 * Three boundaries matter, and they fail in different directions:
 *
 *   - **0 pages** (an empty result set) must render nothing. A pager offering "page 1 of 0" is a
 *     control that cannot be used.
 *   - **1 page** must render nothing. This is the case `>= 1` gets wrong, and it is the common
 *     one — a search that narrowed to a handful of rows.
 *   - **2 pages** must render. This is the case `> 2` gets wrong.
 *
 * This component is worth a spec for its pagination boundaries (empty, single page, overflow), and
 * the boundaries are the entire reason it is on the list rather than its size.
 */
import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextRenderTick } from '../../support/unit/mounted-vm';
import ListPagination from '@/ui/molecules/ListPagination.vue';
import vuetify from '@/ui/vuetify';

/** Mounts the pager; `props` override the defaults. */
const mountPager = (props: Record<string, unknown> = {}) =>
    mount(ListPagination, {
        props,
        global: { plugins: [vuetify] }
    });

/** Vuetify renders the control as `.v-pagination`; absence means the `v-if` refused. */
const isRendered = (wrapper: ReturnType<typeof mountPager>) =>
    wrapper.find('.v-pagination').exists();

describe('ListPagination — the render boundary', () => {
    it('renders nothing with no pages at all', () => {
        // An empty result set. "Page 1 of 0" is a control with nothing to do.
        expect(isRendered(mountPager({ length: 0 }))).toBe(false);
    });

    it('renders nothing for a single page', () => {
        // The `>= 1` failure, and the common one: a filter that narrowed to a handful of rows.
        expect(isRendered(mountPager({ length: 1 }))).toBe(false);
    });

    it('renders as soon as there are two pages', () => {
        // The `> 2` failure, on the other side of the same comparison.
        expect(isRendered(mountPager({ length: 2 }))).toBe(true);
    });

    it('renders nothing when length is omitted entirely', () => {
        /**
         * The prop default is 0, so an unwired parent hides the pager rather than showing a
         * broken one.
         */
        expect(isRendered(mountPager())).toBe(false);
    });
});

describe('ListPagination — the model', () => {
    it('defaults to page 1', () => {
        const wrapper = mountPager({ length: 5 });

        expect(wrapper.find('.v-pagination__item--is-active').text()).toBe('1');
    });

    it('reflects the page it is given', async () => {
        const wrapper = mountPager({ length: 5, modelValue: 3 });
        await nextRenderTick(wrapper);

        expect(wrapper.find('.v-pagination__item--is-active').text()).toBe('3');
    });

    it('emits the page the user clicked', async () => {
        const wrapper = mountPager({ length: 5, modelValue: 1 });
        await nextRenderTick(wrapper);

        // The second page button — index 0 is the "previous" arrow in Vuetify's markup.
        const pageButtons = wrapper.findAll('.v-pagination__item button');
        await pageButtons[1].trigger('click');

        expect(wrapper.emitted<[unknown]>('update:modelValue')?.at(-1)?.[0]).toBe(2);
    });

    it('caps the visible page buttons rather than rendering one per page', async () => {
        /**
         * `total-visible="7"`. Without it a 500-page list renders 500 buttons, which is a real
         * layout and performance problem on the admin lists.
         */
        const wrapper = mountPager({ length: 500 });
        await nextRenderTick(wrapper);

        expect(wrapper.findAll('.v-pagination__item').length).toBeLessThanOrEqual(9);
    });
});

describe('ListPagination — the name', () => {
    it('forwards the label a page with two pagers needs', async () => {
        const wrapper = mountPager({ length: 5, ariaLabel: 'Ledger pages' });
        await nextRenderTick(wrapper);

        expect(wrapper.find('nav').attributes('aria-label')).toBe('Ledger pages');
    });
});

/**
 * `attachTo: document.body` is required for the whole focus-fallback block below:
 * `document.activeElement` only ever points inside a tree that is actually attached to the
 * document, and the component's own guard (`root.value?.contains(document.activeElement)`)
 * depends on that being true.
 */
const mountAttached = (props: Record<string, unknown>) =>
    mount(ListPagination, { props, attachTo: document.body, global: { plugins: [vuetify] } });

describe('ListPagination — the focus fallback', () => {
    it('defaults to the plain <main> landmark — a ui-kit molecule names no app-specific selector', () => {
        document.body.innerHTML = '<main tabindex="-1"></main>';
        const wrapper = mountAttached({ length: 2 });

        (wrapper.find('.v-pagination__item button').element as HTMLElement).focus();

        return wrapper
            .setProps({ length: 1 })
            .then(() =>
                vi.waitFor(() => {
                    if (document.activeElement !== document.querySelector('main'))
                        throw new Error('focus has not moved to <main> yet');
                })
            )
            .then(() => {
                expect(document.activeElement).toBe(document.querySelector('main'));
            });
    });

    it('moves focus to a caller-given selector instead, when one is passed', () => {
        document.body.innerHTML = '<div data-test="target" tabindex="-1"></div>';
        const wrapper = mountAttached({ length: 2, focusFallback: '[data-test=target]' });

        (wrapper.find('.v-pagination__item button').element as HTMLElement).focus();

        return wrapper
            .setProps({ length: 1 })
            .then(() =>
                vi.waitFor(() => {
                    if (document.activeElement !== document.querySelector('[data-test=target]'))
                        throw new Error('focus has not moved to the custom target yet');
                })
            )
            .then(() => {
                expect(document.activeElement).toBe(document.querySelector('[data-test=target]'));
            });
    });
});

describe('ListPagination — the test hook', () => {
    it('is `pagination` by default and the caller-given id when one is passed', () => {
        expect(mountPager({ length: 2 }).find('[data-test=pagination]').exists()).toBe(true);
        expect(
            mountPager({ length: 2, testId: 'ledger-pagination' })
                .find('[data-test=ledger-pagination]')
                .exists()
        ).toBe(true);
    });
});

describe('ListPagination — pages that vanish under the current one', () => {
    it.each([
        [1, 1],
        [0, 1],
        [2, 2]
    ])('goes to the last when the list shrinks to %i pages', async (length, page) => {
        const wrapper = mountPager({ length: 3, modelValue: 3 });

        await wrapper.setProps({ length });

        expect(wrapper.emitted('update:modelValue')).toEqual([[page]]);
    });

    it('keeps the page of a deep link while the list has not loaded yet', async () => {
        const wrapper = mountPager({ length: 0, modelValue: 2 });

        await wrapper.setProps({ length: 3 });

        expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });
});
