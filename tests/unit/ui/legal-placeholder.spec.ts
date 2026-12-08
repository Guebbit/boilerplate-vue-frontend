/**
 * `LegalPlaceholder` — the unfinished-text marker on Terms, Privacy and the Legal notice: a loud red box that says
 * the legal text is missing and describes it, then Latin filler.
 */
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { createI18n } from 'vue-i18n';
import LegalPlaceholder from '@/ui/molecules/LegalPlaceholder.vue';
import vuetify from '@/ui/vuetify';

/**
 * Mounts the placeholder for one page, in one language, with a real Vuetify.
 *
 * @param page - which page the box stands on
 * @param locale - the visitor's language
 */
const mountPlaceholder = (page: 'terms' | 'privacy' | 'legal', locale = 'en') =>
    mount(LegalPlaceholder, {
        props: { page },
        global: {
            plugins: [vuetify, createI18n({ legacy: false, locale, messages: { [locale]: {} } })]
        }
    });

/**
 * WCAG relative luminance of a `#rrggbb` colour; Vuetify writes a black or white text colour in
 * the short `#rgb` form, which is widened first.
 *
 * @param colour - the colour
 */
const luminance = (colour: string): number => {
    const hex = colour.replace(/^#([\da-f])([\da-f])([\da-f])$/i, '#$1$1$2$2$3$3');
    const [red, green, blue] = [1, 3, 5].map((at) => {
        const channel = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/**
 * WCAG contrast ratio of two `#rrggbb` colours.
 *
 * @param a - one colour
 * @param b - the other
 */
const contrast = (a: string, b: string): number => {
    const [high, low] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
    return (high + 0.05) / (low + 0.05);
};

describe('LegalPlaceholder', () => {
    it.each(['terms', 'privacy', 'legal'] as const)(
        'titles the %s box in English and describes the missing text',
        (page) => {
            const box = mountPlaceholder(page).get('[data-test="legal-missing"]');

            expect(box.get('[lang="en"]').text()).toBe('LEGAL TEXT MISSING');
            expect(box.text()).toContain('[Legal text needed:');
            expect(box.text()).toContain('Provided by the user.]');
        }
    );

    it('describes a different text for each page, with one Latin paragraph per topic it lists', () => {
        const terms = mountPlaceholder('terms');
        const privacy = mountPlaceholder('privacy');

        expect(terms.get('[data-test="legal-missing"]').text()).not.toBe(
            privacy.get('[data-test="legal-missing"]').text()
        );
        expect(terms.findAll('[lang="la"] p')).toHaveLength(6);
        expect(privacy.findAll('[lang="la"] p')).toHaveLength(9);
        expect(terms.get('[lang="la"]').text()).not.toBe(privacy.get('[lang="la"]').text());
        expect(terms.get('[lang="la"] p').text()).toMatch(/^Lorem ipsum/);
        expect(mountPlaceholder('legal').findAll('[lang="la"] p')).toHaveLength(1);
    });

    it('describes the text in Italian for an Italian visitor, and in English for any other language', () => {
        const italian = mountPlaceholder('terms', 'it').get('[data-test="legal-missing"]').text();
        const french = mountPlaceholder('terms', 'fr').get('[data-test="legal-missing"]').text();
        const english = mountPlaceholder('terms', 'en').get('[data-test="legal-missing"]').text();

        expect(italian).toContain('[Testo legale necessario:');
        expect(italian).toContain('LEGAL TEXT MISSING');
        expect(french).toBe(english);
    });

    it('puts the box before the Latin, and announces it as an alert', () => {
        const wrapper = mountPlaceholder('terms');
        const html = wrapper.html();

        expect(wrapper.get('[data-test="legal-missing"]').attributes('role')).toBe('alert');
        expect(html.indexOf('data-test="legal-missing"')).toBeLessThan(
            html.indexOf('data-test="legal-lorem"')
        );
    });

    it.each(['light', 'dark'] as const)(
        'keeps the %s theme error box readable (contrast 4.5:1)',
        (name) => {
            const colors = vuetify.theme.computedThemes.value[name]?.colors ?? {};
            // Vuetify types a colour as text, a number or a colour object; the theme declares text.
            const [fill, text] = [colors.error, colors['on-error']].map(String);

            expect(contrast(fill, text)).toBeGreaterThanOrEqual(4.5);
        }
    );
});
