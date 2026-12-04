// requires-module: account, addresses, orders
/**
 * @module
 * AC6b · My data holds my orders. The shop's half of AC6: the export file also holds the
 * customer's address book and their orders, and none of somebody else's.
 *
 * Needs the mail outbox for the link.
 */
import { exportLinkOf } from '../../../support/e2e/commands';

/** What the download sends, as far as this journey reads it. */
interface ExportData {
    addresses: unknown[];
    orders: { id: string; userId: string; email: string }[];
}

describe('AC6b · My data holds my orders', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('the export file holds the customer’s address book and orders, and no other shopper’s', () => {
        cy.skipUnlessMailbox();
        cy.step('the customer asks for the export from the profile');
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.intercept('POST', '**/account/export').as('export');
        cy.get('[data-test=profile-export-data] button').click();
        cy.wait('@export').its('response.statusCode').should('equal', 202);

        cy.step('the mailed link offers the file, and the file is downloaded');
        cy.intercept('GET', '**/account/export/file').as('download');
        cy.accountOf('user').then(({ email }) => {
            cy.emailTo(email).then((mail) => {
                cy.visit(exportLinkOf(mail));
            });
        });
        cy.get('[data-test=account-export-download]').click();
        cy.wait('@download')
            .its('response')
            .then((answer) => {
                // The body is the export document itself, the shape `ExportData` names.
                const data = answer?.body as ExportData;

                cy.step('it holds the customer’s address book and orders, each one theirs');
                expect(data.addresses, 'the address book').to.have.length.greaterThan(0);
                expect(data.orders, 'the orders').to.have.length.greaterThan(0);
                cy.accountInRole('user').then(({ id, email }) => {
                    for (const order of data.orders) {
                        expect(order.userId, 'an order’s owner').to.equal(id);
                        expect(order.email, 'an order’s email').to.equal(email);
                    }
                });
                cy.subjectId('order.paid').then((paid) => {
                    expect(data.orders.map(({ id }) => id)).to.include(paid);
                });

                cy.step('and not an order of somebody else');
                cy.subjectId('order.otherPending').then((anotherShoppersOrder) => {
                    expect(data.orders.map(({ id }) => id)).not.to.include(anotherShoppersOrder);
                });
            });
    });
});
