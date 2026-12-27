// requires-module: account
/**
 * @module
 * AC28 · My no counts here too. A visitor accepts the statistics, then has an account that says no.
 * The browser still holds the yes for when nobody is signed in, so the site says so and offers one
 * press: "Say no here too". After signing out nothing is measured and nothing is asked.
 *
 * Twice: an account that declines while signed in (the line in the banner), and a signup whose
 * statistics box was left empty (the line by the profile's switch). The spec switches statistics on
 * itself (`switchStatisticsOn`), so it runs on every build.
 */

import { VIEWPORTS } from '../../../../scripts/e2e/viewports';
import { applyViewport } from '../../../support/e2e/apply-viewport';
import { switchStatisticsOn } from '../../../support/e2e/statistics';

/** The tag Umami's loader injects, matched by the attribute only it sets. */
const TRACKER = 'script[data-website-id]';

/** The consent banner, in either of its two states. */
const BANNER = '[data-test=analytics-consent-banner]';

/** The line, as both places word it. */
const SAYS_NO = 'Your account says no. This browser still says yes for when you are signed out.';

/** Signs out, then loads the page once more: what follows only checks for absences. */
const signOutAndReload = () => {
    cy.logout();
    cy.throughFreshPage(() => {
        cy.reload();
    });
    cy.get('#home-page').should('exist');
    cy.get(BANNER).should('not.exist');
    cy.get(TRACKER).should('not.exist');
};

describe('AC28 · My no counts here too', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        // The global hook answers "denied" for every spec: this visitor has answered nothing.
        cy.clearCookies();
        switchStatisticsOn();
        cy.visit('/en');
        cy.get('[data-test=analytics-consent-accept]').click();
        cy.get(TRACKER).should('exist');
    });

    it('takes a no given while signed in, and takes it to this browser on one press', () => {
        cy.step('signs in, and says no for the account');
        cy.loginAsFast('user');
        cy.intercept('PATCH', '**/account').as('saved');
        cy.visit('/en');
        cy.get('#home-page').should('exist');
        cy.get('[data-test=privacy-choices-link]').click();
        cy.get('[data-test=analytics-consent-text]').should(
            'contain.text',
            'This applies to your account, on every device.'
        );
        cy.get('[data-test=analytics-consent-decline]').click();
        cy.wait('@saved').its('response.statusCode').should('equal', 200);

        cy.step('is told this browser still says yes, and says no here too');
        cy.get(BANNER).should('contain.text', SAYS_NO);
        cy.get('[data-test=analytics-consent-deny-browser]').click();
        cy.get(BANNER).should('not.exist');

        cy.step('signed out, nothing is measured and nothing is asked');
        signOutAndReload();
    });

    it('says so after a signup with the box left empty, on a phone too, and by the switch', () => {
        cy.step('signs up and leaves the statistics box empty');
        cy.visit('/en/signup');
        cy.get('[type=email]').should('not.be.disabled').type('my.no.counts@example.com');
        cy.get('[type=password]').eq(0).type('My_No_Counts_1!');
        cy.get('[type=password]').eq(1).type('My_No_Counts_1!');
        cy.get('[data-test=signup-terms-accepted] input[type=checkbox]').check();
        cy.get('#signup-page button[type="submit"]').click();
        cy.get('#home-page').should('exist');
        cy.get(BANNER).should('contain.text', SAYS_NO);

        cy.step('on a phone both choices are whole, on screen and alike');
        const { width, height } = VIEWPORTS['phone-small'];
        applyViewport('phone-small');
        cy.get(
            '[data-test=analytics-consent-deny-browser], [data-test=analytics-consent-leave-browser]'
        ).should(($choices) => {
            const boxes = $choices.toArray().map((choice) => choice.getBoundingClientRect());
            expect(boxes).to.have.length(2);
            expect(boxes[1].width).to.be.closeTo(boxes[0].width, 1);
            for (const box of boxes) {
                // A finger's 44 px.
                expect(box.height).to.be.at.least(44);
                expect(box.left).to.be.at.least(0);
                expect(box.right).to.be.at.most(width);
                expect(box.bottom).to.be.at.most(height);
            }
            for (const choice of $choices) {
                // Vuetify puts a button's words in this box; it outgrows the button when cut.
                const [label] = Cypress.$(choice).find('.v-btn__content');
                expect(label.scrollWidth, label.textContent ?? '').to.be.at.most(
                    choice.clientWidth
                );
            }
        });
        cy.checkPageA11y('consent banner, the account says no');

        cy.step('the profile says it by its switch, and one press there settles it');
        applyViewport('desktop');
        cy.visit('/en/profile');
        cy.get('[data-test=profile-consent-disagreement]').should('contain.text', SAYS_NO);
        cy.get('[data-test=profile-consent-deny-browser]').click();
        cy.get('[data-test=profile-consent-disagreement]').should('not.exist');
        cy.get(BANNER).should('not.exist');

        cy.step('signed out, nothing is measured and nothing is asked');
        signOutAndReload();
    });
});
