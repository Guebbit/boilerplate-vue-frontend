import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createI18n } from 'vue-i18n';
import type { TranslationDictionaries } from '@/i18n';
import {
    getCurrentLocale,
    getDefaultLocale,
    loadedLanguages,
    localeDirections,
    mergeDictionaries,
    _changeLanguage,
    _ensureFallbackLoaded,
    _loadLocale,
    _updateLocale,
    i18n,
    loadBundledDictionary,
    registerLocaleContributors
} from '@/i18n';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import enMessages from '@/locales/en.json';
import itMessages from '@/locales/it.json';

/**
 * The locale machinery itself, against a REAL vue-i18n instance.
 *
 * The other locale spec, the locale-choice spec, mocks
 * `@/i18n` wholesale: it asserts that `changeLanguage` *was called with* `'it'` and
 * never that anything became Italian. That is the right way to test a router guard, and it leaves
 * everything underneath to this file.
 *
 * The `_`-prefixed functions take the instance to act on, which is exactly so a test can use a
 * throwaway one instead of mutating the app-wide singleton. `supportedLanguages` and
 * `loadedLanguages` are module state shared with that singleton, so anything touching them is
 * restored afterwards.
 */

const freshInstance = () => createI18n({ legacy: false, locale: 'en', fallbackLocale: 'en' });

/** Restores `loadedLanguages` to whatever it held before a test pushed to it. */
const withLoadedLanguagesRestored = () => {
    const snapshot = [...loadedLanguages];
    return () => loadedLanguages.splice(0, Infinity, ...snapshot);
};

describe('supportedLanguages', () => {
    afterEach(() => {
        vi.resetModules();
    });

    /**
     * The folder IS the declaration. There is no env list any more: naming a language in `.env`
     * claimed support without supplying anything able to render it, and `mergeRemoteLocales` is
     * what adds the ones only the API knows about.
     */
    it('is every dictionary in src/locales, and nothing else', () => {
        vi.resetModules();
        return import('@/i18n').then((reloaded) => {
            /**
             * The glob sees the real directory: en.json and it.json ship, es.json deliberately
             * does not — it is the language the API supplies at runtime.
             */
            expect(reloaded.supportedLanguages).toEqual(['en', 'it']);
        });
    });

    /**
     * The supported/loaded split, and the reason the list is mutable: a language can be OFFERED
     * before its dictionary is anywhere near the bundle. `mergeRemoteLocales` pushes onto this
     * array at boot, and every module that imported the binding sees the addition.
     */
    it('keeps the supported list mutable, so a language can be offered at runtime', () => {
        vi.resetModules();
        return import('@/i18n').then((reloaded) => {
            reloaded.supportedLanguages.push('es');
            expect(reloaded.supportedLanguages).toContain('es');
        });
    });
});

describe('_loadLocale', () => {
    let restore: () => void;

    beforeEach(() => {
        restore = withLoadedLanguagesRestored();
    });
    afterEach(() => restore());

    it('imports and activates a supported locale that is not loaded yet', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        return _loadLocale(instance, 'it').then(() => {
            expect(instance.global.locale.value).toBe('it');
            expect(loadedLanguages).toContain('it');
            expect(instance.global.t('navigation.error-already-logged')).toBe(
                itMessages.navigation['error-already-logged']
            );
        });
    });

    it('short-circuits when the locale is already loaded', () => {
        const instance = freshInstance();
        loadedLanguages.splice(0, Infinity, 'it');
        /**
         * Registered by hand rather than imported: if the short circuit is broken and the real
         * file is fetched, this sentinel is overwritten and the assertion fails.
         */
        instance.global.setLocaleMessage('it', { sentinel: 'not-from-the-file' });
        return _loadLocale(instance, 'it').then(() => {
            expect(instance.global.t('sentinel')).toBe('not-from-the-file');
            expect(instance.global.locale.value).toBe('it');
        });
    });

    it('falls back to the default locale for an unsupported one', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        return _loadLocale(instance, 'kl').then(() => {
            expect(instance.global.locale.value).toBe(getDefaultLocale());
        });
    });

    /**
     * `es` is supported but has no file, so the dynamic import rejects. The documented contract
     * is that this degrades to the default locale rather than rejecting: callers have no
     * `.catch`, and a failed dictionary must never strand a navigation.
     */
    it('falls back to the default locale when the import fails', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        return expect(_loadLocale(instance, 'es'))
            .resolves.not.toThrow()
            .then(() => {
                expect(instance.global.locale.value).toBe(getDefaultLocale());
            });
    });
});

describe('_updateLocale', () => {
    let restore: () => void;

    beforeEach(() => {
        restore = withLoadedLanguagesRestored();
    });
    afterEach(() => restore());

    it('registers a dictionary fetched from somewhere other than the bundle', () => {
        const instance = freshInstance();
        return _updateLocale(instance, 'es', { greeting: 'Hola' }).then(() => {
            instance.global.locale.value = 'es';
            expect(instance.global.t('greeting')).toBe('Hola');
            expect(loadedLanguages).toContain('es');
        });
    });

    it('overwrites an existing dictionary without duplicating the loaded entry', () => {
        const instance = freshInstance();
        return _updateLocale(instance, 'es', { greeting: 'Hola' })
            .then(() => {
                return _updateLocale(instance, 'es', { greeting: 'Buenas' });
            })
            .then(() => {
                instance.global.locale.value = 'es';
                expect(instance.global.t('greeting')).toBe('Buenas');
                expect(loadedLanguages.filter((locale) => locale === 'es')).toHaveLength(1);
            });
    });

    /**
     * The regression guarded here. Modules used to be merged in AFTER the caller's own dictionary,
     * so a module contributing the SAME key the caller just registered — an edited override, or
     * the shared file over a module's bundled default — silently lost to the module's text. 972 of
     * this app's 1,119 keys live in module dictionaries, so this was most translation edits.
     */
    describe('the caller wins over a module contributing the same key', () => {
        let restore: () => void;

        beforeEach(() => {
            restore = withLoadedLanguagesRestored();
        });

        afterEach(() => {
            restore();
            registerLocaleContributors({});
        });

        it("an override on a module-owned key beats the module's bundled default", () => {
            const instance = freshInstance();
            registerLocaleContributors({
                es: [() => Promise.resolve({ cart: { title: 'Carrito' } })]
            });

            return _updateLocale(instance, 'es', { cart: { title: 'EDITADO' } }).then(() => {
                instance.global.locale.value = 'es';
                expect(instance.global.t('cart.title')).toBe('EDITADO');
            });
        });

        it("still gets the module's own keys the caller's dictionary never mentioned", () => {
            const instance = freshInstance();
            registerLocaleContributors({
                es: [() => Promise.resolve({ cart: { title: 'Carrito', empty: 'Vacío' } })]
            });

            return _updateLocale(instance, 'es', { cart: { title: 'EDITADO' } }).then(() => {
                instance.global.locale.value = 'es';
                expect(instance.global.t('cart.title')).toBe('EDITADO');
                expect(instance.global.t('cart.empty')).toBe('Vacío');
            });
        });
    });
});

describe('_changeLanguage', () => {
    let restore: () => void;

    beforeEach(() => {
        restore = withLoadedLanguagesRestored();
    });
    afterEach(() => restore());

    /**
     * `<html lang>` is not decoration: it tells screen readers which pronunciation rules to use
     * and browsers whether to offer a translation. Nothing else in the app sets it.
     */
    it('keeps <html lang> in sync', () => {
        const instance = freshInstance();
        loadedLanguages.splice(0, Infinity, 'it');
        return _changeLanguage(instance, 'it').then(() => {
            expect(document.documentElement.getAttribute('lang')).toBe('it');
        });
    });

    /**
     * `<html dir>` too: the manifest is the only thing that knows a language's writing
     * direction, and a right-to-left language laid out left-to-right is unreadable. Bundled
     * languages are all `ltr`, so a tag the manifest never described defaults to it.
     */
    it('keeps <html dir> in sync with the direction the manifest reported', () => {
        const instance = freshInstance();
        loadedLanguages.splice(0, Infinity, 'it', 'ar');
        localeDirections.ar = 'rtl';
        return _changeLanguage(instance, 'ar')
            .then(() => {
                expect(document.documentElement.getAttribute('dir')).toBe('rtl');
            })
            .then(() => _changeLanguage(instance, 'it'))
            .then(() => {
                expect(document.documentElement.getAttribute('dir')).toBe('ltr');
            })
            .finally(() => {
                delete localeDirections.ar;
            });
    });

    /**
     * `fallbackLocale` is inert unless the fallback's messages are registered. Without loading
     * it, landing directly on a locale this app has no dictionary for leaves EVERY UI key
     * rendering as its own raw identifier — there is nothing to fall back to.
     */
    it('loads the fallback dictionary too, so per-key fallback actually works', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;

        // A locale with no local dictionary — the API-only case.
        return _updateLocale(instance, 'es', { api: { greeting: 'Hola' } })
            .then(() => _changeLanguage(instance, 'es'))
            .then(() => {
                expect(instance.global.locale.value).toBe('es');
                expect(loadedLanguages).toContain('en');
                // Falls through to the English copy rather than echoing the key back.
                expect(instance.global.t('navigation.error-already-logged')).toBe(
                    enMessages.navigation['error-already-logged']
                );
            });
    });

    it('does not try to load the fallback when it is the locale being activated', () => {
        const instance = freshInstance();
        loadedLanguages.splice(0, Infinity, 'en');
        return expect(_ensureFallbackLoaded(instance, 'en')).resolves.toBeUndefined();
    });

    it('loads the dictionary first when the locale has never been loaded', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        return _changeLanguage(instance, 'it').then(() => {
            expect(instance.global.locale.value).toBe('it');
            expect(instance.global.t('navigation.error-already-logged')).toBe(
                itMessages.navigation['error-already-logged']
            );
        });
    });
});

describe('getDefaultLocale', () => {
    afterEach(() => {
        vi.resetModules();
    });

    it('uses the browser language when it is supported', () => {
        vi.stubGlobal('navigator', { language: 'it-IT' });
        expect(getDefaultLocale()).toBe('it');
    });

    it('falls back when the browser language is not supported', () => {
        vi.stubGlobal('navigator', { language: 'kl-GL' });
        expect(getDefaultLocale()).toBe('en');
    });

    /**
     * The regression guarded here: the instance's `fallbackLocale` is never empty (it is `'en'` by
     * default too), so checking it BEFORE the configured default made `VITE_APP_DEFAULT_LOCALE`
     * dead code — a deployment setting it had no effect on an unsupported browser language.
     */
    it('prefers the configured default locale over the instance fallback', () => {
        vi.stubGlobal('navigator', { language: 'kl-GL' });
        vi.stubEnv('VITE_APP_DEFAULT_LOCALE', 'it');
        expect(getDefaultLocale()).toBe('it');
    });

    /**
     * The check is against SUPPORTED, not loaded, languages. On a first visit nothing is loaded
     * yet, so a `loadedLanguages` check would never match and browser detection would be dead
     * code that always returned the fallback.
     */
    it('matches a browser language whose dictionary is not loaded yet', () => {
        vi.resetModules();
        return import('@/i18n').then((reloaded) => {
            // As `mergeRemoteLocales` would have left it after a boot against a live API.
            reloaded.supportedLanguages.push('es');
            vi.stubGlobal('navigator', { language: 'es-ES' });
            expect(reloaded.getDefaultLocale()).toBe('es');
        });
    });
});

describe('routerLinkI18n', () => {
    beforeEach(() => {
        i18n.global.locale.value = 'en';
    });

    it('prefixes a plain path string', () => {
        expect(routerLinkI18n('/products')).toBe('/en/products');
    });

    it('normalises a relative path', () => {
        expect(routerLinkI18n('products')).toBe('/en/products');
    });

    it('leaves an already-prefixed path alone', () => {
        expect(routerLinkI18n('/it/products')).toBe('/it/products');
    });

    it('prefixes the path of a path-based location object', () => {
        expect(routerLinkI18n({ path: '/products', query: { page: '2' } })).toEqual({
            path: '/en/products',
            query: { page: '2' }
        });
    });

    it('injects the locale into params for a named location', () => {
        expect(routerLinkI18n({ name: 'Products' })).toEqual({
            name: 'Products',
            params: { locale: 'en' }
        });
    });

    it('lets an explicit params.locale win', () => {
        expect(routerLinkI18n({ name: 'Products', params: { locale: 'it' } })).toEqual({
            name: 'Products',
            params: { locale: 'it' }
        });
    });

    /**
     * The documented trap: vue-router IGNORES `params` whenever `path` is present. So a
     * `path`-based location must have the locale put into the path itself — injecting
     * `params.locale` would be silently dropped, and a bare `/products` would then match
     * `/:locale` with `locale = "products"`.
     */
    it('does not try to use params for a path-based location', () => {
        const result = routerLinkI18n({ path: '/products' }) as { path: string; params?: unknown };

        expect(result.path).toBe('/en/products');
        expect(result.params).toBeUndefined();
    });

    it('follows the active locale', () => {
        // Synchronous: nothing here awaited anything, the `async` was vestigial.
        i18n.global.locale.value = 'it';
        expect(routerLinkI18n('/products')).toBe('/it/products');
        expect(getCurrentLocale()).toBe('it');
    });
});

/**
 * Module-load-time branches.
 *
 * `supportedLanguages` and the empty-list guard are evaluated once, when the module is first
 * imported, from `import.meta.env`. They cannot be reached by calling anything — only by
 * re-importing the module under different env, which is what `resetModules` + `stubEnv` do here.
 *
 * Worth the machinery because both branches are failure-mode code: one is how the app discovers
 * its locales when no env list is configured, the other is what keeps it from booting with an
 * empty language list. Neither had ever been executed by a test.
 */
describe('module-load configuration', () => {
    afterEach(() => {
        vi.resetModules();
    });

    /**
     * The glob is evaluated once, when the module is first imported, and cannot be reached by
     * calling anything — only by re-importing, which is what `resetModules` does here.
     *
     * Worth the machinery because this is the offline floor: it is what the app offers when the
     * API cannot be reached at all, and nothing else in the suite executes the discovery.
     */
    it('discovers the bundled locales from the folder', () => {
        vi.resetModules();
        return import('@/i18n').then((reloaded) => {
            expect(reloaded.supportedLanguages).toContain('en');
            expect(reloaded.supportedLanguages).toContain('it');
            expect(reloaded.supportedLanguages).not.toContain('es');
        });
    });

    /**
     * A fresh copy per import, not the glob's own array. `mergeRemoteLocales` mutates this list,
     * so a shared reference would carry one test's runtime additions into the next.
     */
    it('hands out a list that can be extended without affecting the next import', () => {
        vi.resetModules();
        return import('@/i18n')
            .then((first) => {
                first.supportedLanguages.push('es');
                vi.resetModules();
                return import('@/i18n');
            })
            .then((second) => {
                expect(second.supportedLanguages).not.toContain('es');
            });
    });
});

/**
 * The one custom message modifier the dictionaries actually use — `it.json`'s
 * `products-list-page.modified-products-list` is `@.customSnakeCase:{'generic.product'}`.
 */
describe('the customSnakeCase modifier', () => {
    it('joins a linked message’s words with underscores', () => {
        return _updateLocale(i18n, 'en', {
            ...(enMessages as TranslationDictionaries),
            ['modifier-probe']: "@.customSnakeCase:{'modifier-source'}",
            ['modifier-source']: 'two words'
        }).then(() => {
            i18n.global.locale.value = 'en';
            expect(i18n.global.t('modifier-probe')).toBe('two_words');
            return _updateLocale(i18n, 'en', enMessages);
        });
    });
});

/**
 * Dictionary merging — locales merge at boot, not at build.
 *
 * Each module ships its own `locales/{en,it}.json` and registers a loader for it; `_loadLocale`
 * pulls the shared file plus every registered loader and merges them into one locale. The merge
 * has to be DEEP, because several modules each contribute a slice of the same `navigation`
 * namespace — a shallow merge would leave the last writer's slice and silently drop the rest,
 * which looks exactly like a missing translation and not at all like a bug in the loader.
 *
 * Synthetic contributors rather than the real modules: this is core, and which domains exist is
 * not its business. `cross-cutting/schemas-i18n.spec.ts` is where the real dictionaries are swept.
 */
describe('registerLocaleContributors', () => {
    let restore: () => void;

    beforeEach(() => {
        restore = withLoadedLanguagesRestored();
    });

    afterEach(() => {
        restore();
        // Module state shared with the app-wide singleton — leave it as it was found.
        registerLocaleContributors({});
    });

    it('merges a contributed dictionary on top of the shared one', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        registerLocaleContributors({
            it: [() => Promise.resolve({ madeUpPage: { title: 'Titolo' } })]
        });

        return _loadLocale(instance, 'it').then(() => {
            expect(instance.global.t('madeUpPage.title')).toBe('Titolo');
            // and the shared dictionary is still there
            expect(instance.global.t('navigation.error-already-logged')).toBe(
                itMessages.navigation['error-already-logged']
            );
        });
    });

    it('deep-merges two contributors into one shared namespace', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        registerLocaleContributors({
            it: [
                () => Promise.resolve({ navigation: { labelAlpha: 'Alfa' } }),
                () => Promise.resolve({ navigation: { labelBeta: 'Beta' } })
            ]
        });

        return _loadLocale(instance, 'it').then(() => {
            expect(instance.global.t('navigation.labelAlpha')).toBe('Alfa');
            expect(instance.global.t('navigation.labelBeta')).toBe('Beta');
            // the shared file's own entries under the same namespace survive both
            expect(instance.global.t('navigation.error-already-logged')).toBe(
                itMessages.navigation['error-already-logged']
            );
        });
    });

    it('ignores contributors registered for a different locale', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        registerLocaleContributors({
            en: [() => Promise.resolve({ madeUpPage: { title: 'Title' } })]
        });

        return _loadLocale(instance, 'it').then(() => {
            expect(instance.global.te('madeUpPage.title', 'it')).toBe(false);
        });
    });

    it('replaces the previous registration instead of accumulating', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        registerLocaleContributors({
            it: [() => Promise.resolve({ madeUpPage: { title: 'First' } })]
        });
        registerLocaleContributors({
            it: [() => Promise.resolve({ madeUpPage: { title: 'Second' } })]
        });

        return _loadLocale(instance, 'it').then(() => {
            expect(instance.global.t('madeUpPage.title')).toBe('Second');
        });
    });

    /**
     * The regression this whole block exists for.
     *
     * The running app does NOT reach a first locale through `_loadLocale`. `localeChoice`, the
     * router guard, builds the dictionary itself (bundled file + the API's overrides on top) and
     * installs it with `updateLocale`. When the module merge lived in `_loadLocale` only, every
     * unit test passed and the browser rendered `products-list-page.title` as its own key on the
     * very first navigation — 24 e2e failures, all of them module-owned copy.
     *
     * So the merge belongs at the install point. This asserts the guard's path specifically.
     */
    it('merges contributors when a locale is installed via _updateLocale, not just _loadLocale', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        registerLocaleContributors({
            it: [() => Promise.resolve({ madeUpPage: { title: 'Titolo' } })]
        });

        // Exactly what `localeChoice` does: hand over an already-assembled dictionary.
        return _updateLocale(instance, 'it', {
            navigation: { ['error-already-logged']: 'Sei già loggato' },
            api: {}
        }).then(() => {
            instance.global.locale.value = 'it';
            expect(instance.global.t('madeUpPage.title')).toBe('Titolo');
            // and the caller's own dictionary survived the merge
            expect(instance.global.t('navigation.error-already-logged')).toBe('Sei già loggato');
        });
    });

    it('loads the shared dictionary alone when no module contributes', () => {
        const instance = freshInstance();
        loadedLanguages.length = 0;
        registerLocaleContributors({});

        return _loadLocale(instance, 'it').then(() => {
            expect(instance.global.t('navigation.error-already-logged')).toBe(
                itMessages.navigation['error-already-logged']
            );
        });
    });
});

describe('loadBundledDictionary', () => {
    afterEach(() => registerLocaleContributors({}));

    it('merges the shared file with every module slice, without touching the instance', () => {
        registerLocaleContributors({
            it: [() => Promise.resolve({ navigation: { 'label-extra': 'Extra' } })]
        });
        const before = i18n.global.getLocaleMessage('it');
        return loadBundledDictionary('it').then((dictionary) => {
            const navigation = dictionary.navigation as Record<string, string>;
            // The shared file's keys survive beside the module's: a deep merge, not a replace.
            expect(navigation['error-already-logged']).toBe(
                itMessages.navigation['error-already-logged']
            );
            expect(navigation['label-extra']).toBe('Extra');
            expect(i18n.global.getLocaleMessage('it')).toEqual(before);
        });
    });

    it('answers an empty dictionary for a language this build does not ship', () =>
        loadBundledDictionary('kl').then((dictionary) => {
            expect(dictionary).toEqual({});
        }));

    it('never mutates the imported file object', () => {
        registerLocaleContributors({ en: [() => Promise.resolve({ generic: { probe: 'x' } })] });
        return loadBundledDictionary('en').then(() => {
            expect((enMessages.generic as Record<string, string>).probe).toBeUndefined();
        });
    });
});

describe('mergeDictionaries', () => {
    it('lets an override win over the bundled value', () => {
        expect(mergeDictionaries({ greeting: 'Hello' }, { greeting: 'Hi' })).toEqual({
            greeting: 'Hi'
        });
    });

    it('keeps a bundled key nobody has edited', () => {
        expect(
            mergeDictionaries({ greeting: 'Hello', farewell: 'Bye' }, { greeting: 'Hi' })
        ).toEqual({ greeting: 'Hi', farewell: 'Bye' });
    });

    /**
     * The regression this whole function exists to prevent. An override names ONE leaf, and a
     * shallow assign would replace its entire group — twenty untouched keys deleted by editing
     * one, with nothing to show for it but missing text on an unrelated screen.
     */
    it('descends into a group instead of replacing it', () => {
        expect(
            mergeDictionaries(
                { navigation: { home: 'Home', menu: 'Menu', language: 'Language' } },
                { navigation: { home: 'Inicio' } }
            )
        ).toEqual({ navigation: { home: 'Inicio', menu: 'Menu', language: 'Language' } });
    });

    it('adds a group the bundle does not have at all', () => {
        expect(mergeDictionaries({ greeting: 'Hello' }, { cart: { title: 'Carrito' } })).toEqual({
            greeting: 'Hello',
            cart: { title: 'Carrito' }
        });
    });

    /**
     * An array is a leaf. `tm()` renders these as whole lists — the static pages' paragraphs and
     * FAQs — so merging two by index would splice one language into the middle of another.
     */
    it('replaces an array whole rather than merging it by index', () => {
        expect(mergeDictionaries({ faq: ['one', 'two', 'three'] }, { faq: ['uno'] })).toEqual({
            faq: ['uno']
        });
    });

    /**
     * `base` is the imported JSON module object, shared with every other consumer of that import
     * for the life of the page. Writing into it would translate the bundle itself.
     */
    it('does not mutate either input', () => {
        const base = { navigation: { home: 'Home' } };
        const overrides = { navigation: { home: 'Inicio' } };

        mergeDictionaries(base, overrides);

        expect(base).toEqual({ navigation: { home: 'Home' } });
        expect(overrides).toEqual({ navigation: { home: 'Inicio' } });
    });
});

/**
 * `src/i18n` imports nothing from the app, so it cannot log. It reports a bundled dictionary that
 * failed to load through the one callback the composition root installs (`main.ts` → `logger.warn`).
 */
describe('onLocaleLoadError', () => {
    /** What the handler under test heard: the locale, then the rejection. */
    const heard = vi.fn<(locale: string, error: unknown) => void>();

    /**
     * A fresh copy of the module whose `it.json` throws on import, as a corrupt or missing chunk
     * would, with the handler installed on that copy.
     *
     * @returns A promise of the fresh module.
     */
    const withBrokenItalian = () => {
        vi.resetModules();
        vi.doMock('@/locales/it.json', () => {
            throw new Error('chunk failed');
        });
        return import('@/i18n').then((reloaded) => {
            reloaded.onLocaleLoadError(heard);
            return reloaded;
        });
    };

    beforeEach(() => {
        heard.mockReset();
    });

    afterEach(() => {
        vi.doUnmock('@/locales/it.json');
        vi.resetModules();
    });

    it('hears about a bundled file that fails while a locale loads, and still falls back', () =>
        withBrokenItalian().then((reloaded) => {
            const instance = freshInstance();
            reloaded.loadedLanguages.length = 0;
            return reloaded._loadLocale(instance, 'it').then(() => {
                expect(heard).toHaveBeenCalledExactlyOnceWith('it', expect.any(Error));
                expect(instance.global.locale.value).toBe(reloaded.getDefaultLocale());
            });
        }));

    it('hears about a bundled file that fails inside loadBundledDictionary, and answers empty', () =>
        withBrokenItalian().then((reloaded) =>
            reloaded.loadBundledDictionary('it').then((dictionary) => {
                expect(heard).toHaveBeenCalledWith('it', expect.any(Error));
                // The module slices still merge; the shared file is what failed.
                expect(dictionary).toEqual({});
            })
        ));

    it('hears about a bundled fallback that fails to load', () =>
        withBrokenItalian().then((reloaded) => {
            const instance = createI18n({ legacy: false, locale: 'en', fallbackLocale: 'it' });
            reloaded.loadedLanguages.length = 0;
            return reloaded._ensureFallbackLoaded(instance, 'en').then(() => {
                expect(heard).toHaveBeenCalledWith('it', expect.any(Error));
            });
        }));

    /**
     * An admin-added language has no file here by design: its overrides are the whole dictionary.
     * Nothing is wrong, so nothing is reported.
     */
    it('stays silent for a language this build ships no file for', () => {
        vi.resetModules();
        return import('@/i18n').then((reloaded) => {
            reloaded.onLocaleLoadError(heard);
            reloaded.supportedLanguages.push('kl');
            const instance = createI18n({ legacy: false, locale: 'en', fallbackLocale: 'kl' });
            reloaded.loadedLanguages.length = 0;
            return Promise.all([
                reloaded.loadBundledDictionary('kl'),
                reloaded._ensureFallbackLoaded(instance, 'en')
            ]).then(([dictionary]) => {
                expect(dictionary).toEqual({});
                expect(heard).not.toHaveBeenCalled();
            });
        });
    });
});
