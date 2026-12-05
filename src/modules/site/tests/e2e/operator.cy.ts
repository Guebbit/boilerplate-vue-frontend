/**
 * @module
 * Who runs the site, as a visitor reads it: the footer line on every page, and the identity block
 * on the Legal notice and the Privacy page. The operator is the deployment's own
 * (`NODE_LEGAL_*`), so the expected text is read from `GET /config`, the one place it is sent.
 */

/** The slice of `GET /config` `operator` this spec reads. */
interface Operator {
    legalName: string;
    vatNumber?: string;
    street: string;
    city: string;
    email: string;
}

/**
 * What the backend says the operator is.
 *
 * @returns a chain yielding the operator, as the public config sends it
 */
const operatorFromConfig = (): Cypress.Chainable<Operator> =>
    cy
        .env(['apiUrl'])
        .then(({ apiUrl }) => cy.request<{ operator: Operator }>(`${String(apiUrl)}/config`))
        .then((response) => response.body.operator);

describe('Site · the operator', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('names the operator in the footer, with the VAT number when it has one', () => {
        operatorFromConfig().then((operator) => {
            cy.visit('/en');

            cy.get('[data-test=footer-operator]').should('contain.text', operator.legalName);
            if (operator.vatNumber)
                cy.get('[data-test=footer-operator]').should('contain.text', operator.vatNumber);
        });
    });

    it('prints the operator’s name, address and email on the legal notice and the privacy page', () => {
        operatorFromConfig().then((operator) => {
            for (const path of ['/en/legal', '/en/privacy']) {
                cy.visit(path);

                cy.get('[data-test=operator-identity]')
                    .should('contain.text', operator.legalName)
                    .and('contain.text', operator.street)
                    .and('contain.text', operator.city)
                    .and('contain.text', operator.email);
            }
        });
    });
});
