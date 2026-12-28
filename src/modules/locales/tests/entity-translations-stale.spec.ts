/**
 * @module
 * A translations save that was refused as stale, or that nobody answered: the screen reads the rows
 * again and says whether it was stored, may be tried again, or ran into someone else's words.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { defineComponent, h } from 'vue';
import EntityTranslations from '../views/EntityTranslations.vue';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { emitOn } from '../../../../tests/support/unit/mounted-vm.ts';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

/** The store calls the screen makes, as spies the tests can count. */
const store = vi.hoisted(() => ({
    fetchLanguages: vi.fn(),
    fetchEntityTranslations: vi.fn(),
    saveEntityTranslations: vi.fn(),
    /** The manifest the screen reads; empty unless a case fills it. */
    languages: [] as { tag: string; direction: string }[]
}));

vi.mock('vue-router', async (importOriginal) => ({
    ...(await importOriginal<typeof import('vue-router')>()),
    useRoute: () => ({ params: { entityType: 'product', id: 'p1' } })
}));

vi.mock('@/infrastructure/session.ts', () => ({
    useSessionStore: () => ({ can: () => true, isAuth: true })
}));

vi.mock('../store.ts', async () => {
    // Refs, as the real store's `capabilities` and `fallbackLocale` are: the screen reads them via `storeToRefs`.
    const { ref } = await import('vue');
    return {
        useLocalesStore: () => ({
            capabilities: ref(store.languages),
            fallbackLocale: ref('en'),
            ...store
        })
    };
});

/** The tab bar is not under test: an inert stand-in that takes no props. */
const renderEmpty = () => h('div');

const TabsStub = defineComponent({ setup: () => renderEmpty });

beforeEach(() => {
    setActivePinia(createPinia());
    store.languages = [];
    store.fetchLanguages.mockReset().mockResolvedValue([]);
    store.fetchEntityTranslations.mockReset().mockResolvedValue({
        fields: ['name'],
        source: { fields: { name: 'Shoe' }, digest: 'd1' },
        translations: [{ locale: 'it', fields: { name: 'Scarpa' }, outdated: false }]
    });
    store.saveEntityTranslations
        .mockReset()
        .mockRejectedValue(
            aProblem(412, [{ code: 'PRECONDITION_FAILED', message: 'Precondition failed' }])
        );
    return loadLocale('en');
});

describe('EntityTranslations stale save', () => {
    it('warns on a 412 and reloads the rows on request, without resending the save', async () => {
        const wrapper = mount(EntityTranslations, {
            global: {
                plugins: [vuetify, i18n],
                stubs: { TranslationTabs: TabsStub, RouterLink: true }
            }
        });
        await flushPromises();

        await wrapper.get('[data-field=name] textarea:not([readonly])').setValue('Stivale');
        await wrapper.get('[data-test=entity-translations-save]').trigger('click');
        await flushPromises();
        await wrapper.get('[data-test=entity-translations-reload-latest]').trigger('click');
        await flushPromises();

        expect(store.saveEntityTranslations).toHaveBeenCalledTimes(1);
        // Opened, read again after the refusal, then "Reload latest".
        expect(store.fetchEntityTranslations).toHaveBeenCalledTimes(3);
    });
});

/** The rows the server holds in the cases below. */
const rowsOf = (it: Record<string, string>, fr: Record<string, string>) => ({
    fields: ['name', 'description'],
    source: { fields: { name: 'Shoe', description: 'A shoe' }, digest: 'd1' },
    translations: [
        { locale: 'fr', fields: fr, outdated: false },
        { locale: 'it', fields: it, outdated: false }
    ]
});

/** The screen, over the mocked store. */
const mountScreen = () =>
    mount(EntityTranslations, {
        global: {
            plugins: [vuetify, i18n],
            stubs: { TranslationTabs: TabsStub, RouterLink: true }
        }
    });

/** The screen, loaded on two languages, with a save the caller lands itself. */
const openTwoLanguages = () => {
    const write = Promise.withResolvers<undefined>();
    store.fetchEntityTranslations.mockResolvedValue(
        rowsOf(
            { name: 'Scarpa', description: 'Una scarpa' },
            { name: 'Soulier', description: 'Un soulier' }
        )
    );
    store.saveEntityTranslations.mockReset().mockReturnValue(write.promise);
    const wrapper = mountScreen();
    return flushPromises().then(() => ({ wrapper, write }));
};

/** The input of a field in the tab on screen. */
const input = (wrapper: ReturnType<typeof mountScreen>, field: string) =>
    wrapper.get<HTMLTextAreaElement>(`[data-field=${field}] textarea:not([readonly])`);

const save = (wrapper: ReturnType<typeof mountScreen>) =>
    wrapper.get('[data-test=entity-translations-save]').trigger('click').then(flushPromises);

describe('EntityTranslations, after a save', () => {
    it('keeps words typed while it travelled, and takes the stored text for the rest', () =>
        openTwoLanguages().then(({ wrapper, write }) =>
            input(wrapper, 'name')
                .setValue('Stivale')
                .then(() => input(wrapper, 'description').setValue('Alto  '))
                .then(() => save(wrapper))
                .then(() => input(wrapper, 'name').setValue('Stivaletto'))
                .then(() => {
                    // The server trimmed the description.
                    store.fetchEntityTranslations.mockResolvedValue(
                        rowsOf(
                            { name: 'Scarpa', description: 'Una scarpa' },
                            { name: 'Stivale', description: 'Alto' }
                        )
                    );
                    write.resolve(undefined);
                    return flushPromises();
                })
                .then(() => {
                    expect(input(wrapper, 'name').element.value).toBe('Stivaletto');
                    expect(input(wrapper, 'description').element.value).toBe('Alto');
                    store.saveEntityTranslations.mockResolvedValue(undefined);
                    return save(wrapper);
                })
                .then(() => {
                    expect(store.saveEntityTranslations.mock.lastCall?.[2]).toMatchObject({
                        fr: { fields: { name: 'Stivaletto' } }
                    });
                })
        ));

    it('stays on the language tab that was open', () =>
        openTwoLanguages().then(({ wrapper, write }) => {
            emitOn(wrapper.findComponent(TabsStub), 'update:modelValue', 'it');
            return flushPromises()
                .then(() => input(wrapper, 'name').setValue('Stivale'))
                .then(() => save(wrapper))
                .then(() => {
                    write.resolve(undefined);
                    return flushPromises();
                })
                .then(() => {
                    expect(wrapper.findComponent(TabsStub).attributes('modelvalue')).toBe('it');
                });
        }));
});

/** The two languages as the server first holds them. */
const IT = { name: 'Scarpa', description: 'Una scarpa' };

const FR = { name: 'Soulier', description: 'Un soulier' };

/** Moves the server's rows. */
const holds = (it: Record<string, string>, fr: Record<string, string>) =>
    store.fetchEntityTranslations.mockResolvedValue(rowsOf(it, fr));

/** The screen, loaded on {@link IT} and {@link FR}. */
const openOnServer = () => {
    holds(IT, FR);
    const wrapper = mountScreen();
    return flushPromises().then(() => ({ wrapper }));
};

/** The next saves are answered with `status` (`0`: no answer), after `lands` ran. */
const answers = (status: number, lands: () => unknown = () => undefined) =>
    store.saveEntityTranslations.mockImplementation(() => {
        lands();
        // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- the API's error ENVELOPE is this client's rejection contract
        return Promise.reject(aProblem(status, []));
    });

const errorText = (wrapper: ReturnType<typeof mountScreen>) =>
    wrapper.find('[data-test=entity-translations-save-error]').exists()
        ? wrapper.get('[data-test=entity-translations-save-error]').text()
        : '';

const saveLocked = (wrapper: ReturnType<typeof mountScreen>) =>
    wrapper.get('[data-test=entity-translations-save]').attributes('disabled') !== undefined;

const reload = (wrapper: ReturnType<typeof mountScreen>) =>
    wrapper.find('[data-test=entity-translations-reload-latest]');

const told = () => useNotificationsStore().history.map(({ message }) => message);

describe('EntityTranslations, a save that may or may not have been stored', () => {
    it.each([0, 412, 502, 504])(
        'tells a save as saved when it was stored and answered %i',
        (status) =>
            openOnServer().then(({ wrapper }) => {
                answers(status, () => holds(IT, { ...FR, name: 'Botte' }));
                return input(wrapper, 'name')
                    .setValue('Botte')
                    .then(() => save(wrapper))
                    .then(() => {
                        expect(told()).toContain(
                            i18n.global.t('entity-translations-page.success-save')
                        );
                        expect(errorText(wrapper)).toBe('');
                        expect(reload(wrapper).exists()).toBe(false);
                        expect(saveLocked(wrapper)).toBe(false);
                    });
            })
    );

    it('asks to try again on a 412 when no row moved, and sends the next press', () =>
        openOnServer().then(({ wrapper }) => {
            answers(412);
            return input(wrapper, 'name')
                .setValue('Botte')
                .then(() => save(wrapper))
                .then(() => {
                    expect(errorText(wrapper)).toContain(i18n.global.t('generic.error-save-again'));
                    expect(input(wrapper, 'name').element.value).toBe('Botte');
                    return save(wrapper);
                })
                .then(() => {
                    expect(store.saveEntityTranslations).toHaveBeenCalledTimes(2);
                });
        }));

    it('locks Save when a colleague changed another language, until "Reload latest"', () =>
        openOnServer().then(({ wrapper }) => {
            answers(412, () => holds({ ...IT, name: 'Stivale' }, FR));
            return input(wrapper, 'name')
                .setValue('Botte')
                .then(() => save(wrapper))
                .then(() => {
                    expect(errorText(wrapper)).toContain(
                        i18n.global.t('generic.error-stale-record')
                    );
                    expect(saveLocked(wrapper)).toBe(true);
                    expect(input(wrapper, 'name').element.value).toBe('Botte');
                    return reload(wrapper).trigger('click').then(flushPromises);
                })
                .then(() => {
                    expect(input(wrapper, 'name').element.value).toBe('Soulier');
                    expect(saveLocked(wrapper)).toBe(false);
                    expect(errorText(wrapper)).toBe('');
                });
        }));

    it('keeps words typed before a stored save was found lost, and sends them next', () => {
        const write = Promise.withResolvers<never>();
        return openOnServer().then(({ wrapper }) => {
            store.saveEntityTranslations.mockReturnValue(write.promise);
            return input(wrapper, 'name')
                .setValue('Botte')
                .then(() => save(wrapper))
                .then(() => input(wrapper, 'name').setValue('Bottine'))
                .then(() => {
                    holds(IT, { ...FR, name: 'Botte' });
                    write.reject(aProblem(0, []));
                    return flushPromises();
                })
                .then(() => {
                    expect(input(wrapper, 'name').element.value).toBe('Bottine');
                    expect(saveLocked(wrapper)).toBe(false);
                    return save(wrapper);
                })
                .then(() => {
                    expect(store.saveEntityTranslations).toHaveBeenCalledTimes(2);
                });
        });
    });

    it('still knows its own first press when the read ran before that write landed', () =>
        openOnServer().then(({ wrapper }) => {
            answers(0);
            return input(wrapper, 'name')
                .setValue('Botte')
                .then(() => save(wrapper))
                .then(() => input(wrapper, 'name').setValue('Bottine'))
                .then(() => {
                    // The first write lands now, so the second press is refused as stale.
                    answers(412, () => holds(IT, { ...FR, name: 'Botte' }));
                    return save(wrapper);
                })
                .then(() => {
                    expect(errorText(wrapper)).toContain(i18n.global.t('generic.error-save-again'));
                    expect(input(wrapper, 'name').element.value).toBe('Bottine');
                    expect(saveLocked(wrapper)).toBe(false);
                });
        }));

    it('locks Save on a colleague’s row even when the languages could not be read', () =>
        openOnServer().then(({ wrapper }) => {
            answers(412, () => {
                holds({ ...IT, name: 'Stivale' }, FR);
                store.fetchLanguages.mockRejectedValue(new Error('down'));
            });
            return input(wrapper, 'name')
                .setValue('Botte')
                .then(() => save(wrapper))
                .then(() => {
                    expect(saveLocked(wrapper)).toBe(true);
                });
        }));
});

/** The screen, loaded on the one Italian translation of {@link store}'s default answer. */
const openOneLanguage = () => {
    const wrapper = mountScreen();
    return flushPromises().then(() => wrapper);
};

describe('EntityTranslations, the language of each text', () => {
    it("marks a translation's field with its tab's language", () =>
        openOneLanguage().then((wrapper) => {
            expect(input(wrapper, 'name').attributes('lang')).toBe('it');
        }));

    it('marks the original text and not its label', () =>
        openOneLanguage().then((wrapper) => {
            const original = wrapper.get('[data-test=entity-translation-source][data-field=name]');

            expect(original.text()).toBe('Original name: Shoe');
            expect(original.get('bdi[lang=en]').text()).toBe('Shoe');
            expect(original.get('span').element.closest('bdi, [lang]')).toBeNull();
            expect(original.attributes('lang')).toBeUndefined();
        }));

    it('writes a right-to-left language from the right', () => {
        store.languages = [{ tag: 'it', direction: 'rtl' }];
        return openOneLanguage().then((wrapper) => {
            expect(input(wrapper, 'name').attributes('dir')).toBe('rtl');
        });
    });
});
