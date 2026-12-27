// requires-module: none
/**
 * The locale route prefix, exercised end to end.
 *
 * Every other spec visits `/en/…`, so the whole locale layer — the router's `:locale` segment,
 * the `localeChoice` guard, the dynamic dictionary import, `<html lang>` — was only ever
 * exercised in the one language where "translated" and "untranslated" look identical. A broken
 * `loadLocale` would have kept every one of those specs green.
 */

describe('Italian locale', () => {
    beforeEach(() => {
        cy.visit('/it');
        cy.restore();
    });

    it('renders the home page in Italian and marks the document language', () => {
        cy.visit('/it');

        cy.get('#home-page').should('exist');
        cy.get('html').should('have.attr', 'lang', 'it');
        // A word of the dictionary: the page's own title reads "Home" in both languages.
        cy.contains('footer a', 'Note legali').should('exist');
    });

    it('renders form labels in Italian', () => {
        cy.visit('/it/login');

        cy.get('#admin-key-page').should('exist');
        cy.contains('Chiave di amministrazione').should('exist');
        cy.contains('Continua').should('exist');
    });
});

/**
 * The switch itself, watched from the visitor's side of the glass: same tab, no reload, the
 * page re-speaks. The URL follows the choice, because the URL is where a guest's language lives.
 */
describe('switching the language in place', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('re-translates the current page and moves the URL under the new locale', () => {
        cy.visit('/en/login');
        cy.contains('Admin key').should('exist');

        cy.get('[data-test=language-switcher]').first().click();
        cy.get('[data-test=language-option-it]').click();

        cy.get('html').should('have.attr', 'lang', 'it');
        cy.url().should('include', '/it/login');
        cy.contains('Chiave di amministrazione').should('exist');
        cy.contains('Admin key').should('not.exist');
    });
});
