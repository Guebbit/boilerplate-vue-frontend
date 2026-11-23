/**
 * @module
 * This module's own a11y sweep — the mechanism lives in `tests/support/e2e/a11y-sweep.ts`; this
 * file only names the state to audit. The address book has no page of its own (so no `a11y.cy.ts`,
 * which `tests/cross-cutting/a11y-coverage.spec.ts` keeps for routed modules), its one state is the
 * dialog over the profile page.
 */
import { sweepA11y } from '../../../../../tests/support/e2e/a11y-sweep';

sweepA11y(
    'addresses — signed in',
    [
        {
            /**
             * The address dialog: a modal named by its title, with focus inside it, over a
             * page that must be hidden from the reader while it is up.
             */
            name: 'profile, address dialog open',
            route: '/en/profile',
            prepare: () => {
                cy.get('[data-test=address-add]').click();
                cy.get('[data-test=address-dialog]').should('be.visible');
            }
        }
    ],
    'user'
);
