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

/**
 * Opens the board on two languages with one cell in each state: `it`/`generic.hello` stored,
 * `ar`/`generic.hello` shipped, `ar`/`generic.two words` missing.
 */
const openTwoLanguages = () => {
    const store = useLocalesStore();
    const italian = {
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
    } as const;
    store.capabilities = [
        { ...italian, apps: [store.ownApp] },
        {
            ...italian,
            apps: [store.ownApp],
            tag: 'ar',
            baseLanguage: 'ar',
            name: 'Arabic',
            nativeName: 'العربية',
            direction: 'rtl',
            entryCount: 0
        }
    ];
    vi.spyOn(store, 'fetchApps').mockResolvedValue(undefined);
    vi.spyOn(store, 'fetchLanguages').mockResolvedValue(undefined);
    vi.spyOn(store, 'fetchAllEntries').mockImplementation((tag) =>
        Promise.resolve(
            tag === 'it'
                ? [
                      {
                          id: 'entry-1',
                          locale: 'it',
                          app: store.ownApp,
                          key: 'generic.hello',
                          value: 'Ciao',
                          etag: '"0."'
                      }
                  ]
                : []
        )
    );
    vi.spyOn(store, 'fetchApiDictionary').mockResolvedValue({});
    vi.spyOn(store, 'fetchBundledDictionary').mockImplementation((tag) =>
        Promise.resolve<Record<string, string>>(
            tag === 'ar' ? { 'generic.hello': 'مرحبا' } : { 'generic.two words': 'Due parole' }
        )
    );
    const wrapper = mount(LocalesDictionary, {
        attachTo: document.body,
        global: { plugins: [router, vuetify, i18n] }
    });
    return flushPromises().then(() => wrapper);
};

/** The input of one cell. */
const cellInput = (
    wrapper: Awaited<ReturnType<typeof openTwoLanguages>>,
    tag: string,
    key: string
) =>
    wrapper.get<HTMLInputElement>(
        `[data-test=dictionary-cell][data-key="${key}"] input[lang=${tag}]`
    );

/** The element that names a cell's input. */
const nameOf = (input: { attributes: (name: string) => string | undefined }) =>
    document.querySelector(`[id="${input.attributes('aria-labelledby') ?? ''}"]`);

/** A cell read by the column it stands in, for the cases that must not depend on `lang`. */
const inputAt = (
    wrapper: Awaited<ReturnType<typeof openTwoLanguages>>,
    key: string,
    column: number
) =>
    wrapper.findAll<HTMLInputElement>(`[data-test=dictionary-cell][data-key="${key}"] input`)[
        column
    ];

describe('LocalesDictionary — the language of each text', () => {
    it.each([
        ['cell-label', 'generic.hello', 0, { language: 'Italiano' }],
        ['cell-label-baseline', 'generic.hello', 1, { language: 'العربية', baseline: 'مرحبا' }],
        ['cell-label-missing', 'generic.two words', 1, { language: 'العربية' }]
    ] as const)(
        'names a cell by its state, outside the mark: %s',
        async (label, key, column, said) => {
            const wrapper = await openTwoLanguages();

            const input = inputAt(wrapper, key, column);
            const name = nameOf(input);

            expect(input.attributes('aria-label')).toBeUndefined();
            expect(name?.textContent.replaceAll(/\s+/g, ' ').trim()).toBe(
                i18n.global.t(`locales-dictionary-page.${label}`, { key, ...said })
            );
            expect(name?.closest('[lang]')).toBe(document.documentElement);
            expect(document.documentElement.lang).toBe('en');
            wrapper.unmount();
        }
    );

    it('marks the shipped word inside the name', async () => {
        const wrapper = await openTwoLanguages();

        const name = nameOf(inputAt(wrapper, 'generic.hello', 1));

        expect(name?.querySelector('[lang=ar]')?.textContent).toBe('مرحبا');
        wrapper.unmount();
    });

    it('marks each field with the language of its column', async () => {
        const wrapper = await openTwoLanguages();

        expect(inputAt(wrapper, 'generic.hello', 0).attributes('lang')).toBe('it');
        expect(inputAt(wrapper, 'generic.hello', 1).attributes('lang')).toBe('ar');
        expect(cellInput(wrapper, 'ar', 'generic.hello').attributes('dir')).toBe('rtl');
        wrapper.unmount();
    });

    it('points to one element for a key with a space', async () => {
        const wrapper = await openTwoLanguages();

        const input = inputAt(wrapper, 'generic.two words', 0);

        expect(input.attributes('aria-labelledby')).not.toContain(' ');
        expect(nameOf(input)).not.toBeNull();
        wrapper.unmount();
    });

    it("marks the language's own name in the column title", async () => {
        const wrapper = await openTwoLanguages();

        const name = wrapper.get('thead [lang=it]');

        expect(name.text()).toBe('Italiano');
        expect(name.element.parentElement?.textContent.replaceAll(/\s+/g, ' ').trim()).toBe(
            'Italiano (it)'
        );
        wrapper.unmount();
    });
});

/** Types 'Salve' over 'Ciao' and leaves; the save is refused and `stored` is what holds. */
const refused = async (stored: string) => {
    const { mounted, edit } = openBoard();
    edit.mockRejectedValue(aProblem(412, []));
    const store = useLocalesStore();
    vi.spyOn(store, 'fetchEntry').mockResolvedValue({
        id: 'entry-1',
        locale: 'it',
        app: store.ownApp,
        key: 'generic.hello',
        value: stored,
        etag: '"7."'
    });
    const wrapper = await mounted;
    const input = wrapper.get('[data-test=dictionary-cell] input');
    await input.setValue('Salve');
    await input.trigger('blur');
    await flushPromises();
    return wrapper;
};

describe("LocalesDictionary — a colleague's word under the cell", () => {
    it("marks the colleague's word", async () => {
        const wrapper = await refused('Salute');

        const cell = wrapper.get('[data-test=dictionary-cell]');

        expect(cell.get('bdi[lang=it]').text()).toBe('Salute');
        expect(cell.get('.v-messages__message').text()).toBe(
            i18n.global.t('locales-dictionary-page.error-changed-by-other', { value: 'Salute' })
        );
        wrapper.unmount();
    });

    it('quotes nothing when the colleague cleared the word', async () => {
        const wrapper = await refused('');

        const cell = wrapper.get('[data-test=dictionary-cell]');

        expect(cell.get('.v-messages__message').text()).toBe(
            i18n.global.t('locales-dictionary-page.error-emptied-by-other')
        );
        expect(cell.find('bdi').exists()).toBe(false);
        wrapper.unmount();
    });
});
