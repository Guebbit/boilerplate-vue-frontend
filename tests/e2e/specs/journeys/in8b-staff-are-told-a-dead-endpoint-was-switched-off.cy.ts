// requires-module: notes, notifications, webhooks
/**
 * @module
 * IN8b · Staff are told a dead endpoint was switched off. IN8's switch-off ladder again (two
 * failed chains, three days, three more), then the part that needs the notifications module: the
 * manager's inbox holds the work notice `notifications.staff.webhook-disabled`, naming the
 * subscription.
 *
 * Demo only: it moves the demo backend's clock for days (`cy.travel`) and pulls the retry sweep
 * with the job lever (`cy.runJob`).
 */
import { forgetWebhooks } from '../../../support/e2e/harness';
import {
    THREE_DAYS_MS,
    publishNotes,
    sinkEndpoint,
    stateOf,
    walkTheLadder,
    type SubscriptionState
} from '../../../support/e2e/integrator';
import { eventually } from '../../../support/e2e/steps';

describe('IN8b · Staff are told a dead endpoint was switched off', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('puts a staff notice naming the subscription in the manager’s inbox', () => {
        cy.skipUnlessDemo();

        cy.step('the manager subscribes an address that is down, to published notes');
        forgetWebhooks();
        let subscriptionId = '';
        sinkEndpoint('/in8b-dead').then((url) => {
            cy.apiAs<SubscriptionState>('manager', 'POST', '/webhooks/subscriptions', {
                url,
                eventTypes: ['note.published']
            }).then((created) => {
                if (!created) throw new Error('the subscription was not created');
                subscriptionId = created.id;
            });
        });

        cy.step('two failed chains, then three days later three more: it switches off');
        cy.then(() => publishNotes(subscriptionId, 2));
        cy.then(() => walkTheLadder());
        cy.travel(THREE_DAYS_MS);
        cy.then(() => publishNotes(subscriptionId, 3));
        cy.then(() => walkTheLadder());
        cy.then(() =>
            stateOf(subscriptionId).then((state) => {
                expect(state.enabled).to.equal(false);
            })
        );

        cy.step('the staff notice names the subscription');
        cy.then(() =>
            eventually(
                () =>
                    cy.apiAs<{
                        items: { code: string; params?: { subscriptionId?: string } }[];
                    }>('manager', 'GET', '/notifications'),
                (inbox) =>
                    inbox?.items.some(
                        ({ code, params }) =>
                            code === 'notifications.staff.webhook-disabled' &&
                            params?.subscriptionId === subscriptionId
                    ) ?? false
            ).then((inbox) => {
                expect(
                    inbox?.items.some(
                        ({ code, params }) =>
                            code === 'notifications.staff.webhook-disabled' &&
                            params?.subscriptionId === subscriptionId
                    ),
                    'the staff notice for the switch-off'
                ).to.equal(true);
            })
        );
    });
});
