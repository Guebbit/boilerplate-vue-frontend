// requires-module: account, notes, webhooks
/**
 * @module
 * IN4 · Replay while the endpoint is down or switched off, from the delivery log. A failed row that
 * is replayed and then arrives is IN8's last step.
 *
 * An endpoint that is down: each Replay is one more attempt, counted and explained on the row.
 * An endpoint the shop switched off: the log offers no Replay and the server refuses one (409),
 * and once it is switched back on, the same Replay delivers it to the receiver. The receiver is the backend's seeded
 * `https://` subscription, so the switch is made in its own edit form.
 *
 * Replay is synchronous and re-sends against the subscription as it stands now, so it needs no
 * broker. The dead endpoint is a path on the receiver's own origin that contains `dead`: the SSRF
 * guard exempts that origin, so it can be subscribed to, and both sinks answer such a path with 503.
 */
import { loginDevice, webhooksReceived } from '../../../support/e2e/harness';
import {
    deliveryNow,
    eventOf,
    newDelivery,
    publishNote,
    seededSubscription,
    sinkEndpoint,
    setEnabledOnTheDetailPage
} from '../../../support/e2e/integrator';
import { eventually, refusedWith } from '../../../support/e2e/steps';

/**
 * The path of an endpoint that is down: on the demo receiver's own origin, the only address the SSRF
 * guard lets a private address through. Both sinks answer a path containing `dead` with 503: the
 * demo one in `scripts/e2e/webhook-sink.ts`, the live one in the backend's
 * `docker/webhook-tester-tls.Caddyfile`.
 */
const DEAD_PATH = '/in4-dead';

/**
 * What a delivery to that endpoint reports: the connection refused where no receiver is listening
 * (a single-process demo run hosts none), or the receiver's own 5xx where one is.
 */
const DOWN = /ECONNREFUSED|Endpoint answered 5\d\d/;

/** The row of one delivery in the log, found by the id its Replay button names. */
const replayButtonOf = (deliveryId: string): Cypress.Chainable<JQuery> =>
    cy.get(`[data-test=webhook-delivery-replay][aria-label*="${deliveryId}"]`);

/**
 * Presses Replay on one delivery and waits for the backend to have answered it.
 *
 * @param deliveryId - which row
 */
const replayInTheLog = (deliveryId: string): void => {
    cy.intercept('POST', '**/webhooks/deliveries/*/replay').as('replay');
    replayButtonOf(deliveryId).click();
    cy.wait('@replay').its('response.statusCode').should('equal', 200);
};

/**
 * Opens the delivery log narrowed to one subscription.
 *
 * @param subscriptionId - whose rows
 */
const openTheLogOf = (subscriptionId: string): void => {
    cy.visit(`/en/webhooks/deliveries?subscriptionId=${subscriptionId}`);
    cy.get('#webhook-deliveries-page').should('exist');
};

describe('IN4 · Replay while the endpoint is down or switched off', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('counts each Replay while the endpoint is down, and offers none while it is switched off', () => {
        seededSubscription().then((seeded) => {
            cy.step('an endpoint that is down, and a note that announces itself to it');
            sinkEndpoint(DEAD_PATH)
                .then((deadUrl) =>
                    cy.apiAs<{ id: string }>('admin', 'POST', '/webhooks/subscriptions', {
                        url: deadUrl,
                        eventTypes: ['note.published']
                    })
                )
                .then((dead) => {
                    if (!dead) throw new Error('IN4: the dead subscription was not created');
                    publishNote()
                        .then((noteId) => newDelivery(dead.id, noteId))
                        .then((delivery) => {
                            cy.loginAs('admin');
                            openTheLogOf(dead.id);

                            cy.env(['liveProfile']).then(({ liveProfile }) => {
                                if (liveProfile === true) {
                                    cy.step(
                                        'live: the broker has already tried it once, and failed'
                                    );
                                    eventually(
                                        () => deliveryNow(dead.id, delivery.id),
                                        (row) => row.error !== undefined,
                                        'the broker’s failed first try'
                                    );
                                    return;
                                }
                                cy.step(
                                    'demo: nothing has tried it, so the first Replay is the first try'
                                );
                                replayInTheLog(delivery.id);
                            });

                            cy.step('the row says it failed, and why');
                            deliveryNow(dead.id, delivery.id).then((failed) => {
                                expect(failed.error, 'why it failed').to.match(DOWN);
                                expect(failed.status, 'still waiting for a retry').to.equal(
                                    'pending'
                                );
                                cy.reload();
                                replayButtonOf(delivery.id)
                                    .closest('[data-test=webhook-delivery-row]')
                                    .within(() => {
                                        cy.get('[data-test=webhook-delivery-status]').should(
                                            'have.attr',
                                            'data-status',
                                            'pending'
                                        );
                                        cy.contains(DOWN).should('exist');
                                    });

                                cy.step('another Replay is another attempt');
                                replayInTheLog(delivery.id);
                                deliveryNow(dead.id, delivery.id).then((again) => {
                                    expect(again.attempt, 'one more attempt').to.equal(
                                        failed.attempt + 1
                                    );
                                    expect(again.error).to.match(DOWN);
                                });
                            });
                        });
                });

            cy.step('the shop switches its own endpoint off, and a note is published');
            publishNote().then((noteId) => {
                newDelivery(seeded.id, noteId).then((delivery) => {
                    cy.env(['liveProfile']).then(({ liveProfile }) => {
                        if (liveProfile !== true) return;
                        // Live, the broker is mid-delivery: a Replay now could meet its lease (409).
                        eventually(
                            () => deliveryNow(seeded.id, delivery.id),
                            (row) => row.status === 'succeeded',
                            'the broker’s own delivery, before the switch-off'
                        );
                    });
                    setEnabledOnTheDetailPage(seeded.id, seeded.url, false);

                    cy.step('while it is off the log offers no Replay, and the server refuses one');
                    openTheLogOf(seeded.id);
                    cy.get('[data-test=webhook-delivery-row]').should('exist');
                    replayButtonOf(delivery.id).should('not.exist');
                    loginDevice('admin').then((device) => {
                        refusedWith(
                            device,
                            'POST',
                            `/webhooks/deliveries/${delivery.id}/replay`,
                            undefined,
                            409,
                            'WEBHOOK_SUBSCRIPTION_DISABLED'
                        );
                    });

                    cy.step('back on, the same Replay delivers it to the receiver');
                    setEnabledOnTheDetailPage(seeded.id, seeded.url, true);
                    openTheLogOf(seeded.id);
                    const arrivals = () =>
                        webhooksReceived(seeded.url).then((received) =>
                            received.filter((request) => eventOf(request).data.noteId === noteId)
                        );
                    arrivals().then((already) => {
                        replayInTheLog(delivery.id);
                        eventually(
                            arrivals,
                            (received) => received.length > already.length,
                            'the replayed delivery at the receiver'
                        );
                    });
                    replayButtonOf(delivery.id)
                        .closest('[data-test=webhook-delivery-row]')
                        .within(() => {
                            cy.get('[data-test=webhook-delivery-status]').should(
                                'have.attr',
                                'data-status',
                                'succeeded'
                            );
                            cy.contains('Subscription is disabled').should('not.exist');
                        });
                });
            });
        });
    });
});
