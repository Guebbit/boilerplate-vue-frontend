/**
 * @module
 * The entries screen: a failed read (with no rows of this search it says the load failed and
 * offers Retry instead of "no entries yet"; the rows of the last search are not shown), its
 * inline value saves (one write per row at a time, a draft only while it differs from what is
 * stored, nothing left behind by a delete or a replace import), and the language's count and
 * revision above the words, which follow each write.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import type { Ref } from 'vue';
import { focusManager } from '@tanstack/vue-query';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useSessionStore, type SessionViewer } from '@/infrastructure/session.ts';
import { asStub } from '../../../../tests/support/stub.ts';
import {
    createLocaleEntry,
    deleteLocaleEntry,
    getLocale,
    listLocaleEntries,
    replaceLocaleEntries,
    replaceLocaleEntry
} from '@api';
import { aProblem } from '../../../../tests/support/unit/fixtures.ts';
import { refreshRunningLocale } from '@/infrastructure/locale-overrides.ts';
import { downloadBlob } from '@guebbit/js-toolkit';
import LocaleEntries from '../views/LocaleEntries.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { collectModuleRoutes } from '@/kernel/registry';
import { enabledModules } from '@/modules';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import { queryClient } from '@/infrastructure/query-client.ts';

wireModulesIntoCore();

/**
 * One page holding the given number of entries.
 *
 * @param count - How many rows the server lists.
 */
const pageOf = (count: number) =>
    Promise.resolve({
        items: Array.from({ length: count }, (_, index) => ({
            id: `entry-${String(index)}`,
            locale: 'it',
            app: 'demo-fe',
            key: `generic.key-${String(index)}`,
            value: 'Valore',
            etag: '"0."'
        })),
        meta: { page: 1, pageSize: 10, totalItems: count, totalPages: 1 }
    });

/**
 * What the screen handed the leave guard, captured from the mocked composable: the three the page
 * decides (is there unsaved text, is the viewer signed in, the commit step).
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
 * The question of a delete is answered yes; the dialog host is not mounted here.
 */
vi.mock('@/ui/dialog.ts', () => ({
    useDialogStore: () => ({ confirm: () => Promise.resolve(true) })
}));

/**
 * Only what a write asks of the running app is observed, not what it does.
 */
vi.mock('@/infrastructure/locale-overrides.ts', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    refreshRunningLocale: vi.fn(() => Promise.resolve())
}));

/** `downloadBlob` saves through a throwaway link, which jsdom cannot do; what it is handed matters. */
vi.mock('@guebbit/js-toolkit', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@guebbit/js-toolkit')>()),
    downloadBlob: vi.fn()
}));

vi.mock('@api', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    listLocaleEntries: vi.fn(),
    createLocaleEntry: vi.fn(),
    replaceLocaleEntry: vi.fn(),
    deleteLocaleEntry: vi.fn(() => Promise.resolve()),
    replaceLocaleEntries: vi.fn(),
    listAppLocaleEntries: vi.fn(),
    listLocales: vi.fn(() => Promise.resolve({ locales: [], default: 'en', fallback: 'en' })),
    listLocaleApps: vi.fn(() => Promise.resolve({ apps: [] })),
    getLocale: vi.fn(() =>
        Promise.resolve({
            id: 'language-it',
            tag: 'it',
            baseLanguage: 'it',
            name: 'Italian',
            nativeName: 'Italiano',
            direction: 'ltr',
            active: true,
            apps: ['demo-fe'],
            source: 'dynamic',
            entryCount: 0,
            revision: 1,
            actions: { update: true, activate: false, deactivate: true, delete: false }
        })
    )
}));

/**
 * The real route tree, so the screen's links resolve.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/**
 * Opens the entries page of Italian and waits for the first read to settle.
 */
const openEntries = () =>
    router
        .push('/en/locales/it')
        .then(() =>
            mount(LocaleEntries, {
                global: { plugins: [router, vuetify, i18n], stubs: { RouterLink: true } }
            })
        )
        .then((wrapper) => flushPromises().then(() => wrapper));

beforeEach(() => {
    vi.clearAllMocks();
    setActivePinia(createPinia());
    vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(0));
    return loadLocale('en');
});

describe('LocaleEntries failed load', () => {
    it('says the load failed, not "no entries yet", when the first read fails', () => {
        vi.mocked(listLocaleEntries).mockRejectedValue(new Error('network down'));

        return openEntries().then((wrapper) => {
            expect(wrapper.find('[data-test=entries-load-failed]').exists()).toBe(true);
            expect(wrapper.find('[data-test=entries-empty]').exists()).toBe(false);
        });
    });

    it('reads again when Retry is pressed, and lists what it gets', () => {
        vi.mocked(listLocaleEntries).mockRejectedValueOnce(new Error('network down'));
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));

        return openEntries()
            .then((wrapper) => {
                vi.mocked(listLocaleEntries).mockClear();
                return wrapper
                    .get('[data-test=entries-load-retry]')
                    .trigger('click')
                    .then(flushPromises)
                    .then(() => wrapper);
            })
            .then((wrapper) => {
                expect(listLocaleEntries).toHaveBeenCalledTimes(1);
                expect(wrapper.find('[data-test=entries-load-failed]').exists()).toBe(false);
                expect(wrapper.findAll('[data-test=entry-value-field]')).toHaveLength(1);
            });
    });

    it('shows no rows of the last search when a new one fails', () => {
        queryClient.clear();
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));

        return openEntries()
            .then((wrapper) => {
                vi.mocked(listLocaleEntries).mockClear();
                vi.mocked(listLocaleEntries).mockRejectedValue(new Error('network down'));
                // A changed text filter is a new query, so the submit searches again.
                return wrapper
                    .get('[data-test=entries-filter-text] input')
                    .setValue('ciao')
                    .then(() => wrapper.get('form').trigger('submit'))
                    .then(flushPromises)
                    .then(() => wrapper);
            })
            .then((wrapper) => {
                expect(listLocaleEntries).toHaveBeenCalledTimes(1);
                expect(wrapper.find('[data-test=entries-load-failed]').exists()).toBe(true);
                expect(wrapper.findAll('[data-test=entry-value-field]')).toHaveLength(0);
            });
    });
});

/**
 * One row of a page, as the server lists it.
 */
const rowOf = (id: string, app: string, key: string, value = 'Valore') => ({
    id,
    locale: 'it',
    app,
    key,
    value,
    etag: '"0."'
});

/**
 * A page holding the given rows.
 */
const pageWith = (...items: ReturnType<typeof rowOf>[]) =>
    Promise.resolve({
        items,
        meta: { page: 1, pageSize: 10, totalItems: items.length, totalPages: 1 }
    });

/**
 * A write that answers when the test says so.
 */
const held = <T>() => Promise.withResolvers<T>();

/**
 * Types into the first value field and leaves it.
 */
const typeInto = (wrapper: Awaited<ReturnType<typeof openEntries>>, text: string) => {
    const field = wrapper.findAll('[data-test=entry-value-field] input')[0];
    return field
        .setValue(text)
        .then(() => field.trigger('blur'))
        .then(flushPromises);
};

/**
 * Types into the nth value field and stays in it.
 */
const typeWithoutLeaving = (
    wrapper: Awaited<ReturnType<typeof openEntries>>,
    index: number,
    text: string
) => wrapper.findAll('[data-test=entry-value-field] input')[index].setValue(text);

/**
 * What the nth value field shows.
 */
const shown = (wrapper: Awaited<ReturnType<typeof openEntries>>, index: number) =>
    wrapper.findAll<HTMLInputElement>('[data-test=entry-value-field] input')[index].element.value;

/**
 * The answer a write of `value` gets.
 */
const savedAs = (value: string, id = 'entry-0') => rowOf(id, 'demo-fe', 'generic.key-0', value);

/**
 * Three rows: two of the imported app, one of another.
 */
const openThree = () => {
    vi.mocked(listLocaleEntries).mockImplementation(() =>
        pageWith(
            rowOf('entry-0', 'demo-fe', 'generic.key-0'),
            rowOf('entry-1', 'demo-fe', 'generic.key-1'),
            rowOf('entry-2', 'other-app', 'generic.key-1')
        )
    );
    vi.mocked(replaceLocaleEntries).mockResolvedValue({
        created: 0,
        updated: 0,
        removed: 1,
        revision: 2
    });
    return openEntries().then((wrapper) =>
        typeWithoutLeaving(wrapper, 0, 'Zero')
            .then(() => typeWithoutLeaving(wrapper, 1, 'Uno'))
            .then(() => typeWithoutLeaving(wrapper, 2, 'Due'))
            .then(() => wrapper)
    );
};

describe('LocaleEntries inline saves', () => {
    it('writes a text typed back while the newer one saves, after it', () => {
        const first = held<ReturnType<typeof rowOf>>();
        vi.mocked(replaceLocaleEntry).mockReturnValueOnce(first.promise);
        vi.mocked(replaceLocaleEntry).mockImplementation((_tag, _app, id, body) =>
            Promise.resolve(savedAs(body.value, id))
        );
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));

        return openEntries().then((wrapper) =>
            typeInto(wrapper, 'Nuovo')
                // The stored text is still 'Valore': typed back, it looks unchanged.
                .then(() => typeInto(wrapper, 'Valore'))
                .then(() => {
                    expect(replaceLocaleEntry).toHaveBeenCalledOnce();
                    first.resolve(savedAs('Nuovo'));
                    return flushPromises();
                })
                .then(() => {
                    expect(
                        vi.mocked(replaceLocaleEntry).mock.calls.map((call) => call[3].value)
                    ).toEqual(['Nuovo', 'Valore']);
                })
        );
    });

    it('leaves no draft behind a deleted row', () => {
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));

        return openEntries().then((wrapper) =>
            typeWithoutLeaving(wrapper, 0, 'Mai salvato')
                .then(() => wrapper.get('[data-test=entry-delete]').trigger('click'))
                .then(flushPromises)
                .then(() => {
                    expect(deleteLocaleEntry).toHaveBeenCalledOnce();
                    expect(shown(wrapper, 0)).toBe('Valore');
                })
        );
    });

    describe('a replace import', () => {
        it('drops the drafts of the rows it removed, and only those of its own app', () =>
            openThree().then((wrapper) => {
                (wrapper.getComponent({ name: 'EntriesImportDialog' }) as VueWrapper).vm.$emit(
                    'import',
                    {
                        mode: 'replace',
                        app: 'demo-fe',
                        entries: [{ key: 'generic.key-0', value: 'Zero' }]
                    }
                );
                return flushPromises().then(() => {
                    expect(replaceLocaleEntries).toHaveBeenCalledOnce();
                    expect(shown(wrapper, 0)).toBe('Zero');
                    expect(shown(wrapper, 1)).toBe('Valore');
                    expect(shown(wrapper, 2)).toBe('Due');
                });
            }));

        it('keeps every draft on a merge, which removes nothing', () =>
            openThree().then((wrapper) => {
                vi.mocked(replaceLocaleEntries).mockClear();
                (wrapper.getComponent({ name: 'EntriesImportDialog' }) as VueWrapper).vm.$emit(
                    'import',
                    {
                        mode: 'merge',
                        app: 'demo-fe',
                        entries: [{ key: 'generic.key-0', value: 'Zero' }]
                    }
                );
                return flushPromises().then(() => {
                    expect(shown(wrapper, 1)).toBe('Uno');
                });
            }));
    });

    it('writes a waiting save under the entry language after the page was left', () => {
        const first = held<ReturnType<typeof rowOf>>();
        vi.mocked(replaceLocaleEntry).mockReturnValueOnce(first.promise);
        vi.mocked(replaceLocaleEntry).mockImplementation((_tag, _app, id, body) =>
            Promise.resolve(savedAs(body.value, id))
        );
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));

        return openEntries().then((wrapper) =>
            typeInto(wrapper, 'Uno')
                .then(() => typeInto(wrapper, 'Due'))
                .then(() => {
                    wrapper.unmount();
                    return router.push('/en/locales');
                })
                .then(() => {
                    vi.mocked(refreshRunningLocale).mockClear();
                    first.resolve(savedAs('Uno'));
                    return flushPromises();
                })
                .then(() => {
                    expect(vi.mocked(replaceLocaleEntry).mock.calls.map((call) => call[0])).toEqual(
                        ['it', 'it']
                    );
                    // One refresh per save, both of the entry's own language.
                    expect(
                        vi.mocked(refreshRunningLocale).mock.calls.map((call) => call[0])
                    ).toEqual(['it', 'it']);
                })
        );
    });

    it('saves a row that left the page from the answer of its last save', () => {
        const first = held<ReturnType<typeof rowOf>>();
        vi.mocked(replaceLocaleEntry).mockReturnValueOnce(first.promise);
        vi.mocked(replaceLocaleEntry).mockImplementation((_tag, _app, id, body) =>
            Promise.resolve(savedAs(body.value, id))
        );
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));

        return openEntries().then((wrapper) =>
            typeInto(wrapper, 'Uno')
                .then(() => typeInto(wrapper, 'Valore'))
                .then(() => {
                    // The row leaves the page while its second save waits.
                    vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(0));
                    return wrapper
                        .get('[data-test=entries-filter-text] input')
                        .setValue('altro')
                        .then(() => wrapper.get('form').trigger('submit'))
                        .then(flushPromises);
                })
                .then(() => {
                    first.resolve(savedAs('Uno'));
                    return flushPromises();
                })
                .then(() => {
                    // 'Valore' is the original text, yet it differs from what the first save stored.
                    expect(
                        vi.mocked(replaceLocaleEntry).mock.calls.map((call) => call[3].value)
                    ).toEqual(['Uno', 'Valore']);
                })
        );
    });
});

/** The text the guard tests type. */
const TYPED = 'Nuovo';

/** Opens the page attached to the document, so a blur and a focus are real. */
const openAttached = () => {
    vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));
    return router
        .push('/en/locales/it')
        .then(() =>
            mount(LocaleEntries, {
                attachTo: document.body,
                global: { plugins: [router, vuetify, i18n], stubs: { RouterLink: true } }
            })
        )
        .then((wrapper) => flushPromises().then(() => wrapper));
};

/** Types into the first value field and keeps the focus in it. */
const typeAndStay = (wrapper: Awaited<ReturnType<typeof openAttached>>) => {
    const input = wrapper.get<HTMLInputElement>('[data-test=entry-value-field] input');
    input.element.focus();
    return input.setValue(TYPED);
};

describe('LocaleEntries leave guard', () => {
    beforeEach(() => {
        useSessionStore().setViewer(asStub<SessionViewer>({ id: 'ada' }));
    });

    it('holds nothing before a key is typed, and everything typed after', () =>
        openAttached().then((wrapper) => {
            expect(guard.hasUnsaved?.value).toBe(false);

            return typeAndStay(wrapper).then(() => {
                expect(guard.hasUnsaved?.value).toBe(true);
                wrapper.unmount();
            });
        }));

    it('saves the field being typed in when the leave commits, and asks about nothing', () => {
        vi.mocked(replaceLocaleEntry).mockImplementation((_tag, _app, id, body) =>
            Promise.resolve(savedAs(body.value, id))
        );

        return openAttached().then((wrapper) =>
            typeAndStay(wrapper).then(() => {
                const stillUnsaved = guard.commit?.();

                expect(stillUnsaved).toBe(false);
                expect(replaceLocaleEntry).toHaveBeenCalledOnce();
                wrapper.unmount();
            })
        );
    });

    it('asks about a row whose save failed, and keeps its text', () => {
        vi.mocked(replaceLocaleEntry).mockRejectedValue(new Error('refused'));

        return openAttached().then((wrapper) =>
            typeAndStay(wrapper)
                .then(() => {
                    guard.commit?.();
                    return flushPromises();
                })
                .then(() => {
                    expect(guard.commit?.()).toBe(true);
                    expect(guard.hasUnsaved?.value).toBe(true);
                    wrapper.unmount();
                })
        );
    });

    it('says in one toast which row could not be saved when the page was left first', () => {
        const write = held<ReturnType<typeof rowOf>>();
        vi.mocked(replaceLocaleEntry).mockReturnValueOnce(write.promise);

        return openAttached().then((wrapper) =>
            typeAndStay(wrapper)
                .then(() => {
                    guard.commit?.();
                    wrapper.unmount();
                    write.reject(new Error('refused'));
                    return flushPromises();
                })
                .then(() => {
                    expect(useNotificationsStore().messages.map((entry) => entry.message)).toEqual([
                        'generic.key-0 could not be saved.'
                    ]);
                })
        );
    });

    it('says nothing to another person who signed in meanwhile', () => {
        const write = held<ReturnType<typeof rowOf>>();
        vi.mocked(replaceLocaleEntry).mockReturnValueOnce(write.promise);

        return openAttached().then((wrapper) =>
            typeAndStay(wrapper)
                .then(() => {
                    guard.commit?.();
                    wrapper.unmount();
                    useSessionStore().setViewer(asStub<SessionViewer>({ id: 'grace' }));
                    write.reject(new Error('refused'));
                    return flushPromises();
                })
                .then(() => {
                    expect(useNotificationsStore().messages).toEqual([]);
                })
        );
    });
});

/** The files an export saved, each name with its parsed content, in name order. */
const exported = () =>
    Promise.all(
        vi
            .mocked(downloadBlob)
            .mock.calls.map(([blob, name]) =>
                (blob as Blob)
                    .text()
                    .then((text) => ({ name, content: JSON.parse(text) as unknown }))
            )
    ).then((files) => files.toSorted((a, b) => a.name.localeCompare(b.name)));

/** Presses Export and waits for every page to be read. */
const pressExport = () =>
    openEntries().then((wrapper) =>
        wrapper.get('[data-test=entries-export]').trigger('click').then(flushPromises)
    );

/**
 * A file is imported into one app, so it holds one app's words: the same key in two apps is two
 * unrelated strings.
 */
describe('LocaleEntries — export', () => {
    it('saves one file per app, so a shared key keeps both texts', () => {
        vi.mocked(listLocaleEntries).mockImplementation(() =>
            pageWith(
                rowOf('entry-1', 'demo-fe', 'generic.save', 'Salva'),
                rowOf('entry-2', 'demo-be', 'generic.save', 'Registra')
            )
        );

        return pressExport()
            .then(exported)
            .then((files) => {
                expect(files).toEqual([
                    { name: 'it.demo-be.json', content: { generic: { save: 'Registra' } } },
                    { name: 'it.demo-fe.json', content: { generic: { save: 'Salva' } } }
                ]);
            });
    });

    it('saves one empty file for a language with no rows', () =>
        pressExport()
            .then(exported)
            .then((files) => {
                expect(files).toEqual([{ name: 'it.json', content: {} }]);
            }));
});

/** Presses Search and waits for what it asks. */
const submit = (wrapper: Awaited<ReturnType<typeof openEntries>>) =>
    wrapper
        .get('form')
        .trigger('submit')
        .then(() => flushPromises());

describe('LocaleEntries — asking the server every time', () => {
    beforeEach(() => {
        queryClient.clear();
    });

    it('asks again for a Search that changed nothing', async () => {
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));
        const wrapper = await openEntries();
        await wrapper.get('[data-test=entries-filter-text] input').setValue('ciao');
        await submit(wrapper);
        const before = vi.mocked(listLocaleEntries).mock.calls.length;

        await submit(wrapper);

        expect(listLocaleEntries).toHaveBeenCalledTimes(before + 1);
    });

    it('asks again for a page already seen', async () => {
        vi.mocked(listLocaleEntries).mockImplementation(() =>
            pageOf(1).then((page) => ({
                ...page,
                meta: { page: 1, pageSize: 10, totalItems: 20, totalPages: 2 }
            }))
        );
        const wrapper = await openEntries();
        const toPageTwo = () =>
            wrapper
                .findAll('[data-test=pagination] button')
                .find((button) => button.text() === '2')
                ?.trigger('click')
                .then(() => flushPromises());
        await toPageTwo();
        await submit(wrapper);
        const before = vi.mocked(listLocaleEntries).mock.calls.length;

        await toPageTwo();

        expect(listLocaleEntries).toHaveBeenCalledTimes(before + 1);
        expect(vi.mocked(listLocaleEntries).mock.lastCall?.[1]).toMatchObject({ page: 2 });
    });

    it('asks again when the page is opened again', async () => {
        const first = await openEntries();
        first.unmount();
        const before = vi.mocked(listLocaleEntries).mock.calls.length;

        await openEntries();

        expect(listLocaleEntries).toHaveBeenCalledTimes(before + 1);
    });

    it('asks again when the tab is come back to, keeping the text being typed', async () => {
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));
        const wrapper = await openEntries();
        await typeWithoutLeaving(wrapper, 0, 'Scritto a meta');
        const before = vi.mocked(listLocaleEntries).mock.calls.length;

        // The running app mounts the client (`VueQueryPlugin`), which is what hears the focus.
        queryClient.mount();
        focusManager.setFocused(false);
        focusManager.setFocused(true);
        await flushPromises();
        focusManager.setFocused(undefined);
        queryClient.unmount();

        expect(listLocaleEntries).toHaveBeenCalledTimes(before + 1);
        expect(shown(wrapper, 0)).toBe('Scritto a meta');
    });
});

/** The line above the words; the page has other `status` regions. */
const metaLine = (wrapper: Awaited<ReturnType<typeof openEntries>>) =>
    wrapper
        .findAll('[role=status]')
        .map((region) => region.text())
        .find((text) => text.includes('revision'));

/** The writes of the page that move the language's count or revision, each as the viewer makes it. */
const WRITES = {
    add: {
        lands: () =>
            vi
                .mocked(createLocaleEntry)
                .mockResolvedValueOnce(rowOf('entry-9', 'demo-fe', 'generic.new', 'Nuovo')),
        fails: (error: unknown) => vi.mocked(createLocaleEntry).mockRejectedValueOnce(error),
        make: (wrapper: Awaited<ReturnType<typeof openEntries>>) => {
            (wrapper.getComponent({ name: 'EntryFormDialog' }) as VueWrapper).vm.$emit('save', {
                app: 'demo-fe',
                key: 'generic.new',
                value: 'Nuovo'
            });
            return flushPromises();
        }
    },
    delete: {
        lands: () => vi.mocked(deleteLocaleEntry).mockResolvedValueOnce(undefined),
        fails: (error: unknown) => vi.mocked(deleteLocaleEntry).mockRejectedValueOnce(error),
        make: (wrapper: Awaited<ReturnType<typeof openEntries>>) =>
            wrapper.get('[data-test=entry-delete]').trigger('click').then(flushPromises)
    },
    edit: {
        lands: () => vi.mocked(replaceLocaleEntry).mockResolvedValueOnce(savedAs('Nuovo')),
        fails: (error: unknown) => vi.mocked(replaceLocaleEntry).mockRejectedValueOnce(error),
        make: (wrapper: Awaited<ReturnType<typeof openEntries>>) => typeInto(wrapper, 'Nuovo')
    },
    import: {
        fails: (error: unknown) => vi.mocked(replaceLocaleEntries).mockRejectedValueOnce(error),
        make: (wrapper: Awaited<ReturnType<typeof openEntries>>) => {
            (wrapper.getComponent({ name: 'EntriesImportDialog' }) as VueWrapper).vm.$emit(
                'import',
                {
                    mode: 'replace',
                    app: 'demo-fe',
                    entries: [{ key: 'generic.key-0', value: 'Zero' }]
                }
            );
            return flushPromises();
        }
    }
};

/** Opens the page on one row, then has the server hold one more word at the next revision. */
const openBeforeAWrite = async () => {
    vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));
    const wrapper = await openEntries();
    const language = await getLocale('it');
    vi.mocked(getLocale).mockResolvedValueOnce({ ...language, entryCount: 1, revision: 2 });
    return wrapper;
};

describe('LocaleEntries — the line above the words', () => {
    it.each(['add', 'delete', 'edit'] as const)('follows a good %s', async (name) => {
        const { lands, make } = WRITES[name];
        lands();
        const wrapper = await openBeforeAWrite();
        expect(metaLine(wrapper)).toContain('revision 1');

        await make(wrapper);

        expect(metaLine(wrapper)).toContain('revision 2');
    });

    it.each(['add', 'delete', 'edit', 'import'] as const)(
        'follows the %s whose answer was lost',
        async (name) => {
            const { fails, make } = WRITES[name];
            fails(aProblem(0, []));
            const wrapper = await openBeforeAWrite();

            await make(wrapper);

            expect(metaLine(wrapper)).toContain('revision 2');
        }
    );

    it.each([502, 504])("follows an add answered with a proxy's %i", async (status) => {
        WRITES.add.fails(aProblem(status, []));
        const wrapper = await openBeforeAWrite();

        await WRITES.add.make(wrapper);

        expect(metaLine(wrapper)).toContain('revision 2');
    });

    it.each(
        (['add', 'delete', 'edit', 'import'] as const).flatMap((name) =>
            [409, 500].map((status) => [name, status] as const)
        )
    )('reads nothing when the %s is refused with %i', async (name, status) => {
        const { fails, make } = WRITES[name];
        fails(aProblem(status, []));
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));
        const wrapper = await openEntries();

        await make(wrapper);

        expect(getLocale).toHaveBeenCalledOnce();
    });

    it('reads nothing for a lost edit after the page was left', async () => {
        const write = held<ReturnType<typeof rowOf>>();
        vi.mocked(replaceLocaleEntry).mockReturnValueOnce(write.promise);
        vi.mocked(listLocaleEntries).mockImplementation(() => pageOf(1));
        const wrapper = await openEntries();
        await typeInto(wrapper, 'Nuovo');

        wrapper.unmount();
        write.reject(aProblem(0, []));
        await flushPromises();

        expect(replaceLocaleEntry).toHaveBeenCalledOnce();
        expect(getLocale).toHaveBeenCalledOnce();
    });
});
