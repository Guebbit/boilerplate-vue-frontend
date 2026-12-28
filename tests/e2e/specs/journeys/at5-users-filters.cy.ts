// requires-module: account, users
/**
 * @module
 * AT5 · Users list filters. Email, id, active, text and deleted each narrow the list to the rows
 * that match, and "reset" restores it. The seeded customer is the witness; the seeded banned account
 * keeps "Inactive" from being empty, and one account is soft-deleted for "Deleted only".
 */
import { listedIds, resetSearch, submitSearch } from '../../../support/e2e/steps';

/** The slice of a user this story reads. */
interface UserLike {
    id: string;
}

describe('AT5 · Users list filters', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.loginAs('admin');
        cy.trackNetwork();
        cy.visit('/en/users');
        cy.settleNetwork();
    });

    it('email, active, deleted and text narrow the list, and reset restores it', () => {
        cy.accountOf('user').then(({ email }) => {
            cy.apiAs<{ items: UserLike[] }>('admin', 'POST', '/users/search', { email }).then(
                (found) => {
                    const customerId = String(found?.items[0]?.id);
                    listedIds().then((all) => {
                        cy.step('email: exactly the customer');
                        cy.get('[data-test=filter-email] input').type(email);
                        submitSearch();
                        listedIds().should('deep.equal', [customerId]);
                        resetSearch();
                        listedIds().should('deep.equal', all);

                        cy.step('id: exactly that user');
                        cy.get('[data-test=filter-id] input').type(customerId);
                        submitSearch();
                        listedIds().should('deep.equal', [customerId]);
                        resetSearch();

                        cy.step('inactive: the banned account is there, the customer is not');
                        cy.pickOption('[data-test=filter-active]', 'Inactive');
                        submitSearch();
                        listedIds().should('not.include', customerId);
                        cy.get('[data-test=list-row]').should('have.length.greaterThan', 0);
                        // The page is ten rows, so the customer is held to by id rather than hoped for on page one.
                        cy.get('[data-test=filter-id] input').type(customerId);
                        cy.pickOption('[data-test=filter-active]', 'Active');
                        submitSearch();
                        listedIds().should('deep.equal', [customerId]);
                        cy.pickOption('[data-test=filter-active]', 'Inactive');
                        submitSearch();
                        listedIds().should('deep.equal', []);
                        resetSearch();

                        cy.step(
                            "text: matches the email's local part, and only users that hold it"
                        );
                        cy.get('[data-test=filter-text] input').type(email.split('@', 1)[0]);
                        submitSearch();
                        listedIds().should('include', customerId);
                        listedIds().should('have.length.lessThan', all.length);
                        resetSearch();

                        cy.step('deleted: "Deleted only" lists the soft-deleted account, no other');
                        cy.accountInRole('secondUser').then(({ id: goneId }) => {
                            cy.apiAs('admin', 'DELETE', `/users/${goneId}`);
                            cy.pickOption('[data-test=filter-deleted]', 'Deleted only');
                            submitSearch();
                            listedIds().should('deep.equal', [goneId]);
                            cy.get('[data-test=row-deleted]').should('have.length', 1);
                            cy.get('[data-test=filter-id] input').type(customerId);
                            submitSearch();
                            listedIds().should('deep.equal', []);
                        });

                        cy.step('a colleague deactivates the person on screen; Search shows it');
                        resetSearch();
                        cy.get('[data-test=filter-email] input').type(email);
                        submitSearch();
                        cy.get('[data-test=list-row]').should('contain.text', 'Enabled');
                        cy.apiAs('admin', 'POST', `/users/${customerId}/deactivate`);
                        submitSearch();
                        cy.get('[data-test=list-row]').should('contain.text', 'Disabled');
                    });
                }
            );
        });
    });
});
