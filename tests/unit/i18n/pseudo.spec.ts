/**
 * The pseudo-locale `en-XA`, against the app's real vue-i18n instance: what it does to a plain
 * message, a `{named}` one, a `|` plural, a `@:link` and an `<i18n-t>`, what it leaves alone, and
 * that it never joins the languages a visitor can pick.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { useI18n } from 'vue-i18n';
import { changeLanguage, i18n, loadedLanguages, supportedLanguages } from '@/i18n';
import { pseudoLocalizeString } from 'pseudo-localization';
import { PSEUDO_LOCALE, installPseudoLocale } from '@/i18n/pseudo.ts';

/** A small English dictionary with each message shape the hook meets. */
const ENGLISH = {
    greet: 'Hello {name}',
    apples: 'one apple | {count} apples',
    seeGreet: 'See @:greet now',
    rich: 'Read the {link} first',
    plain: 'Save'
};

/** `loadedLanguages` as it was, so the app-wide list is left as found. */
let loadedBefore: string[] = [];

beforeEach(() => {
    loadedBefore = [...loadedLanguages];
    return installPseudoLocale(ENGLISH).then(() => changeLanguage(PSEUDO_LOCALE));
});

afterEach(() =>
    changeLanguage('en').then(() => {
        loadedLanguages.splice(0, Infinity, ...loadedBefore);
        i18n.global.setPostTranslationHandler(null);
    })
);

/**
 * What the hook must return for the English text a message resolves to: the library's accented
 * strategy over the whole text, in one bracket pair.
 *
 * @param english - The finished English text (placeholders filled, link and plural resolved).
 * @returns The pseudo-localized text.
 */
const pseudo = (english: string): string =>
    `⟦${pseudoLocalizeString(english, { strategy: 'accented' })}⟧`;

describe('en-XA: t()', () => {
    it('wraps a message in one bracket pair and accents its letters', () => {
        expect(i18n.global.t('plain')).toBe(pseudo('Save'));
    });

    it('renders {named} filled in, with one pair and no placeholder left', () => {
        expect(i18n.global.t('greet', { name: 'Bob' })).toBe(pseudo('Hello Bob'));
    });

    it('renders the right branch of a plural, with one pair', () => {
        expect(i18n.global.t('apples', { count: 3 }, 3)).toBe(pseudo('3 apples'));
    });

    it('renders a @:link as the host message, filled in, with one pair', () => {
        expect(i18n.global.t('seeGreet', { name: 'Zed' })).toBe(pseudo('See Hello Zed now'));
    });

    it('knows its keys: te() is true under en-XA', () => {
        expect(i18n.global.te('greet')).toBe(true);
        expect(i18n.global.te('nope')).toBe(false);
    });
});

describe('en-XA: <i18n-t>', () => {
    it('accents the text around a slot, and puts the brackets first and last', () => {
        const Rich = defineComponent({
            template:
                '<i18n-t keypath="rich" tag="p"><template #link><b>docs</b></template></i18n-t>'
        });
        const wrapper = mount(Rich, { global: { plugins: [i18n] } });
        const text = wrapper.text();

        expect(text.startsWith('⟦')).toBe(true);
        expect(text.endsWith('⟧')).toBe(true);
        expect(text).not.toContain('Read the');
        // The slot is the caller's, not ours to rewrite.
        expect(wrapper.find('b').text()).toBe('docs');
    });
});

describe('en-XA: what it leaves alone', () => {
    it('does not touch another locale', () => {
        return changeLanguage('en').then(() => {
            expect(i18n.global.t('generic.search')).toBe('Search');
        });
    });

    it('does not reach a component with a local scope', () => {
        const Local = defineComponent({
            setup: () =>
                useI18n({
                    useScope: 'local',
                    messages: { en: { hi: 'Hello' }, 'en-XA': { hi: 'Hello' } }
                }),
            template: '<p>{{ t("hi") }}</p>'
        });

        expect(mount(Local, { global: { plugins: [i18n] } }).text()).toBe('Hello');
    });
});

describe('en-XA: who can pick it', () => {
    it('is registered, but never offered as a language', () => {
        expect(loadedLanguages).toContain(PSEUDO_LOCALE);
        expect(supportedLanguages).not.toContain(PSEUDO_LOCALE);
    });
});
