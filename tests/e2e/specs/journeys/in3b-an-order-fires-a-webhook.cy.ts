// requires-module: account, cart, orders, products, webhooks
/**
 * @module
 * IN3b · An order fires a webhook. A customer buys something through the storefront; the shop's
 * receiver is told, in a payload that names the order, signed so that the subscription's secret
 * verifies it. The delivery log's row is about the ORDER: an order event is ordered by its order,
 * so that is the record the row opens.
 *
 * The shop's half of IN3: the signing, rotation and replay story is there, on a note. Same two
 * profiles: live delivers at once to a real `webhook-tester`, demo waits for the retry sweep.
 */
import { DEMO_WEBHOOK_SECRET } from '../../../../scripts/e2e/webhook-demo-secret';
import { forgetWebhooks, webhooksReceived } from '../../../support/e2e/harness';
import {
    deliveriesOf,
    eventOf,
    expectVerifiesUnder,
    newDelivery,
    seededSubscription
} from '../../../support/e2e/integrator';
import { addToCartFromStorefront, eventually, idFromLocation } from '../../../support/e2e/steps';

/** The row whose Replay button names `deliveryId`, in the delivery log. */
const rowOf = (deliveryId: string): Cypress.Chainable<JQuery> =>
    cy
        .get(`[data-test=webhook-delivery-replay][aria-label*="${deliveryId}"]`)
        .closest('[data-test=webhook-delivery-row]');

describe('IN3b · An order fires a webhook', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('delivers the order to the receiver, signed', () => {
        seededSubscription().then((subscription) => {
            forgetWebhooks();

            cy.step('a customer buys something');
            cy.loginAs('user');
            addToCartFromStorefront('product.rich');
            cy.goToCart();
            cy.checkoutWith('pickup');
            cy.get('#order-target').should('exist');

            idFromLocation().then((orderId) => {
                cy.step('the admin finds an order.created row in the delivery log');
                newDelivery(subscription.id, orderId).then((delivery) => {
                    expect(delivery.eventType).to.equal('order.created');
                    cy.switchUser('admin');
                    cy.visit(`/en/webhooks/deliveries?subscriptionId=${subscription.id}`);
                    rowOf(delivery.id).within(() => {
                        cy.get('[data-test=webhook-delivery-event]').should(
                            'have.text',
                            'order.created'
                        );
                    });

                    cy.env(['liveProfile']).then(({ liveProfile }) => {
                        if (liveProfile === true) {
                            cy.step('live: the broker delivers it, so the row settles');
                            eventually(
                                () => deliveriesOf(subscription.id),
                                (rows) =>
                                    rows.find((row) => row.id === delivery.id)?.status ===
                                    'succeeded'
                            );
                            return;
                        }
                        cy.step('demo: nothing sends it until the retry sweep runs');
                        cy.runJob('sweep-webhook-retries');
                        cy.reload();
                        rowOf(delivery.id).within(() => {
                            cy.get('[data-test=webhook-delivery-status]').should(
                                'have.attr',
                                'data-status',
                                'succeeded'
                            );
                        });
                    });

                    cy.step('the receiver has the order, and the signature verifies');
                    // A live tester keeps older sessions' requests too: pick this order's.
                    eventually(
                        () =>
                            webhooksReceived(subscription.url).then((received) =>
                                received.filter(
                                    (request) => eventOf(request).data.orderId === orderId
                                )
                            ),
                        (received) => received.length > 0
                    ).then((received) => {
                        expect(received, 'one delivery of the order').to.have.length(1);
                        expect(eventOf(received[0]).type).to.equal('order.created');
                        expect(received[0].headers['webhook-id']).to.equal(delivery.eventId);
                        expectVerifiesUnder(received[0], [
                            { secret: DEMO_WEBHOOK_SECRET, verifies: true }
                        ]);
                    });
                });
            });
        });
    });
});
