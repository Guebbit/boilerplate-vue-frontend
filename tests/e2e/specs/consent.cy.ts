// requires-module: none
/**
 * The analytics consent banner, end to end: Umami's tag must not load before a yes, a decline
 * must keep it out, and the footer's "Privacy choices" link must let the visitor change their mind.
 *
 * The spec switches statistics on itself (`switchStatisticsOn`), so it runs on every build, one
 * with no Umami configured included.
 */

import { VIEWPORTS } from '../../../scripts/e2e/viewports';
import { applyViewport } from '../../support/e2e/apply-viewport';
import { switchStatisticsOn } from '../../support/e2e/statistics';

/** The banner's two choices. */
const CHOICES = '[data-test=analytics-consent-decline], [data-test=analytics-consent-accept]';

/**
 * Where the open banner starts: what a visitor needs must be able to stand above it. The checks
 * allow one pixel, since the banner's height is a fraction and scrolling rounds.
 */
const bannerTop = () =>
    Cypress.$('[data-test=analytics-consent-banner]')[0].getBoundingClientRect().top;

/** The tag Umami's loader injects, matched by the attribute only it sets. */
const TRACKER = 'script[data-website-id]';

describe('Analytics consent', () => {
    beforeEach(() => {
        // The global hook answers "denied" for every spec; this one starts as a first-time visitor.
        cy.clearCookies();
        // An earlier spec's sign-in may have put its cookie answer on the account: no banner then.
        cy.restore();
        switchStatisticsOn();
        cy.visit('/en');
        cy.get('#home-page').should('exist');
    });

    it('asks first and loads no tracker before an answer', () => {
        cy.get('[data-test=analytics-consent-banner]').should('be.visible');
        cy.get(TRACKER).should('not.exist');
    });

    for (const size of ['phone', 'phone-small', 'phone-landscape'] as const) {
        it(`leaves the page in sight on a ${size}, both choices on screen and alike`, () => {
            const { width, height } = VIEWPORTS[size];
            applyViewport(size);

            cy.get('[data-test=analytics-consent-banner]').should(($banner) => {
                expect($banner[0].getBoundingClientRect().height).to.be.at.most(height * 0.6);
            });
            cy.get(CHOICES).should(($choices) => {
                const boxes = $choices.toArray().map((choice) => choice.getBoundingClientRect());
                expect(boxes).to.have.length(2);
                expect(boxes[1].width).to.be.closeTo(boxes[0].width, 1);
                expect(boxes[1].height).to.be.closeTo(boxes[0].height, 1);
                for (const box of boxes) {
                    // A finger's 44 px.
                    expect(box.height).to.be.at.least(44);
                    expect(box.left).to.be.at.least(0);
                    expect(box.right).to.be.at.most(width);
                    expect(box.top).to.be.at.least(0);
                    expect(box.bottom).to.be.at.most(height);
                }
            });
        });
    }

    for (const size of ['phone', 'phone-small', 'phone-landscape'] as const) {
        it(`scrolls the page's end clear of the banner on a ${size}, and stops no focus under it`, () => {
            applyViewport(size);

            // Retried: the room follows the banner's measured height, so the page's end moves.
            cy.window().should((win) => {
                const page = win.document.documentElement;
                page.scrollTo({ top: page.scrollHeight, behavior: 'instant' });
                const link = page.querySelector('[data-test=privacy-choices-link]');
                expect(link?.getBoundingClientRect().bottom, 'the last link').to.be.at.most(
                    bannerTop() + 1
                );
            });
            // From the top, so the walk has to scroll each control clear of the banner itself.
            cy.window().then((win) => win.scrollTo({ top: 0, behavior: 'instant' }));
            cy.checkFocusWalk('home, consent banner open', { viewport: size });
        });

        it(`reaches every entry of the drawer with the banner open on a ${size}`, () => {
            // Signed in: Logout is the drawer's last entry.
            cy.loginAs('admin');
            applyViewport(size);
            cy.get('[aria-controls=app-drawer]').click();
            // Its first entry, not the drawer: the banner lies on the drawer's middle, by design,
            // and Cypress calls a fixed box hidden when its centre is covered.
            cy.get('#app-drawer a').first().should('be.visible');

            cy.get('#app-drawer').should(($drawer) => {
                // By box, not `:visible`: Cypress calls an entry scrolled out of its list hidden.
                const entries = $drawer
                    .find('a, [role=button]')
                    .toArray()
                    .filter((entry) => entry.getClientRects().length > 0);
                expect(entries).to.have.length.greaterThan(2);
                for (const entry of entries) {
                    entry.scrollIntoView({ block: 'nearest', behavior: 'instant' });
                    const { bottom } = entry.getBoundingClientRect();
                    expect(bottom, entry.textContent ?? '').to.be.at.most(bannerTop() + 1);
                }
            });

            // No `force`: a banner lying on the entry fails the click.
            cy.throughFreshPage(() => {
                cy.contains('#app-drawer [role=button]', 'Logout').click();
            });
            cy.get('[data-test=user-menu]').should('not.exist');
        });
    }

    it('scrolls a text too long for a small phone, and passes axe with the banner open', () => {
        applyViewport('phone-small');

        cy.get('[data-test=analytics-consent-text]').scrollTo('bottom');
        cy.get('[data-test=analytics-consent-text]').its('0.scrollTop').should('be.greaterThan', 0);
        // Every other sweep answers the banner first: this is the one look axe gets at it.
        cy.checkPageA11y('consent banner open');
    });

    it('loads the tracker after Accept', () => {
        cy.get('[data-test=analytics-consent-accept]').click();

        cy.get('[data-test=analytics-consent-banner]').should('not.exist');
        cy.get(TRACKER).should('exist');
    });

    it('keeps the tracker out after Decline, across a reload', () => {
        cy.get('[data-test=analytics-consent-decline]').click();
        // Waited for: both checks below are absences, true at once of a page not drawn yet.
        cy.throughFreshPage(() => {
            cy.reload();
        });
        cy.get('#home-page').should('exist');

        cy.get('[data-test=analytics-consent-banner]').should('not.exist');
        cy.get(TRACKER).should('not.exist');
    });

    it('lets a visitor who accepted withdraw through "Privacy choices"', () => {
        cy.get('[data-test=analytics-consent-accept]').click();
        cy.get('[data-test=privacy-choices-link]').click();
        cy.get('[data-test=analytics-consent-banner]').should('be.visible');

        cy.get('[data-test=analytics-consent-decline]').click();
        cy.window().then((win) => {
            expect(win.localStorage.getItem('umami.disabled')).to.equal('1');
        });
        cy.throughFreshPage(() => {
            cy.reload();
        });
        cy.get('#home-page').should('exist');
        cy.get(TRACKER).should('not.exist');
    });
});
