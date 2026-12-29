// requires-module: account, api-keys, observability, webhooks
/**
 * @module
 * IN7 · A key has limits. The admin cannot hand a key a permission the admin does not hold; a key
 * minted with one write can make that write and nothing else, not even read it back. A key never
 * reaches the routes that belong to a person's session, and once its expiry passes it stops.
 *
 * The revoke question links to the trail filtered on the key; opened (and cancelled), that trail
 * shows the webhook the key made, named by the key.
 *
 * The expiry steps move the demo backend's clock (`cy.travel`), so they run on demo only; live, the
 * story ends at the session-only routes. The "Expired" chip is the server's `status`; the browser's
 * clock is moved as well (`cy.clock`) so the app signs out its own idle staff session.
 */
import { requestWithKey } from '../../../support/e2e/harness';
import { datetimeLocalIn, seededSubscription } from '../../../support/e2e/integrator';

/** One hour, in milliseconds: how long the key lives, and how far past it the clock jumps twice over. */
const HOUR_MS = 60 * 60 * 1000;

/** A permission the admin does not hold: a platform key, which no shop role carries. */
const NOT_THE_ADMINS = 'read:ObservabilitySnapshot';

/** The one write the key is given. */
const GIVEN = 'create:WebhookSubscription';

/** What the subscribed event's stream needs: a webhook can only carry events its writer may read. */
const READS_THE_EVENT = 'read:User';

/** A name for the key, unique enough that two runs on one backend never read each other's row. */
const KEY_NAME = `in7-writer-${String(Date.now())}`;

/**
 * The address the key subscribes: a path on the demo receiver's own origin, the one the SSRF guard
 * lets a private address through. Set once the receiver's address is read from the seed.
 */
let subscribed = '';

describe('IN7 · A key has limits', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('is refused a permission its minter lacks, writes only what it was given, and expires', () => {
        cy.step('the admin tries to mint a key with a permission the admin does not hold');
        cy.loginAs('admin');
        seededSubscription().then(({ url }) => {
            subscribed = `${new URL(url).origin}/in7-${String(Date.now())}`;
        });
        cy.visit('/en/api-keys/create');
        cy.get('[data-test=api-key-name] input').type(KEY_NAME);
        cy.get('[data-test=api-key-permissions] input:not([type=hidden])').type(
            `${NOT_THE_ADMINS}{enter}`
        );
        cy.get('[data-test=api-key-expires-at] input').type(datetimeLocalIn(HOUR_MS));
        cy.get('form').submit();
        cy.get('[data-test=api-key-permissions]').should(
            'contain.text',
            `Cannot be given to this key: ${NOT_THE_ADMINS}`
        );
        cy.get('[data-test=secret-reveal]').should('not.exist');

        cy.step('a key with one write and an hour to live is minted');
        cy.reload();
        cy.get('[data-test=api-key-name] input').type(KEY_NAME);
        cy.get('[data-test=api-key-permissions] input:not([type=hidden])').type(`${GIVEN}{enter}`);
        cy.get('[data-test=api-key-permissions] input:not([type=hidden])').type(
            `${READS_THE_EVENT}{enter}`
        );
        cy.get('[data-test=api-key-expires-at] input').type(datetimeLocalIn(HOUR_MS));
        cy.get('form').submit();
        cy.get('[data-test=secret-reveal-value]')
            .invoke('text')
            .then((text) => text.trim())
            .then((secret) => {
                cy.get('[data-test=secret-reveal-confirm-saved] input').click();
                cy.get('[data-test=secret-reveal-continue]').click();
                cy.get('#api-keys-list-page').should('exist');

                cy.step('it makes the write it was given');
                requestWithKey(secret, 'POST', '/webhooks/subscriptions', {
                    url: subscribed,
                    eventTypes: ['user.updated']
                })
                    .its('status')
                    .should('equal', 201);

                cy.step('it cannot read that write back, nor reach what belongs to a session');
                requestWithKey(secret, 'GET', '/webhooks/subscriptions')
                    .its('status')
                    .should('equal', 403);
                requestWithKey(secret, 'GET', '/account').its('status').should('equal', 401);
                requestWithKey(secret, 'POST', '/api-keys', {
                    name: 'a key minted by a key',
                    permissions: [GIVEN]
                })
                    .its('status')
                    .should('equal', 401);

                cy.step('the admin sees what the key made');
                cy.visit('/en/webhooks/subscriptions');
                cy.contains('[data-test=list-row]', subscribed).should('exist');

                cy.step('the revoke question links to what the key did; cancelled, the key stays');
                cy.visit('/en/api-keys');
                cy.contains('[data-test=list-row]', KEY_NAME).within(() => {
                    cy.get('[data-test=row-revoke]').click();
                });
                cy.get('[data-test=app-dialog-link]')
                    .should('have.attr', 'target', '_blank')
                    .invoke('attr', 'href')
                    .then((href) => {
                        cy.get('[data-test=app-dialog-cancel]').click();

                        cy.step('the trail behind that link shows the webhook the key made');
                        cy.visit(String(href));
                        /**
                         * `sk_` + the 8-character prefix: the name the trail stores. Sliced, never
                         * split on `_`: the prefix is base64url and may hold one.
                         */
                        cy.contains(
                            '[data-test=list-row]',
                            'admin.webhook_subscription.created'
                        ).within(() => {
                            cy.get('[data-test=audit-credential]').should(
                                'have.text',
                                secret.slice(0, 11)
                            );
                        });
                    });

                cy.step('the key list says it was used, and is still active');
                cy.visit('/en/api-keys');
                cy.contains('[data-test=list-row]', KEY_NAME).within(() => {
                    cy.get('[data-test=api-key-last-used]').should('have.attr', 'data-used', 'yes');
                    cy.get('[data-test=api-key-status]').should(
                        'have.attr',
                        'data-status',
                        'active'
                    );
                });

                cy.env(['liveProfile']).then(({ liveProfile }) => {
                    if (liveProfile === true) return;

                    cy.step('two hours on, the backend refuses the key');
                    cy.travel(2 * HOUR_MS);
                    requestWithKey(secret, 'POST', '/webhooks/subscriptions', {
                        url: `${subscribed}-late`,
                        eventTypes: ['user.updated']
                    })
                        .its('status')
                        .should('equal', 401);

                    cy.step('and the list says Expired');
                    cy.clock(Date.now() + 2 * HOUR_MS, ['Date']);
                    /**
                     * Two hours idle ended the admin's staff session (30 minutes): the app signs
                     * itself out and loads the login page, so wait for that and sign in again.
                     */
                    cy.get('#login-page').should('exist');
                    cy.loginAs('admin');
                    cy.visit('/en/api-keys');
                    cy.contains('[data-test=list-row]', KEY_NAME).within(() => {
                        cy.get('[data-test=api-key-status]').should(
                            'have.attr',
                            'data-status',
                            'expired'
                        );
                    });
                });
            });
    });
});
