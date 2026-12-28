/**
 * @module
 * The languages board reads the server's `actions` flags: each control is shown exactly when its
 * flag is true, and switching a language on or off is its own call, never chained into a delete.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import LocalesList from '../views/LocalesList.vue';
import LanguageFormDialog from '../components/LanguageFormDialog.vue';
import { useLocalesStore } from '../store.ts';
import { useDialogStore } from '@/ui/dialog.ts';
import { i18n, loadLocale } from '@/i18n';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { LanguageActions, Language } from '@types';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';

wireModulesIntoCore();

/**
 * A registered language with the given flags.
 *
 * @param tag - The language tag.
 * @param active - Whether it is switched on.
 * @param actions - The flags the server would send.
 */
const language = (tag: string, active: boolean, actions: Partial<LanguageActions>): Language => ({
    tag,
    baseLanguage: tag.slice(0, 2),
    name: tag,
    nativeName: tag,
    direction: 'ltr',
    active,
    apps: ['frontend'],
    source: 'dynamic',
    entryCount: 0,
    revision: 0,
    actions: { update: false, activate: false, deactivate: false, delete: false, ...actions }
});

/** The real route tree, so the links in the board resolve. */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Mounts the board over the given manifest, with the store's network calls stubbed.
 *
 * @param rows - The manifest rows.
 * @returns The wrapper and the store.
 */
const mountBoard = async (rows: Language[]) => {
    const store = useLocalesStore();
    store.capabilities = rows;
    vi.spyOn(store, 'fetchLanguages').mockResolvedValue(undefined);
    vi.spyOn(store, 'fetchApps').mockResolvedValue(undefined);
    const wrapper = mount(LocalesList, { global: { plugins: [router, vuetify, i18n] } });
    await flushPromises();
    return { wrapper, store };
};

/** The control with this hook inside one language's row. */
const control = (
    wrapper: Awaited<ReturnType<typeof mountBoard>>['wrapper'],
    tag: string,
    hook: string
) => wrapper.find(`[data-language=${tag}] [data-test=${hook}]`);

beforeEach(() => {
    setActivePinia(createPinia());
    return loadLocale('en');
});

describe('the row controls follow the server flags', () => {
    it('shows exactly the controls whose flag is true', async () => {
        const { wrapper } = await mountBoard([
            language('es', true, { update: true, deactivate: true }),
            language('fr', false, { update: true, activate: true, delete: true }),
            language('en', true, {})
        ]);

        expect(control(wrapper, 'es', 'row-edit').exists()).toBe(true);
        expect(control(wrapper, 'es', 'row-deactivate').exists()).toBe(true);
        expect(control(wrapper, 'es', 'row-activate').exists()).toBe(false);
        expect(control(wrapper, 'es', 'row-delete').exists()).toBe(false);

        expect(control(wrapper, 'fr', 'row-activate').exists()).toBe(true);
        expect(control(wrapper, 'fr', 'row-delete').exists()).toBe(true);
        expect(control(wrapper, 'fr', 'row-deactivate').exists()).toBe(false);

        expect(control(wrapper, 'en', 'row-edit').exists()).toBe(false);
        expect(control(wrapper, 'en', 'row-delete').exists()).toBe(false);
    });
});

describe("each language's own name", () => {
    it('is marked with its language', async () => {
        const { wrapper } = await mountBoard([
            { ...language('es', true, {}), nativeName: 'Español' }
        ]);

        expect(wrapper.get('[lang=es]').text()).toBe('Español');
    });
});

describe('switching a language', () => {
    it('is one call for the one button pressed, with no delete behind it', async () => {
        const { wrapper, store } = await mountBoard([
            language('es', true, { update: true, deactivate: true })
        ]);
        const deactivate = vi.spyOn(store, 'deactivateLanguage').mockResolvedValue(undefined);
        const remove = vi.spyOn(store, 'removeLanguage').mockResolvedValue(undefined);

        await control(wrapper, 'es', 'row-deactivate').trigger('click');
        await flushPromises();

        expect(deactivate).toHaveBeenCalledExactlyOnceWith('es');
        expect(remove).not.toHaveBeenCalled();
    });

    it('asks before a delete, and deletes the language once the flag allows it', async () => {
        const { wrapper, store } = await mountBoard([
            language('fr', false, { update: true, activate: true, delete: true })
        ]);
        const remove = vi.spyOn(store, 'removeLanguage').mockResolvedValue(undefined);
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);

        await control(wrapper, 'fr', 'row-delete').trigger('click');
        await flushPromises();

        expect(confirm).toHaveBeenCalledOnce();
        expect(remove).toHaveBeenCalledExactlyOnceWith('fr');
    });
});

describe('deleting a live language', () => {
    it('shows Delete on an active row and names that it is live in the confirm', async () => {
        const { wrapper, store } = await mountBoard([
            language('es', true, { update: true, deactivate: true, delete: true })
        ]);
        const remove = vi.spyOn(store, 'removeLanguage').mockResolvedValue(undefined);
        const confirm = vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);

        await control(wrapper, 'es', 'row-delete').trigger('click');
        await flushPromises();

        const [request] = confirm.mock.calls[0] ?? [];
        expect(request?.message).toContain('is live');
        expect(request?.confirmLabel).toBe('Delete language');
        expect(remove).toHaveBeenCalledExactlyOnceWith('es');
    });
});

describe('editing a language', () => {
    it('reads the language by its own URL on open, says it moved on a 412, and re-reads on request', async () => {
        const row = language('es', true, { update: true, deactivate: true });
        const { wrapper, store } = await mountBoard([row]);
        const fetch = vi.spyOn(store, 'fetchLanguage').mockResolvedValue(row);
        vi.spyOn(store, 'editLanguage').mockRejectedValue(
            aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Precondition failed' }])
        );

        await control(wrapper, 'es', 'row-edit').trigger('click');
        await flushPromises();
        expect(fetch).toHaveBeenCalledWith('es');

        const form = document.querySelector<HTMLFormElement>('[data-test=language-form] form');
        form?.dispatchEvent(new Event('submit', { cancelable: true }));
        await flushPromises();
        const reload = document.querySelector<HTMLElement>('[data-test=language-reload-latest]');
        reload?.click();
        await flushPromises();

        expect(reload).not.toBeNull();
        expect(fetch).toHaveBeenCalledTimes(2);
    });
});

/** The dialog's parts live in a teleport, outside the wrapper. */
const inDialog = (test: string) => document.querySelector<HTMLElement>(`[data-test=${test}]`);

const dialogSaveLocked = () => inDialog('language-save')?.hasAttribute('disabled') === true;

const pressSave = async () => {
    document
        .querySelector<HTMLFormElement>('[data-test=language-form] form')
        ?.dispatchEvent(new Event('submit', { cancelable: true }));
    await flushPromises();
};

describe('the language dialog against a colleague', () => {
    const stale = aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Precondition failed' }]);
    const actions = { update: true, deactivate: true };

    beforeEach(() => document.body.replaceChildren());

    it('keeps Save locked after a 412, and shows no warning for the next language', async () => {
        const es = language('es', true, actions);
        const fr = language('fr', true, actions);
        const { wrapper, store } = await mountBoard([es, fr]);
        vi.spyOn(store, 'fetchLanguage').mockImplementation((tag) =>
            Promise.resolve(tag === 'es' ? es : fr)
        );
        vi.spyOn(store, 'editLanguage').mockRejectedValue(stale);

        await control(wrapper, 'es', 'row-edit').trigger('click');
        await flushPromises();
        await pressSave();
        expect(dialogSaveLocked()).toBe(true);

        inDialog('language-cancel')?.click();
        await flushPromises();
        await control(wrapper, 'fr', 'row-edit').trigger('click');
        await flushPromises();
        expect(dialogSaveLocked()).toBe(false);
        expect(inDialog('language-reload-latest')).toBeNull();
    });

    it('locks Save when the language was renamed since the row was read', async () => {
        const row = language('es', true, actions);
        const { wrapper, store } = await mountBoard([row]);
        vi.spyOn(store, 'fetchLanguage').mockResolvedValue({ ...row, name: 'Renamed' });

        await control(wrapper, 'es', 'row-edit').trigger('click');
        await flushPromises();

        expect(dialogSaveLocked()).toBe(true);
        expect(inDialog('language-reload-latest')).not.toBeNull();
    });

    it('keeps Save locked when "Reload latest" fails after a 412', async () => {
        const row = language('es', true, actions);
        const { wrapper, store } = await mountBoard([row]);
        const fetch = vi.spyOn(store, 'fetchLanguage').mockResolvedValue(row);
        vi.spyOn(store, 'editLanguage').mockRejectedValue(stale);

        await control(wrapper, 'es', 'row-edit').trigger('click');
        await flushPromises();
        await pressSave();
        fetch.mockRejectedValue(new Error('down'));
        inDialog('language-reload-latest')?.click();
        await flushPromises();

        expect(dialogSaveLocked()).toBe(true);
        expect(inDialog('language-reload-latest')).not.toBeNull();
    });

    it('sends nothing when the locked form is submitted all the same', async () => {
        const row = language('es', true, actions);
        const { wrapper, store } = await mountBoard([row]);
        vi.spyOn(store, 'fetchLanguage').mockResolvedValue(row);
        const edit = vi.spyOn(store, 'editLanguage').mockRejectedValue(stale);

        await control(wrapper, 'es', 'row-edit').trigger('click');
        await flushPromises();
        await pressSave();
        await pressSave();

        expect(edit).toHaveBeenCalledTimes(1);
    });
});

/**
 * Mounts the board with nothing loaded, the languages read failing once and then answering with
 * one row.
 */
const mountFailing = async () => {
    const store = useLocalesStore();
    const fetchLanguages = vi
        .spyOn(store, 'fetchLanguages')
        .mockRejectedValueOnce(new Error('network down'))
        .mockImplementation(() => {
            store.capabilities = [language('it', true, {})];
            return Promise.resolve(undefined);
        });
    const fetchApps = vi.spyOn(store, 'fetchApps').mockResolvedValue(undefined);
    const wrapper = mount(LocalesList, { global: { plugins: [router, vuetify, i18n] } });
    await flushPromises();
    return { wrapper, fetchLanguages, fetchApps };
};

describe('a failed load', () => {
    it('says the load failed, not "no languages", and reads both again on Retry', async () => {
        const { wrapper, fetchLanguages, fetchApps } = await mountFailing();

        expect(wrapper.find('[data-test=locales-load-failed]').exists()).toBe(true);

        await wrapper.get('[data-test=locales-load-retry]').trigger('click');
        await flushPromises();

        expect(fetchLanguages).toHaveBeenCalledTimes(2);
        expect(fetchApps).toHaveBeenCalledTimes(2);
        expect(wrapper.find('[data-test=locales-load-failed]').exists()).toBe(false);
        expect(wrapper.find('[data-language=it]').exists()).toBe(true);
    });

    it('keeps the rows the store holds when a later languages read fails: toast, no panel', async () => {
        const store = useLocalesStore();
        store.capabilities = [language('it', true, {})];
        vi.spyOn(store, 'fetchLanguages').mockRejectedValue(new Error('network down'));
        vi.spyOn(store, 'fetchApps').mockResolvedValue(undefined);

        const wrapper = mount(LocalesList, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        expect(wrapper.find('[data-test=locales-load-failed]').exists()).toBe(false);
        expect(wrapper.find('[data-language=it]').exists()).toBe(true);
    });

    it('shows no panel when only the apps read fails', async () => {
        const store = useLocalesStore();
        vi.spyOn(store, 'fetchLanguages').mockResolvedValue(undefined);
        vi.spyOn(store, 'fetchApps').mockRejectedValue(new Error('network down'));

        const wrapper = mount(LocalesList, { global: { plugins: [router, vuetify, i18n] } });
        await flushPromises();

        expect(wrapper.find('[data-test=locales-load-failed]').exists()).toBe(false);
    });
});

describe('a write nobody answered reads the languages again', () => {
    const off = language('es', false, { activate: true, delete: true });

    beforeEach(() => document.body.replaceChildren());

    /** The board over one switched-off language; the next read of the languages holds `rows`. */
    const mountBefore = async (rows: Language[]) => {
        const mounted = await mountBoard([off]);
        vi.mocked(mounted.store.fetchLanguages)
            .mockClear()
            .mockImplementation(() => {
                mounted.store.capabilities = rows;
                return Promise.resolve(undefined);
            });
        return mounted;
    };

    it.each([0, 502, 504])('offers Deactivate after an Activate lost to a %i', async (status) => {
        const { wrapper, store } = await mountBefore([language('es', true, { deactivate: true })]);
        vi.spyOn(store, 'activateLanguage').mockRejectedValue(aProblem(status, []));

        await control(wrapper, 'es', 'row-activate').trigger('click');
        await flushPromises();

        expect(control(wrapper, 'es', 'row-deactivate').exists()).toBe(true);
    });

    it('drops the row after a lost Delete', async () => {
        const { wrapper, store } = await mountBefore([]);
        vi.spyOn(store, 'removeLanguage').mockRejectedValue(aProblem(0, []));
        vi.spyOn(useDialogStore(), 'confirm').mockResolvedValue(true);

        await control(wrapper, 'es', 'row-delete').trigger('click');
        await flushPromises();

        expect(wrapper.find('[data-language=es]').exists()).toBe(false);
    });

    it('lists the new language after a lost create, the dialog still open on its error', async () => {
        const { wrapper, store } = await mountBefore([off, language('fr', false, {})]);
        vi.spyOn(store, 'createLanguage').mockRejectedValue(aProblem(0, []));

        await wrapper.get('[data-test=language-create]').trigger('click');
        await flushPromises();
        emitOn(wrapper.findComponent(LanguageFormDialog), 'save', {
            tag: 'fr',
            name: 'French',
            nativeName: 'Français',
            direction: 'ltr',
            active: false
        });
        await flushPromises();

        expect(wrapper.find('[data-language=fr]').exists()).toBe(true);
        expect(wrapper.findComponent(LanguageFormDialog).props('modelValue')).toBe(true);
        expect(inDialog('language-form-error')).not.toBeNull();
    });

    it('reads nothing after a refusal the server answered', async () => {
        const { wrapper, store } = await mountBefore([]);
        vi.spyOn(store, 'activateLanguage').mockRejectedValue(
            aProblem(409, [{ code: 'CONFLICT', message: 'Conflict' }])
        );

        await control(wrapper, 'es', 'row-activate').trigger('click');
        await flushPromises();

        expect(store.fetchLanguages).not.toHaveBeenCalled();
    });
});
