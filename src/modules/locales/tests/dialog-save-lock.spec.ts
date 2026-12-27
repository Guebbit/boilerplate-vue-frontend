/**
 * @module
 * The three locale dialogs cannot be closed while their own save travels: Escape and a click
 * beside do nothing (`persistent`) and Cancel is disabled. Only the save locks them; a read the
 * dialog waits for does not, though it still keeps the edit dialog's Save disabled.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { getLocale } from '@api';
import LocalesList from '../views/LocalesList.vue';
import LocalesDictionary from '../views/LocalesDictionary.vue';
import LocaleEntries from '../views/LocaleEntries.vue';
import { useLocalesStore } from '../store.ts';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { Language } from '@types';

wireModulesIntoCore();

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    getLocale: vi.fn(),
    listLocaleEntries: vi.fn(() =>
        Promise.resolve({
            items: [],
            meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 1 }
        })
    )
}));

/** The real route tree, so the pages' links resolve. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** One stored language, as the board lists it. */
const ITALIAN: Language = {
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
};

/** What the language dialog emits on a valid form. */
const LANGUAGE_FIELDS = {
    tag: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    direction: 'ltr',
    active: true
};

/** What every page is mounted with: `VDialog` inline and showing its `persistent`. */
const GLOBAL = {
    plugins: [router, vuetify, i18n],
    stubs: {
        RouterLink: true,
        VDialog: {
            props: ['modelValue', 'persistent'],
            template:
                '<div v-if="modelValue" data-test="dialog" :data-persistent="String(Boolean(persistent))"><slot /></div>'
        }
    }
};

/** The three pages that own a dialog's write. */
const PAGES = {
    list: { path: '/en/locales', mount: () => mount(LocalesList, { global: GLOBAL }) },
    dictionary: {
        path: '/en/locales/dictionary',
        mount: () => mount(LocalesDictionary, { global: GLOBAL })
    },
    entries: { path: '/en/locales/it', mount: () => mount(LocaleEntries, { global: GLOBAL }) }
};

/**
 * Opens a locale page with its ambient reads answered.
 *
 * @param page - Which page.
 */
const open = (page: keyof typeof PAGES) => {
    const store = useLocalesStore();
    store.capabilities = [ITALIAN];
    vi.spyOn(store, 'fetchLanguages').mockResolvedValue(undefined);
    vi.spyOn(store, 'fetchApps').mockResolvedValue(undefined);
    vi.spyOn(store, 'fetchAllEntries').mockResolvedValue([]);
    vi.spyOn(store, 'fetchApiDictionary').mockResolvedValue({});
    vi.spyOn(store, 'fetchBundledDictionary').mockResolvedValue({});
    return router.push(PAGES[page].path).then(() => {
        const wrapper = PAGES[page].mount();
        return flushPromises().then(() => ({ wrapper, store }));
    });
};

/** A mounted page, as {@link open} answers it. */
type Page = Awaited<ReturnType<typeof open>>['wrapper'];

/**
 * Has one dialog of the page hand up what it would after a valid submit.
 *
 * @param wrapper - The page.
 * @param name - The dialog component.
 * @param event - `save` or `import`.
 * @param fields - The payload.
 */
const submit = (wrapper: Page, name: string, event: string, fields: object) => {
    // `getComponent` by name answers an untyped wrapper.
    (wrapper.getComponent({ name }) as VueWrapper).vm.$emit(event, fields);
};

/**
 * How the open dialog answers a wish to close it: `undefined` once it is closed.
 *
 * @param wrapper - The page.
 * @param cancel - The Cancel button's hook.
 */
const closing = (wrapper: Page, cancel: string) => {
    const dialog = wrapper.find('[data-test=dialog]');
    return dialog.exists()
        ? {
              persistent: dialog.attributes('data-persistent') === 'true',
              cancelDisabled:
                  dialog.get(`[data-test=${cancel}]`).attributes('disabled') !== undefined
          }
        : undefined;
};

/** A dialog that cannot be closed. */
const LOCKED = { persistent: true, cancelDisabled: true };

/** A dialog that can. */
const FREE = { persistent: false, cancelDisabled: false };

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

/** Each dialog's own save: where it opens, what it sends, and which store write it waits for. */
const SAVES = [
    {
        name: 'a new language on the languages board',
        page: 'list',
        opener: 'language-create',
        dialog: 'LanguageFormDialog',
        event: 'save',
        fields: LANGUAGE_FIELDS,
        write: 'createLanguage',
        cancel: 'language-cancel'
    },
    {
        name: 'a new language on the dictionary board',
        page: 'dictionary',
        opener: 'language-create',
        dialog: 'LanguageFormDialog',
        event: 'save',
        fields: LANGUAGE_FIELDS,
        write: 'createLanguage',
        cancel: 'language-cancel'
    },
    {
        name: 'a new entry',
        page: 'entries',
        opener: 'entry-create',
        dialog: 'EntryFormDialog',
        event: 'save',
        fields: { app: 'demo-fe', key: 'generic.hello', value: 'Ciao' },
        write: 'addEntry',
        cancel: 'entry-cancel'
    },
    {
        name: 'an import',
        page: 'entries',
        opener: 'entries-import-open',
        dialog: 'EntriesImportDialog',
        event: 'import',
        fields: { mode: 'merge', app: 'demo-fe', entries: [{ key: 'a', value: 'b' }] },
        write: 'importEntries',
        cancel: 'import-cancel'
    }
] as const;

describe.each(SAVES)('saving $name', (save) => {
    /** Opens the dialog and starts its save, the write held until the test answers it. */
    const startSave = () =>
        open(save.page).then(({ wrapper, store }) => {
            const answer = Promise.withResolvers<undefined>();
            vi.spyOn(store, save.write).mockReturnValue(answer.promise);
            return wrapper
                .get(`[data-test=${save.opener}]`)
                .trigger('click')
                .then(() => {
                    const before = closing(wrapper, save.cancel);
                    submit(wrapper, save.dialog, save.event, save.fields);
                    return flushPromises().then(() => ({ wrapper, answer, before }));
                });
        });

    it('locks the dialog from the press until the answer', () =>
        startSave().then(({ wrapper, answer, before }) => {
            expect(before).toEqual(FREE);
            expect(closing(wrapper, save.cancel)).toEqual(LOCKED);

            answer.resolve(undefined);
            return flushPromises().then(() => {
                expect(closing(wrapper, save.cancel)).toBeUndefined();
            });
        }));

    it('gives the dialog back when the save is refused', () =>
        startSave().then(({ wrapper, answer }) => {
            answer.reject(new Error('refused'));
            return flushPromises().then(() => {
                expect(closing(wrapper, save.cancel)).toEqual(FREE);
            });
        }));
});

/** Opens the edit dialog of Italian while its own read is held. */
const openEdit = () => {
    vi.mocked(getLocale).mockReturnValue(Promise.withResolvers<Language>().promise);
    return open('list').then(({ wrapper, store }) =>
        wrapper
            .get('[data-test=row-edit]')
            .trigger('click')
            .then(() => ({ wrapper, store }))
    );
};

describe('editing a language', () => {
    it('can be cancelled while the dialog reads, though Save waits for that read', () =>
        openEdit().then(({ wrapper }) => {
            expect(closing(wrapper, 'language-cancel')).toEqual(FREE);
            expect(wrapper.get('[data-test=language-save]').attributes('disabled')).toBeDefined();
        }));

    it('locks the dialog while the edit travels', () =>
        openEdit().then(({ wrapper, store }) => {
            const answer = Promise.withResolvers<undefined>();
            vi.spyOn(store, 'editLanguage').mockReturnValue(answer.promise);
            submit(wrapper, 'LanguageFormDialog', 'save', LANGUAGE_FIELDS);

            return flushPromises().then(() => {
                expect(closing(wrapper, 'language-cancel')).toEqual(LOCKED);
                answer.resolve(undefined);
                return flushPromises();
            });
        }));
});

describe('an import that was answered', () => {
    it('is not locked by the reads that follow it', () =>
        open('entries').then(({ wrapper, store }) => {
            vi.spyOn(store, 'importEntries').mockResolvedValue(undefined);
            vi.spyOn(store, 'refreshDictionaryTag').mockReturnValue(
                Promise.withResolvers<undefined>().promise
            );
            const reopen = () => wrapper.get('[data-test=entries-import-open]').trigger('click');

            return reopen()
                .then(() => {
                    submit(wrapper, 'EntriesImportDialog', 'import', {
                        mode: 'merge',
                        app: 'demo-fe',
                        entries: [{ key: 'a', value: 'b' }]
                    });
                    return flushPromises();
                })
                .then(reopen)
                .then(() => {
                    expect(closing(wrapper, 'import-cancel')).toEqual(FREE);
                });
        }));
});
