// requires-module: site, notes
/**
 * @module
 * A visitor, never signed in, arrives by a link to a note they were sent: says no to the
 * statistics, reads on in Italian, looks up who runs the site, comes back later, then changes their
 * mind twice. The answer and the language hold across pages and reloads, and the privacy page lists
 * everything their browser ends up holding.
 *
 * The spec switches statistics on itself (`switchStatisticsOn`), so it runs on every build.
 */

import { switchStatisticsOn } from '../../../support/e2e/statistics';

/** The seeded welcome note, by its public address without the language. */
const WELCOME = '/notes/published/65e1a0000000000000000e04';

/** The tag Umami's loader injects, matched by the attribute only it sets. */
const TRACKER = 'script[data-website-id]';

/** The consent question. */
const QUESTION = '[data-test=analytics-consent-banner]';

/** Loads the page again and waits for the new one: what follows may only check for absences. */
const reload = () => {
    cy.throughFreshPage(() => {
        cy.reload();
    });
};

describe('VI6 · a first visit in my own language', () => {
    beforeEach(() => {
        cy.restore();
    });

    it('keeps the answer and the language across pages and reloads', () => {
        // The global hook answers "denied" for every spec: this visitor has answered nothing.
        cy.clearCookies();
        switchStatisticsOn();

        cy.step('arrives by a link, and is asked before anything is measured');
        cy.visit(`/en${WELCOME}`);
        cy.get('[data-test=note-published-body]').should('contain.text', 'exists to be copied');
        cy.get(QUESTION).should('be.visible');
        cy.get(TRACKER).should('not.exist');

        cy.step('says no');
        cy.get('[data-test=analytics-consent-decline]').click();
        cy.get(QUESTION).should('not.exist');
        cy.get('[data-test=note-published-body]').should('be.visible');
        cy.get(TRACKER).should('not.exist');

        cy.step('reads on in their own language');
        cy.get('[data-test=language-switcher]').first().click();
        cy.get('[data-test=language-option-it]').click();
        cy.location('pathname').should('eq', `/it${WELCOME}`);
        cy.get('html').should('have.attr', 'lang', 'it');
        cy.get('#note-published-page').should('contain.text', 'Pubblicata il');
        cy.get(QUESTION).should('not.exist');

        cy.step('looks up who runs the site');
        cy.get('footer a[href="/it/privacy"]').click();
        cy.location('pathname').should('eq', '/it/privacy');
        cy.contains('footer a', 'Note legali').should('exist');
        cy.get('[data-test=browser-storage]').should('contain.text', 'analyticsConsent');
        cy.get(QUESTION).should('not.exist');

        cy.step('comes back later, and is not asked again');
        reload();
        cy.get('#static-page-privacy').should('exist');
        cy.get('html').should('have.attr', 'lang', 'it');
        cy.get(QUESTION).should('not.exist');
        cy.get(TRACKER).should('not.exist');

        cy.step('changes their mind');
        cy.get('[data-test=privacy-choices-link]').click();
        cy.get('[data-test=analytics-consent-accept]').should('contain.text', 'Accetta').click();
        cy.get(QUESTION).should('not.exist');
        cy.get(TRACKER).should('exist');

        cy.step('and back again');
        cy.get('[data-test=privacy-choices-link]').click();
        cy.get('[data-test=analytics-consent-decline]').click();
        reload();
        cy.get('#static-page-privacy').should('exist');
        cy.get(QUESTION).should('not.exist');
        cy.get(TRACKER).should('not.exist');

        // Only a browser holds what a package sets on its own, so only here is it seen.
        cy.step('finds everything their browser holds listed on the page');
        cy.getCookies().then((cookies) => {
            cy.window().then((page) => {
                const held = [
                    ...cookies.map(({ name }) => name),
                    ...Object.keys(page.localStorage),
                    ...Object.keys(page.sessionStorage)
                ];
                expect(held, 'names in the browser').to.not.deep.equal([]);
                cy.get('[data-test=browser-storage]')
                    .invoke('text')
                    .should((table) => {
                        expect(
                            held.filter((name) => !table.includes(name)),
                            'names the page does not list'
                        ).to.deep.equal([]);
                    });
            });
        });
    });
});
