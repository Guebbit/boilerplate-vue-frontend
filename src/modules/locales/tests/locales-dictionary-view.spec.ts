/**
 * @module
 * The dictionary board's failed load: with no language to show it says the load failed and offers
 * Retry, instead of "no language is registered".
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import LocalesDictionary from '../views/LocalesDictionary.vue';
import { useLocalesStore } from '../store.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

/**
 * The real route tree, so the board's links resolve.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en').then(() =>
        router.push('/en/locales/dictionary').then(() => router.isReady())
    );
});

describe('LocalesDictionary a failed load', () => {
    it('says the load failed, not "no language is registered", and reads again on Retry', async () => {
        const store = useLocalesStore();
        const read = vi
            .spyOn(store, 'fetchLanguages')
            .mockRejectedValueOnce(new Error('network down'))
            .mockResolvedValue(undefined);
        vi.spyOn(store, 'fetchApps').mockResolvedValue(undefined);

        const wrapper = mount(LocalesDictionary, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        expect(wrapper.find('[data-test=dictionary-load-failed]').exists()).toBe(true);
        expect(wrapper.find('[data-test=dictionary-no-languages]').exists()).toBe(false);

        await wrapper.get('[data-test=dictionary-load-retry]').trigger('click');
        await flushPromises();

        expect(read).toHaveBeenCalledTimes(2);
        expect(wrapper.find('[data-test=dictionary-load-failed]').exists()).toBe(false);
        expect(wrapper.find('[data-test=dictionary-no-languages]').exists()).toBe(true);
    });

    it('keeps the board when a later read fails with a language already held: toast, no panel', async () => {
        const store = useLocalesStore();
        store.capabilities = [
            {
                tag: 'it',
                baseLanguage: 'it',
                name: 'Italian',
                nativeName: 'Italiano',
                direction: 'ltr',
                active: true,
                apps: ['frontend'],
                source: 'dynamic',
                entryCount: 0,
                revision: 1,
                actions: { update: true, activate: false, deactivate: true, delete: false }
            }
        ];
        vi.spyOn(store, 'fetchLanguages').mockRejectedValue(new Error('network down'));
        vi.spyOn(store, 'fetchApps').mockResolvedValue(undefined);

        const wrapper = mount(LocalesDictionary, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        expect(wrapper.find('[data-test=dictionary-load-failed]').exists()).toBe(false);
        expect(wrapper.find('[data-test=dictionary-no-languages]').exists()).toBe(false);
    });
});
