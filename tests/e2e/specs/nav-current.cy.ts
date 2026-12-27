/**
 * @module
 * The navigation bar marks exactly one entry as the page you are on (`aria-current="page"`), on
 * every route it lists. Vuetify sets the attribute on a `v-btn` with `to`, and matches by prefix
 * unless `exact` is set (`vuetify/lib/composables/router.js`), so two entries whose paths nest would
 * both claim it, and an entry rebuilt as a plain element would claim nothing. Checked for a guest
 * and for staff, who see the most entries, at the desktop size where the bar shows its links.
 */
import { applyViewport } from '../../support/e2e/apply-viewport';

/** The desktop bar's links. */
const NAV_LINKS = 'nav[data-tour="nav-main"] a[href]';

/**
 * Visits every route the bar lists and asserts its entry, and only its entry, is current.
 */
const eachEntryIsTheOnlyCurrent = () => {
    cy.visit('/en');
    cy.get(NAV_LINKS)
        .should('have.length.at.least', 1)
        .then(($links) => [...$links].map((link) => link.getAttribute('href') ?? ''))
        .each((href: string) => {
            cy.visit(href);
            cy.get(`${NAV_LINKS}[aria-current="page"]`)
                .should('have.length', 1)
                .and('have.attr', 'href', href);
        });
    // A page the bar does not list has no current entry: Home marked on every page shows here.
    cy.visit('/en/privacy');
    cy.get(NAV_LINKS).should('have.length.at.least', 1);
    cy.get(`${NAV_LINKS}[aria-current="page"]`).should('not.exist');
};

describe('navigation: the current page', () => {
    beforeEach(() => {
        applyViewport('desktop');
    });

    it('marks one entry current on every route a guest sees', () => {
        eachEntryIsTheOnlyCurrent();
    });

    it('marks one entry current on every route staff see', () => {
        cy.loginAsFast('admin');
        eachEntryIsTheOnlyCurrent();
    });
});
