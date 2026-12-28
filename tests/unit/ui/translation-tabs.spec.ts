/**
 * `TranslationTabs.vue` — the tab bar's accessibility shape.
 *
 * A `role="tab"` cannot host a focusable child (`nested-interactive`), and a `<button>` sibling
 * inside `role="tablist"` breaks it the other way (`aria-required-children`) — moving the remove
 * button outside `<v-tabs>` is what keeps both clean. This spec is the guard against a regression
 * back into either shape, sub-second and with no cluster, unlike the e2e sweep that first found it.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { axeViolations } from '../../support/unit/axe.ts';
import vuetify from '@/ui/vuetify';
import { i18n, loadLocale } from '@/i18n';
import TranslationTabs from '@/ui/organisms/TranslationTabs.vue';

/** Two languages, both left-to-right. */
const LOCALES = [
    { tag: 'en', nativeName: 'English', direction: 'ltr' as const },
    { tag: 'it', nativeName: 'Italiano', direction: 'ltr' as const }
];

beforeAll(() => loadLocale('en'));

/**
 * Mounts with two open tabs (`en` the fallback, `it` removable) attached to `document.body` —
 * axe's `nested-interactive`/`aria-required-children` rules only fire against a real layout tree,
 * not a detached fragment.
 */
const mountTabs = (activeTab = 'en') =>
    mount(TranslationTabs, {
        props: {
            locales: LOCALES,
            openTags: ['en', 'it'],
            fallbackTag: 'en',
            modelValue: activeTab
        },
        global: { plugins: [vuetify, i18n] },
        attachTo: document.body
    });

/** The mounted wrapper; auto-unmounted after each case. */
let wrapper: VueWrapper | undefined;

/**
 * Runs axe scoped to the two rules this component's shape is chosen to satisfy.
 * https://github.com/dequelabs/axe-core/blob/master/doc/API.md#api-name-axerun
 */
const auditTablist = (root: Element) =>
    axeViolations(root, {
        runOnly: { type: 'rule', values: ['nested-interactive', 'aria-required-children'] }
    });

describe('TranslationTabs — the tablist shape axe cares about', () => {
    it('nests no focusable control inside a tab, and puts no stray child inside the tablist', () => {
        wrapper = mountTabs();
        /**
         * `wrapper.element` resolves through `TranslationTabs.vue`'s own unresolved SFC type —
         * TypeScript-ESLint's usual `.vue` limitation — so it is cast to the real DOM type here.
         */
        return auditTablist(wrapper.element as Element).then((results) => {
            expect(results).toEqual([]);
        });
    });

    it('keeps the remove button as a real, labelled sibling outside the tablist', () => {
        wrapper = mountTabs('it');
        const removeButton = wrapper.get('[data-test=translation-tab-remove]');

        expect(removeButton.element.closest('[role=tablist]')).toBeNull();
        expect(removeButton.attributes('aria-label')).toBe('Remove Italiano');
    });
});

describe('TranslationTabs — the remove control acts on the active tab', () => {
    it('hides while the fallback tab is active', () => {
        wrapper = mountTabs('en');
        expect(wrapper.find('[data-test=translation-tab-remove]').exists()).toBe(false);
    });

    it('emits remove for the active, non-fallback tab', async () => {
        wrapper = mountTabs('it');
        await wrapper.get('[data-test=translation-tab-remove]').trigger('click');

        expect(wrapper.emitted('remove')).toEqual([['it']]);
    });
});

describe('TranslationTabs — the tab/panel link a caller completes', () => {
    it('gives every tab an id and aria-controls a caller can pair with its panel', () => {
        wrapper = mountTabs();
        const tab = wrapper.get('[data-test=translation-tab-it]');

        expect(tab.attributes('id')).toBe('translation-tab-it');
        expect(tab.attributes('aria-controls')).toBe('translation-panel-it');
    });
});

/** The locales plus one draft language. */
const WITH_DRAFT = [
    ...LOCALES,
    { tag: 'fr', nativeName: 'Français', direction: 'ltr' as const, active: false }
];

/** Mounts the tabs on a list with one draft language, with `modelValue` as the active tab. */
const mountOn = (modelValue: string) =>
    mount(TranslationTabs, {
        props: {
            locales: WITH_DRAFT,
            openTags: ['en', 'fr'],
            fallbackTag: 'en',
            modelValue
        },
        global: { plugins: [vuetify, i18n] },
        attachTo: document.body
    });

describe('TranslationTabs — a draft language', () => {
    it('marks an open draft tab, with its real name and not the bare code', () => {
        wrapper = mount(TranslationTabs, {
            props: {
                locales: WITH_DRAFT,
                openTags: ['en', 'fr'],
                fallbackTag: 'en',
                modelValue: 'en'
            },
            global: { plugins: [vuetify, i18n] },
            attachTo: document.body
        });

        const tab = wrapper.get('[data-test="translation-tab-fr"]');
        expect(tab.text()).toContain('Français');
        expect(wrapper.find('[data-test="translation-tab-draft-fr"]').exists()).toBe(true);
        expect(wrapper.find('[data-test="translation-tab-draft-en"]').exists()).toBe(false);
    });

    it('says in words, under the tabs, that the active draft is hidden from shoppers', () => {
        wrapper = mountOn('fr');
        expect(wrapper.get('[data-test="translation-draft-hint"]').text()).toContain('Draft');
        wrapper.unmount();

        wrapper = mountOn('en');
        expect(wrapper.find('[data-test="translation-draft-hint"]').exists()).toBe(false);
    });

    it('still nests no focusable control inside a draft tab', async () => {
        wrapper = mount(TranslationTabs, {
            props: {
                locales: WITH_DRAFT,
                openTags: ['en', 'fr'],
                fallbackTag: 'en',
                modelValue: 'fr'
            },
            global: { plugins: [vuetify, i18n] },
            attachTo: document.body
        });

        // Cast for the same `.vue` typing limit as the first case's.
        const results = await auditTablist(wrapper.element as Element);

        expect(results).toEqual([]);
    });
});

describe("TranslationTabs — a language's own name", () => {
    it("marks each language's name with its language", () => {
        wrapper = mountTabs();
        expect(wrapper.get('[data-test=translation-tab-it] [lang=it]').text()).toBe('Italiano');
        expect(wrapper.get('[data-test=translation-tab-en] [lang=en]').text()).toBe('English');
        wrapper.unmount();

        // The draft word is in the page's language, so it stays outside the name's mark.
        wrapper = mountOn('fr');
        const draft = wrapper.get('[data-test=translation-tab-draft-fr]');
        expect(draft.element.closest('[lang=fr]')).toBeNull();
    });
});

describe('TranslationTabs — the error count', () => {
    it('wears a badge with the count on a tab that has errors, and none on a tab with zero', () => {
        wrapper = mount(TranslationTabs, {
            props: {
                locales: LOCALES,
                openTags: ['en', 'it'],
                fallbackTag: 'en',
                modelValue: 'en',
                errorCounts: { en: 0, it: 2 }
            },
            global: { plugins: [vuetify, i18n] },
            attachTo: document.body
        });

        const badges = wrapper.findAll('[data-test="translation-tab-error-badge"]');

        expect(badges).toHaveLength(1);
        expect(badges[0]?.text()).toContain('2');
        expect(
            wrapper
                .get('[data-test="translation-tab-it"]')
                .find('[data-test="translation-tab-error-badge"]')
                .exists()
        ).toBe(true);
        expect(
            wrapper
                .get('[data-test="translation-tab-en"]')
                .find('[data-test="translation-tab-error-badge"]')
                .exists()
        ).toBe(false);
    });
});
