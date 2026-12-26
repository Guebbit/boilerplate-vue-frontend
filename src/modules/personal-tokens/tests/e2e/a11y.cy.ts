/**
 * @module
 * Cypress a11y sweep route list for the personal-tokens module, run through the shared `sweepA11y`
 * helper twice: the person's own pages as the customer, who holds the seeded token, and the staff
 * list as the admin.
 *
 * There is no detail or edit page, so the states worth a sweep are the list with a row, the empty
 * list, the create form and its errors, the one-time secret, and the staff list plain and filtered.
 */
import { sweepA11y } from '../../../../../tests/support/e2e/a11y-sweep';

/** A `datetime-local` value a week ahead — the create form requires an expiry. */
const weekAhead = (): string => new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 16);

sweepA11y(
    'personal-tokens',
    [
        { name: 'own list, with a token', route: '/en/account/personal-tokens' },
        {
            name: 'own list, empty',
            route: () => {
                cy.intercept(
                    {
                        method: 'GET',
                        url: '**/account/personal-tokens*',
                        resourceType: 'xhr'
                    },
                    {
                        statusCode: 200,
                        body: {
                            items: [],
                            meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 1 }
                        }
                    }
                );
                return cy.wrap('/en/account/personal-tokens', { log: false });
            },
            prepare: () => {
                cy.get('.v-data-table-rows-no-data').should('be.visible');
                cy.get('[data-test=list-row]').should('not.exist');
            }
        },
        ['create', '/en/account/personal-tokens/create'],
        {
            /**
             * Submitted empty: every field shows its error, and an error message has to be
             * associated with its field (`aria-describedby`) and announced, not only coloured.
             */
            name: 'create, submitted empty',
            route: '/en/account/personal-tokens/create',
            prepare: () => {
                cy.get('form button[type=submit]').click();
                cy.get('.v-messages__message').should('be.visible');
            }
        },
        {
            // The one-time secret modal is named by its title (WCAG 4.1.2).
            name: 'create, secret revealed',
            route: '/en/account/personal-tokens/create',
            prepare: () => {
                cy.get('[data-test=personal-token-name] input').type('a11y token');
                cy.pickOption('[data-test=personal-token-permissions]', 'Your account: read');
                cy.get('body').type('{esc}');
                cy.get('[data-test=personal-token-expires-at] input').type(weekAhead());
                cy.get('form').submit();
                cy.get('[data-test=secret-reveal]').should('be.visible');
            }
        }
    ],
    'user'
);

sweepA11y(
    'personal-tokens, staff',
    [
        ['every token', '/en/personal-tokens'],
        {
            name: "one person's tokens",
            route: () =>
                cy.accountInRole('user').then(({ id }) => `/en/personal-tokens?owner=${id}`),
            prepare: () => {
                cy.get('[data-test=personal-token-owner-chip]').should('be.visible');
            }
        }
    ],
    'admin'
);
