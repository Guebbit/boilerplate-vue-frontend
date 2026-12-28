/**
 * `SecretRevealModal.vue` — two bits of logic in an otherwise static dialog:
 *
 * - Copying: `copyToClipboard` resolving `false` (permission denied, no Clipboard API and
 *   `execCommand` refused too) must be told. For a secret shown once, there is no way back to it
 *   once the dialog closes.
 * - Closing: behind the tick by default, freely with `closesFreely`.
 */
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { EToastType } from '@guebbit/vue-toolkit';
import SecretRevealModal from '@/ui/organisms/SecretRevealModal.vue';
import vuetify from '@/ui/vuetify';
import { i18n, loadLocale } from '@/i18n';
import enMessages from '@/locales/en.json';

/**
 * `vi.hoisted` rather than a plain top-level `const`: `@guebbit/vue-toolkit`'s own import graph
 * pulls in `@guebbit/js-toolkit` while its mock factory below runs, which can evaluate BOTH
 * factories before a later `const` in this file would otherwise have run.
 */
const { addMessageMock, copyToClipboardMock } = vi.hoisted(() => ({
    addMessageMock: vi.fn(),
    copyToClipboardMock: vi.fn()
}));

/**
 * `EToastType` stays real (it is a plain enum the component branches on); only `addMessage` is a
 * spy, so the assertions below can read what severity the toast actually carried.
 */
vi.mock('@guebbit/vue-toolkit', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@guebbit/vue-toolkit')>()),
    useNotificationsStore: () => ({ addMessage: addMessageMock, messages: [] })
}));

vi.mock('@guebbit/js-toolkit', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@guebbit/js-toolkit')>()),
    copyToClipboard: copyToClipboardMock
}));

beforeAll(() => loadLocale('en'));

beforeEach(() => {
    addMessageMock.mockClear();
    copyToClipboardMock.mockReset();
});

/**
 * Mounts the modal. `VDialog` is a pass-through: the real one teleports its card to `document.body`,
 * and what is under test is the modal's own wiring, not Vuetify's overlay.
 */
const mountModal = (props: { secret?: string; closesFreely?: boolean }) =>
    mount(SecretRevealModal, {
        props,
        global: {
            plugins: [vuetify, i18n],
            stubs: {
                VDialog: {
                    props: ['modelValue'],
                    template: '<div v-if="modelValue" v-bind="$attrs"><slot /></div>'
                }
            }
        }
    });

/** Clicks the copy button — the only `v-btn` with an icon and no visible text. */
const clickCopy = (wrapper: ReturnType<typeof mountModal>) =>
    wrapper.find('button[aria-label]').trigger('click');

describe('SecretRevealModal — copying the secret', () => {
    it('toasts success once the clipboard write resolves true', () => {
        copyToClipboardMock.mockReturnValue(Promise.resolve(true));

        return clickCopy(mountModal({ secret: 'top-secret-value' })).then(() =>
            vi.waitFor(() => {
                expect(addMessageMock).toHaveBeenCalledWith(enMessages.generic.copied);
            })
        );
    });

    it('toasts a DANGER failure instead of swallowing a copy that resolves false', () => {
        copyToClipboardMock.mockReturnValue(Promise.resolve(false));

        return clickCopy(mountModal({ secret: 'top-secret-value' })).then(() =>
            vi.waitFor(() => {
                expect(addMessageMock).toHaveBeenCalledWith(
                    enMessages.generic['secret-reveal-copy-failed'],
                    EToastType.DANGER
                );
            })
        );
    });
});

describe('SecretRevealModal — owning its dialog', () => {
    it('shows the card while a secret is set and nothing once it is cleared', () => {
        const wrapper = mountModal({ secret: 'top-secret-value' });
        expect(wrapper.find('[data-test=secret-reveal-value]').text()).toBe('top-secret-value');

        return wrapper
            .setProps({ secret: undefined })
            .then(() => expect(wrapper.find('[data-test=secret-reveal]').exists()).toBe(false));
    });

    it('is named by its own title, and two instances on one page get distinct ids', () => {
        const wrapper = mount(
            defineComponent({
                components: { SecretRevealModal },
                template:
                    '<div><SecretRevealModal secret="a" /><SecretRevealModal secret="b" /></div>'
            }),
            {
                global: {
                    plugins: [vuetify, i18n],
                    stubs: {
                        VDialog: {
                            props: ['modelValue'],
                            template: '<div v-if="modelValue" v-bind="$attrs"><slot /></div>'
                        }
                    }
                }
            }
        );
        const titles = wrapper.findAll('.v-card-title').map((title) => title.attributes('id'));
        const named = wrapper
            .findAll('[aria-labelledby]')
            .map((dialog) => dialog.attributes('aria-labelledby'));

        expect(titles).toHaveLength(2);
        expect(titles[0]).not.toBe(titles[1]);
        expect(named).toEqual(titles);
    });
});

/**
 * Mounts the modal with the real `VDialog`, which teleports to `document.body`, and sends Escape
 * from inside its card. The key bubbles to `window`, where Vuetify's open overlay listens for it.
 */
const pressEscape = (props: { secret: string; closesFreely?: boolean }) => {
    document.body.replaceChildren();
    const wrapper = mount(SecretRevealModal, {
        props,
        attachTo: document.body,
        global: { plugins: [vuetify, i18n] }
    });

    return flushPromises().then(() => {
        const inside = document.body.querySelector('[data-test=secret-reveal-value]');
        expect(inside).not.toBeNull();
        inside?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        return flushPromises().then(() => wrapper);
    });
};

describe('SecretRevealModal — closing it', () => {
    const done = '[data-test=secret-reveal-continue]';

    it('closes with its button, with no tick asked, when the secret can be shown again', () => {
        const wrapper = mountModal({ secret: 'sk_abc', closesFreely: true });

        expect(wrapper.find('[data-test=secret-reveal-confirm-saved]').exists()).toBe(false);
        expect(wrapper.get(done).attributes('disabled')).toBeUndefined();
        expect(wrapper.get(done).text()).toBe(enMessages.generic.close);

        return wrapper
            .get(done)
            .trigger('click')
            .then(() => expect(wrapper.emitted('done')).toHaveLength(1));
    });

    it('closes on Escape when the secret can be shown again', () =>
        pressEscape({ secret: 'sk_abc', closesFreely: true }).then((wrapper) => {
            expect(wrapper.emitted('done')).toHaveLength(1);
            wrapper.unmount();
        }));

    it('keeps its button off until the tick, for a secret shown once', () => {
        const wrapper = mountModal({ secret: 'sk_abc' });

        expect(wrapper.get(done).attributes('disabled')).toBeDefined();

        return wrapper
            .get('[data-test=secret-reveal-confirm-saved] input')
            .setValue(true)
            .then(() => expect(wrapper.get(done).attributes('disabled')).toBeUndefined());
    });

    it('stays open on Escape, for a secret shown once', () =>
        pressEscape({ secret: 'sk_abc' }).then((wrapper) => {
            expect(wrapper.emitted('done')).toBeUndefined();
            wrapper.unmount();
        }));
});

describe('SecretRevealModal — what else the caller shows', () => {
    it('renders the default slot inside the dialog', () => {
        const wrapper = mount(SecretRevealModal, {
            props: { secret: 'sk_abc' },
            slots: { default: '<p data-test="extra">try it</p>' },
            global: {
                plugins: [vuetify, i18n],
                stubs: {
                    VDialog: {
                        props: ['modelValue'],
                        template: '<div v-if="modelValue" v-bind="$attrs"><slot /></div>'
                    }
                }
            }
        });

        expect(wrapper.get('[data-test=secret-reveal] [data-test=extra]').text()).toBe('try it');
    });

    it('renders nothing extra for a caller that passes no slot', () => {
        const wrapper = mountModal({ secret: 'sk_abc' });

        expect(wrapper.get('[data-test=secret-reveal]').find('[data-test=extra]').exists()).toBe(
            false
        );
        expect(wrapper.get('[data-test=secret-reveal-value]').text()).toBe('sk_abc');
    });
});
