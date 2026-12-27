// requires-module: account, notes, webhooks
/**
 * @module
 * IN3 · A note fires a webhook, and it arrives signed. A note is published; the shop's receiver is
 * told, in a payload that names the note, signed so that the subscription's secret verifies it.
 * That secret is rotated and the next delivery verifies under both the old and the new; after the
 * old one is removed, only the new. The delivery log's row opens the note.
 *
 * The publish, the rotation and the removal are API calls: IN6 rotates and removes on screen.
 *
 * Two profiles, one story. Live, the broker delivers at once to a real `webhook-tester`, and the
 * journey only reads it. Demo has no broker: the delivery row waits as `pending` and the retry
 * sweep (pulled with the job lever) is what sends it, to a listener Cypress hosts. A replay signs
 * with the ring as it stands NOW, which is also what makes the rotation steps cheap: no second note
 * is needed.
 *
 * The receiver is the backend's own seeded subscription: an ordinary `https://` one, whose fixed
 * demo secret is the first the signature is checked under. The shop's own trigger, an order,
 * is IN3b.
 */
import { DEMO_WEBHOOK_SECRET } from '../../../../scripts/e2e/webhook-demo-secret';
import { forgetWebhooks, webhooksReceived } from '../../../support/e2e/harness';
import {
    deliveriesOf,
    eventOf,
    expectVerifiesUnder,
    latestOf,
    newDelivery,
    publishNote,
    seededSubscription
} from '../../../support/e2e/integrator';
import { eventually } from '../../../support/e2e/steps';

/** The row whose Replay button names `deliveryId`, in the delivery log. */
const rowOf = (deliveryId: string): Cypress.Chainable<JQuery> =>
    cy
        .get(`[data-test=webhook-delivery-replay][aria-label*="${deliveryId}"]`)
        .closest('[data-test=webhook-delivery-row]');

describe('IN3 · A note fires a webhook, and it arrives signed', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('delivers the note to the receiver, signed, and keeps verifying through a rotation', () => {
        const title = `IN3 note ${String(Date.now())}`;
        seededSubscription().then((subscription) => {
            forgetWebhooks();

            cy.step('a note is published');
            publishNote(title).then((noteId) => {
                cy.step('the admin finds a note.published row in the delivery log');
                newDelivery(subscription.id, noteId).then((delivery) => {
                    expect(delivery.eventType).to.equal('note.published');
                    cy.loginAs('admin');
                    cy.visit(`/en/webhooks/deliveries?subscriptionId=${subscription.id}`);
                    rowOf(delivery.id).within(() => {
                        cy.get('[data-test=webhook-delivery-event]').should(
                            'have.text',
                            'note.published'
                        );
                    });

                    cy.env(['liveProfile']).then(({ liveProfile }) => {
                        if (liveProfile === true) {
                            cy.step('live: the broker delivers it, so the row settles');
                            eventually(
                                () => deliveriesOf(subscription.id),
                                (rows) =>
                                    rows.find((row) => row.id === delivery.id)?.status ===
                                    'succeeded',
                                'the broker’s delivery marked succeeded'
                            );
                            return;
                        }
                        cy.step('demo: nothing sends it until the retry sweep runs');
                        rowOf(delivery.id).within(() => {
                            cy.get('[data-test=webhook-delivery-status]').should(
                                'have.attr',
                                'data-status',
                                'pending'
                            );
                        });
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

                    cy.step('the row opens the note it is about');
                    rowOf(delivery.id).within(() => {
                        cy.get('[data-test=webhook-delivery-subject]').click();
                    });
                    cy.get('#note-target').should('contain.text', title);
                    cy.go('back');
                    cy.get('#webhook-deliveries-page').should('exist');

                    cy.step('the receiver has the note, and the signature verifies');
                    /** What the receiver captured about THIS note — a live tester keeps older sessions' too. */
                    const aboutThisNote = () =>
                        webhooksReceived(subscription.url).then((received) =>
                            received.filter((request) => eventOf(request).data.noteId === noteId)
                        );
                    eventually(
                        aboutThisNote,
                        (received) => received.length > 0,
                        'the note at the receiver'
                    ).then((received) => {
                        expect(received, 'one delivery of the note').to.have.length(1);
                        expect(eventOf(received[0]).type).to.equal('note.published');
                        expect(received[0].headers['webhook-id']).to.equal(delivery.eventId);
                        expectVerifiesUnder(received[0], [
                            { secret: DEMO_WEBHOOK_SECRET, verifies: true }
                        ]);
                    });

                    cy.step('a rotation signs with both secrets while it overlaps');
                    cy.apiAs<{ newSecret: string }>(
                        'admin',
                        'POST',
                        `/webhooks/subscriptions/${subscription.id}/secrets`
                    ).then((rotated) => {
                        const newSecret = rotated?.newSecret ?? '';
                        expect(newSecret, 'the new secret, shown once').to.match(/^whsec_/);
                        cy.apiAs('admin', 'POST', `/webhooks/deliveries/${delivery.id}/replay`);
                        eventually(
                            aboutThisNote,
                            (received) => received.length >= 2,
                            'the replay signed with both secrets'
                        ).then((received) => {
                            expectVerifiesUnder(latestOf(received), [
                                { secret: DEMO_WEBHOOK_SECRET, verifies: true },
                                { secret: newSecret, verifies: true }
                            ]);
                        });

                        cy.step('with the old one removed, only the new one verifies');
                        cy.apiAs(
                            'admin',
                            'DELETE',
                            `/webhooks/subscriptions/${subscription.id}/secrets/${subscription.secretIds[0]}`
                        );
                        cy.apiAs('admin', 'POST', `/webhooks/deliveries/${delivery.id}/replay`);
                        eventually(
                            aboutThisNote,
                            (received) => received.length >= 3,
                            'the replay after the old secret was removed'
                        ).then((received) => {
                            expectVerifiesUnder(latestOf(received), [
                                { secret: DEMO_WEBHOOK_SECRET, verifies: false },
                                { secret: newSecret, verifies: true }
                            ]);
                        });
                    });
                });
            });
        });
    });
});
