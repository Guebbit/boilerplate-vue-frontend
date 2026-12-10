/**
 * The two app-bar menus (`AppNavMenu`, `AppLanguageSwitcher`) move focus onto their first item once
 * the menu has finished opening. They find the list through its component instance's `$el`, which
 * is typed loosely: a list that rendered no element (a text or comment node) must be left alone
 * rather than crash the open on a missing `querySelector`.
 */
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, onMounted, ref, type Component } from 'vue';
import AppNavMenu from '@/app/components/AppNavMenu.vue';
import AppLanguageSwitcher from '@/app/components/AppLanguageSwitcher.vue';
import vuetify from '@/ui/vuetify';

vi.mock('vue-router', () => ({
    useRoute: () => ({ params: {}, query: {} }),
    useRouter: () => ({ replace: vi.fn(), push: vi.fn() })
}));

vi.mock('@/infrastructure/session.ts', () => ({ sessionCredential: () => undefined }));

vi.mock('@/infrastructure/locale-overrides.ts', () => ({ isDraftLanguage: () => false }));

vi.mock('vue-i18n', async (importOriginal) => ({
    ...(await importOriginal<typeof import('vue-i18n')>()),
    useI18n: () => ({ t: (key: string) => key, te: () => false, locale: ref('en') })
}));

/** What `v-list` renders in a case: a real list with one menu item, or a bare text node. */
type ListKind = 'element' | 'text';

/**
 * Mounts a menu in a document, opens it and fires `afterEnter`, as the real `v-menu` does once its
 * transition ends.
 *
 * @param component - the menu under test
 * @param props - its props
 * @param list - what the stubbed `v-list` renders
 * @returns the errors the open raised, and whether the first item took focus
 */
const openMenu = (component: Component, props: Record<string, unknown>, list: ListKind) => {
    const errors: unknown[] = [];
    const host = document.createElement('div');
    document.body.append(host);
    const wrapper = mount(component, {
        props,
        attachTo: host,
        global: {
            plugins: [vuetify],
            config: { errorHandler: (error) => errors.push(error) },
            stubs: {
                AppNavIconButton: true,
                // Opens as `v-menu` does: the model goes true, then `afterEnter` once the transition ends.
                VMenu: defineComponent({
                    emits: ['update:modelValue', 'afterEnter'],
                    setup: (_props, { slots, emit }) => {
                        onMounted(() => {
                            emit('update:modelValue', true);
                            // After the list's ref is bound.
                            // eslint-disable-next-line @typescript-eslint/no-floating-promises -- nextTick only rejects if its callback throws, and this one cannot
                            void nextTick(() => emit('afterEnter'));
                        });
                        return () =>
                            h('div', [slots.activator?.({ props: {} }), slots.default?.()]);
                    }
                }),
                VList: defineComponent({
                    // A text root has nowhere to put the attributes the menu passes.
                    inheritAttrs: false,
                    render: () =>
                        list === 'text'
                            ? 'only text'
                            : h('div', [h('button', { role: 'menuitem' }, 'first')])
                })
            }
        }
    });
    return nextTick()
        .then(() => nextTick())
        .then(() => {
            const focused = document.activeElement?.getAttribute('role') === 'menuitem';
            wrapper.unmount();
            host.remove();
            return { errors, focused };
        });
};

/** The two menus, with the props each needs. */
const menus: [string, Component, Record<string, unknown>][] = [
    ['AppNavMenu', AppNavMenu, { items: [], label: 'menu', icon: {} }],
    ['AppLanguageSwitcher', AppLanguageSwitcher, {}]
];

describe.each(menus)('%s once it has opened', (_name, component, props) => {
    it('moves focus onto the first item', () =>
        openMenu(component, props, 'element').then(({ errors, focused }) => {
            expect(errors).toEqual([]);
            expect(focused).toBe(true);
        }));

    it('leaves a list that rendered no element alone, without raising', () =>
        openMenu(component, props, 'text').then(({ errors, focused }) => {
            expect(errors).toEqual([]);
            expect(focused).toBe(false);
        }));
});
