/**
 * `InlineErrorAlert.vue` has two boundaries worth a test on their own: whether `message` is set,
 * and what the default slot draws in its place. Everything else — the type it colours with, the
 * text it shows, the `role="alert"` that is the whole reason this exists instead of a bare
 * `v-alert` at each call site — is a direct prop pass-through, proven together rather than in
 * isolation.
 */
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import vuetify from '@/ui/vuetify';

/** Mounts the alert; `props` override the defaults, `slots` fill its default slot. */
const mountAlert = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) =>
    mount(InlineErrorAlert, {
        props,
        slots,
        global: { plugins: [vuetify] }
    });

describe('InlineErrorAlert — the render boundary', () => {
    it('renders nothing while message is unset', () => {
        expect(mountAlert().find('[role=alert]').exists()).toBe(false);
    });

    it('renders once a message is given', () => {
        const wrapper = mountAlert({ message: 'Something went wrong.' });

        expect(wrapper.find('[role=alert]').exists()).toBe(true);
        expect(wrapper.text()).toContain('Something went wrong.');
    });

    it("shows the caller's marked sentence in place of the plain one", () => {
        const wrapper = mountAlert(
            { message: 'It now says "Ciao".' },
            { default: '<span>It now says "<bdi lang="it">Ciao</bdi>".</span>' }
        );

        expect(wrapper.get('[role=alert] bdi[lang=it]').text()).toBe('Ciao');
        expect(wrapper.get('[role=alert]').text()).toBe('It now says "Ciao".');
    });

    it('renders nothing without a message, slot or not', () => {
        const wrapper = mountAlert({}, { default: '<span>Left over.</span>' });

        expect(wrapper.find('[role=alert]').exists()).toBe(false);
    });
});

describe('InlineErrorAlert — the pass-through props', () => {
    it('defaults to the error tone', () => {
        const wrapper = mountAlert({ message: 'Save failed.' });

        expect(wrapper.find('.v-alert').classes()).toContain('text-error');
    });

    it('takes the warning tone for an expected absence', () => {
        const wrapper = mountAlert({
            message: 'No order matches this reference.',
            type: 'warning'
        });

        expect(wrapper.find('.v-alert').classes()).toContain('text-warning');
    });

    it('falls a given data-test through to the rendered alert, like any other attribute', () => {
        const wrapper = mount(InlineErrorAlert, {
            props: { message: 'Save failed.' },
            attrs: { 'data-test': 'save-error' },
            global: { plugins: [vuetify] }
        });

        expect(wrapper.find('[data-test=save-error]').exists()).toBe(true);
    });
});
