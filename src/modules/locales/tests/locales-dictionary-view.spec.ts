/**
 * @module
 * The dictionary board's failed load: with no language to show it says the load failed and offers
 * Retry, instead of "no language is registered".
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import type { Ref } from 'vue';
import LocalesDictionary from '../views/LocalesDictionary.vue';
import LanguageFormDialog from '../components/LanguageFormDialog.vue';
import { useLocalesStore } from '../store.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';

wireModulesIntoCore();

/**
 * What the board handed the leave guard, captured from the mocked composable: is there unsaved
 * text, is the viewer signed in, the commit step.
 */
const guard = vi.hoisted(() => ({
    hasUnsaved: undefined as undefined | Ref<boolean>,
    isSignedIn: undefined as undefined | (() => boolean),
    commit: undefined as undefined | (() => boolean)
}));

vi.mock('@/ui/composables/use-leave-guard.ts', () => ({
    useLeaveGuard: (hasUnsaved: Ref<boolean>, isSignedIn: () => boolean, commit: () => boolean) => {
        guard.hasUnsaved = hasUnsaved;
        guard.isSignedIn = isSignedIn;
        guard.commit = commit;
        return { markSaved: () => undefined };
    }
}));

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

/** Opens the board with one Italian cell holding stored text, attached so blur and focus are real. */
const openBoard = () => {
    const store = useLocalesStore();
    store.capabilities = [
        {
            tag: 'it',
            baseLanguage: 'it',
            name: 'Italian',
            nativeName: 'Italiano',
            direction: 'ltr',
            active: true,
            apps: [store.ownApp],
            source: 'dynamic',
            entryCount: 1,
            revision: 1,
            actions: { update: true, activate: false, deactivate: true, delete: false }
        }
    ];
    vi.spyOn(store, 'fetchApps').mockResolvedValue(undefined);
    vi.spyOn(store, 'fetchLanguages').mockResolvedValue(undefined);
    vi.spyOn(store, 'fetchAllEntries').mockResolvedValue([
        {
            id: 'entry-1',
            locale: 'it',
            app: store.ownApp,
            key: 'generic.hello',
            value: 'Ciao',
            etag: '"0."'
        }
    ]);
    vi.spyOn(store, 'fetchApiDictionary').mockResolvedValue({});
    vi.spyOn(store, 'fetchBundledDictionary').mockResolvedValue({});
    const edit = vi.spyOn(store, 'editEntry');

    return {
        edit,
        mounted: Promise.resolve(
            mount(LocalesDictionary, {
                attachTo: document.body,
                global: { plugins: [router, vuetify, i18n] }
            })
        ).then((wrapper) => flushPromises().then(() => wrapper))
    };
};

describe('LocalesDictionary leave guard', () => {
    it('holds no unsaved text before typing and some after', async () => {
        const { mounted } = openBoard();
        const wrapper = await mounted;

        expect(guard.hasUnsaved?.value).toBe(false);

        await wrapper.get('[data-test=dictionary-cell] input').setValue('Salve');

        expect(guard.hasUnsaved?.value).toBe(true);
        wrapper.unmount();
    });

    it('writes the focused cell when the leave commits, and then asks about nothing', async () => {
        const { mounted, edit } = openBoard();
        edit.mockImplementation((_tag, app, id, value) =>
            Promise.resolve({ id, locale: 'it', app, key: 'generic.hello', value, etag: '"0."' })
        );
        const wrapper = await mounted;
        const input = wrapper.get<HTMLInputElement>('[data-test=dictionary-cell] input');
        input.element.focus();
        await input.setValue('Salve');

        const stillUnsaved = guard.commit?.();

        expect(stillUnsaved).toBe(false);
        expect(edit).toHaveBeenCalledExactlyOnceWith(
            'it',
            expect.any(String),
            'entry-1',
            'Salve',
            '"0."'
        );
        wrapper.unmount();
    });

    it('asks about a cell whose save failed', async () => {
        const { mounted, edit } = openBoard();
        edit.mockRejectedValue(new Error('refused'));
        // Nobody answered: the word is read again, and is as it was.
        const store = useLocalesStore();
        vi.spyOn(store, 'fetchEntry').mockResolvedValue({
            id: 'entry-1',
            locale: 'it',
            app: store.ownApp,
            key: 'generic.hello',
            value: 'Ciao',
            etag: '"0."'
        });
        const wrapper = await mounted;
        const input = wrapper.get<HTMLInputElement>('[data-test=dictionary-cell] input');
        input.element.focus();
        await input.setValue('Salve');
        guard.commit?.();
        await flushPromises();

        expect(guard.commit?.()).toBe(true);
        wrapper.unmount();
    });
});

describe('LocalesDictionary — "Add language" nobody answered', () => {
    it('shows the new column, and keeps a word typed in another', async () => {
        const { mounted } = openBoard();
        const wrapper = await mounted;
        const store = useLocalesStore();
        await wrapper.get('[data-test=dictionary-cell] input').setValue('Salve');
        vi.spyOn(store, 'createLanguage').mockRejectedValue(aProblem(0, []));
        // It was done all the same: the next read lists French.
        vi.mocked(store.fetchLanguages).mockImplementation(() => {
            store.capabilities = [
                ...store.capabilities,
                {
                    ...store.capabilities[0],
                    tag: 'fr',
                    baseLanguage: 'fr',
                    name: 'French',
                    nativeName: 'Français',
                    entryCount: 0
                }
            ];
            return Promise.resolve(undefined);
        });

        emitOn(wrapper.findComponent(LanguageFormDialog), 'save', {
            tag: 'fr',
            name: 'French',
            nativeName: 'Français',
            direction: 'ltr',
            active: false
        });
        await flushPromises();

        expect(wrapper.get('thead').text()).toContain('Français (fr)');
        expect(
            wrapper.get<HTMLInputElement>('[data-test=dictionary-cell] input').element.value
        ).toBe('Salve');
        wrapper.unmount();
    });
});
