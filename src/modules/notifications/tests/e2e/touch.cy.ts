/**
 * @module
 * The notifications bell under touch: a tap at tablet width opens the panel. Lives here, not in
 * the shell's touch spec, so a build without this module does not run it.
 * @see docs/build/touch-testing.md
 */
import { applyViewport } from '../../../../../tests/support/e2e/apply-viewport';

describe('notifications touch', () => {
    it('opens the notifications panel by a tap at tablet width', () => {
        cy.loginAs('user');
        cy.visit('/en');
        applyViewport('tablet');
        cy.get('h1').should('exist');

        cy.get('[data-test=notifications-bell]').tap();

        cy.get('[data-test=notifications-panel]').should('be.visible');
    });
});
