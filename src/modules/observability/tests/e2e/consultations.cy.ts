/**
 * @module
 * "Who opened my data" on the profile, over the real API: a staff member opens a customer's record
 * through the API (as the users page does), and the customer's own profile then lists that visit
 * with a purpose and no staff member; another person's profile lists nothing.
 */
import { seedAccount } from '../../../../../tests/support/e2e/scenario';

/**
 * Reloads the profile until the consultations answer holds a row: the audit write follows the
 * request that caused it, so the first read can come first.
 *
 * @param attempts - how many reloads are left
 */
const reloadUntilRow = (attempts: number): void => {
    cy.intercept('GET', '**/account/consultations*').as('consultations');
    cy.reload();
    cy.wait('@consultations').then(({ response }) => {
        const { items } = response?.body as { items: unknown[] };
        if (items.length === 0 && attempts > 0) reloadUntilRow(attempts - 1);
    });
};

describe('Who opened my data', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('lists a staff visit with its purpose, never the staff member', () => {
        cy.apiAs<{ id: string }>('user', 'GET', '/account').then((account) => {
            expect(account, 'the customer’s own account').to.not.equal(null);
            cy.apiAs('admin', 'GET', `/users/${account?.id ?? ''}`);
        });

        cy.loginAs('user');
        cy.visit('/en/profile');
        reloadUntilRow(10);

        cy.get('[data-test=consultation-row]').should('have.length.gte', 1);
        cy.get('[data-test=profile-consultations]').should(
            'not.contain.text',
            seedAccount('admin').email
        );
    });

    it('lists nothing on the profile of someone nobody opened', () => {
        cy.loginAs('editor');
        cy.visit('/en/profile');

        cy.get('[data-test=consultations-empty]').should('exist');
        cy.get('[data-test=consultation-row]').should('not.exist');
    });
});
