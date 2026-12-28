// requires-module: account, observability, users
/**
 * @module
 * AT5 · Audit page filters. One known action is written (an admin edits a user), then each
 * filter on the audit page is held to it: action and actor narrow to rows that carry them,
 * outcome splits success from failure, an API key that made nothing empties the page (the key's own
 * rows are read in `in7-a-key-has-limits`), a `since` of yesterday keeps the known row, a `since`
 * in the future empties the page, so does an `until` in the past, and reset brings the trail back. Every assertion reads the row's own cells,
 * since the page has no other handle. A whole key typed, pasted or linked into the key box leaves
 * only its public name in the address.
 */

import { datetimeLocalIn } from '../../../support/e2e/integrator';
import { auditHas } from '../../../support/e2e/steps';

/** The slice of a user this story reads. */
interface UserLike {
    id: string;
}

/** Presses search and waits for the trail to answer. */
const search = (): void => {
    cy.get('[data-test=search-submit]').click();
    cy.settleNetwork();
};

/** One day, in milliseconds. */
const DAY_MS = 24 * 60 * 60 * 1000;

/** No row, and no alert: a search that failed shows no row either. */
const nothingFound = (): void => {
    cy.get('[data-test=list-row]').should('not.exist');
    cy.get('#audit-log-page [role=alert]').should('not.exist');
};

/** A key's public name, and a whole key under it: the shape the page cuts, not a minted secret. */
const KEY_NAME = 'sk_a1b2c3d4';

const WHOLE_KEY = `${KEY_NAME}_${'Z'.repeat(43)}`;

/** The address carries the name and no character of the secret. */
const addressHoldsOnlyTheName = (): void => {
    cy.location('search').should('eq', `?audit-credential=${KEY_NAME}`);
};

describe('AT5 · Audit page filters (action, actor, outcome, API key, since, until)', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('action, actor, outcome, since and until each narrow the trail, and reset restores it', () => {
        // The known action: the admin edits the customer's phone.
        cy.accountOf('user').then(({ email }) => {
            cy.apiAs<{ items: UserLike[] }>('admin', 'POST', '/users/search', { email }).then(
                (found) => {
                    const userId = String(found?.items[0]?.id);
                    cy.apiAs('admin', 'PATCH', `/users/${userId}`, { phone: '+390000000005' });
                    // The audit write follows the request: wait until the row is there.
                    auditHas(userId, 'admin.user.updated');
                }
            );
        });
        // A refused login is a `failure` row; the wrong password is the story's own.
        cy.accountOf('user').then(({ email }) => {
            cy.env(['apiUrl']).then(({ apiUrl }) => {
                cy.request({
                    method: 'POST',
                    url: `${String(apiUrl)}/account/login`,
                    body: { email, password: 'Definitely_Wrong1!' },
                    failOnStatusCode: false
                });
            });
        });

        cy.loginAs('admin');
        cy.accountOf('admin').then(({ email }) => {
            cy.apiAs<{ items: UserLike[] }>('admin', 'POST', '/users/search', { email }).then(
                (found) => {
                    const adminId = String(found?.items[0]?.id);
                    cy.trackNetwork();
                    cy.visit('/en/audit');
                    cy.settleNetwork();
                    cy.get('[data-test=list-row]').its('length').as('all');

                    cy.step('action: every row is that action');
                    cy.get('[data-test=filter-action] input').type('admin.user.updated');
                    search();
                    cy.get('[data-test=list-row]').should('have.length.greaterThan', 0);
                    cy.get('[data-test=list-row]').each(($row) => {
                        expect($row.text()).to.contain('admin.user.updated');
                    });
                    cy.get('[data-test=search-reset]').click();
                    cy.settleNetwork();

                    cy.step("actor: every row carries the admin's id");
                    cy.get('[data-test=filter-actor] input').type(adminId);
                    search();
                    cy.get('[data-test=list-row]').should('have.length.greaterThan', 0);
                    cy.get('[data-test=list-row]').each(($row) => {
                        expect($row.text()).to.contain(adminId);
                    });
                    cy.get('[data-test=search-reset]').click();
                    cy.settleNetwork();

                    cy.step('outcome: failure rows and success rows never mix');
                    cy.pickOption('[data-test=filter-outcome]', 'Failure');
                    search();
                    cy.get('[data-test=list-row]').should('have.length.greaterThan', 0);
                    cy.get('[data-test=list-row]').each(($row) => {
                        expect($row.text()).to.contain('failure');
                    });
                    cy.pickOption('[data-test=filter-outcome]', 'Success');
                    search();
                    cy.get('[data-test=list-row]').each(($row) => {
                        expect($row.text()).to.not.contain('failure');
                    });
                    cy.get('[data-test=search-reset]').click();
                    cy.settleNetwork();

                    cy.step(
                        'credential: a key that made nothing leaves nothing, and reset brings it back'
                    );
                    cy.get('[data-test=filter-credential] input').type('sk_nosuchkey');
                    search();
                    nothingFound();
                    cy.get('[data-test=search-reset]').click();
                    cy.settleNetwork();
                    cy.get('[data-test=list-row]').should('have.length.greaterThan', 0);

                    cy.step('since: yesterday keeps the row just written');
                    cy.get('[data-test=filter-action] input').type('admin.user.updated');
                    cy.get('[data-test=filter-since] input').type(datetimeLocalIn(-DAY_MS));
                    search();
                    cy.get('[data-test=list-row]').should('have.length.greaterThan', 0);
                    cy.get('[data-test=search-reset]').click();
                    cy.settleNetwork();

                    cy.step('since: a date in the future leaves nothing');
                    cy.get('[data-test=filter-since] input').type('2099-01-01T00:00');
                    search();
                    nothingFound();

                    cy.step('until: a date in the past leaves nothing');
                    cy.get('[data-test=filter-since] input').clear();
                    cy.get('[data-test=filter-until] input').type('2020-01-01T00:00');
                    search();
                    nothingFound();

                    cy.step('reset: the trail is back');
                    cy.get('[data-test=search-reset]').click();
                    cy.settleNetwork();
                    cy.get('[data-test=list-row]').should('have.length.greaterThan', 0);
                }
            );
        });
    });

    it('a history opened from a person’s page stops naming them after reset', () => {
        cy.loginAs('admin');
        cy.accountOf('user').then(({ email }) => {
            cy.apiAs<{ items: UserLike[] }>('admin', 'POST', '/users/search', { email }).then(
                (found) => {
                    const userId = String(found?.items[0]?.id);
                    cy.trackNetwork();
                    cy.visit(`/en/users/${userId}`);
                    cy.get('[data-test=user-history]').click();
                    cy.contains('h1', `History of ${userId}`).should('exist');
                    cy.location('search').should('eq', `?audit-target=${userId}`);

                    cy.get('[data-test=search-reset]').click();
                    cy.settleNetwork();
                    cy.contains('h1', 'Audit trail').should('exist');
                    cy.location('search').should('eq', '');
                }
            );
        });
    });

    it('a whole key, typed, pasted or linked, leaves only its public name in the address', () => {
        cy.loginAs('admin');
        cy.trackNetwork();
        cy.visit('/en/audit');
        cy.settleNetwork();

        cy.step('typed, one key at a time');
        cy.get('[data-test=filter-credential] input').type(WHOLE_KEY);
        cy.get('[data-test=filter-credential] input').should('have.value', KEY_NAME);
        search();
        addressHoldsOnlyTheName();
        cy.get('[data-test=search-reset]').click();
        cy.settleNetwork();

        cy.step('pasted, in one input event');
        cy.get('[data-test=filter-credential] input').invoke('val', WHOLE_KEY).trigger('input');
        cy.get('[data-test=filter-credential] input').should('have.value', KEY_NAME);
        search();
        addressHoldsOnlyTheName();

        cy.step('carried by an opened link: the address is rewritten');
        cy.visit(`/en/audit?audit-credential=${WHOLE_KEY}`);
        cy.get('[data-test=filter-credential] input').should('have.value', KEY_NAME);
        addressHoldsOnlyTheName();
    });
});
