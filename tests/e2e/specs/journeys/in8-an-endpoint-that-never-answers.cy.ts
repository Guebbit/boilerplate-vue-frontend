// requires-module: account, notes, webhooks
/**
 * @module
 * IN8 · An endpoint that never answers. A manager subscribes an address that is down. Each
 * delivery climbs the retry ladder (5 s, 5 min, 30 min, 2 h, 10 h) and ends `exhausted`; the
 * subscription stays on while the failures are few and young, and switches itself off once five
 * chains in a row have failed over three days. The manager finds it in the list and in the menu's
 * count, sees why on its page, the audit trail says so, the next note writes no row for it.
 * Pointing it at a working address and switching it on clears the count, and Replay, pressed on an
 * exhausted row in the log, delivers it.
 *
 * The walk moves the count and the three days together. That neither one alone switches a
 * subscription off is held by the backend
 * (`<paired-backend>/src/modules/webhooks/tests/integration/delivery.test.ts`).
 *
 * Demo only: it moves the demo backend's clock for days (`cy.travel`) and pulls the retry sweep
 * with the job lever (`cy.runJob`). The dead address is a path on the receiver's own origin that
 * names `dead`, which the sink answers with a 503.
 */
import { forgetWebhooks } from '../../../support/e2e/harness';
import {
    THREE_DAYS_MS,
    deliveriesOf,
    expectExhausted,
    publishNote,
    publishNotes,
    receivedAtLeast,
    seededSubscription,
    setEnabledOnTheDetailPage,
    sinkEndpoint,
    stateOf,
    walkTheLadder,
    type SubscriptionState
} from '../../../support/e2e/integrator';
import { eventually } from '../../../support/e2e/steps';

describe('IN8 · An endpoint that never answers', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('is retried down the ladder, stays on after two failed chains, is switched off after five over three days, and delivers by hand once fixed', () => {
        cy.skipUnlessDemo();

        cy.step(
            'the receiver is up, so a dead path answers 503 rather than refusing the connection'
        );
        forgetWebhooks();

        cy.step('the manager subscribes an address that is down, to published notes');
        let subscriptionId = '';
        let deadUrl = '';
        sinkEndpoint('/in8-dead').then((url) => {
            deadUrl = url;
            cy.apiAs<SubscriptionState>('manager', 'POST', '/webhooks/subscriptions', {
                url,
                eventTypes: ['note.published']
            }).then((created) => {
                if (!created) throw new Error('the subscription was not created');
                subscriptionId = created.id;
            });
        });

        cy.step('two notes: both deliveries climb all six attempts and end exhausted');
        let firstRows: string[] = [];
        cy.then(() =>
            publishNotes(subscriptionId, 2).then((ids) => {
                firstRows = ids;
            })
        );
        cy.then(() => walkTheLadder());
        cy.then(() => expectExhausted(subscriptionId, firstRows));

        cy.step('two failed chains, both young: the subscription is still on');
        cy.then(() =>
            stateOf(subscriptionId).then((state) => {
                // Two notes, two failed chains: below the five that count.
                expect(state.consecutiveFailures).to.equal(2);
                expect(state.enabled).to.equal(true);
                expect(state.disabledAt).to.equal(undefined);
            })
        );

        cy.step('three days later three more notes bring the streak to five, and it switches off');
        cy.travel(THREE_DAYS_MS);
        cy.then(() => publishNotes(subscriptionId, 3));
        cy.then(() => walkTheLadder());
        cy.then(() =>
            stateOf(subscriptionId).then((state) => {
                expect(state.enabled).to.equal(false);
                expect(state.disabledAt, 'when it switched itself off').to.be.a('string');
                expect(state.consecutiveFailures).to.be.at.least(5);
            })
        );

        cy.step('the manager finds it under Auto-disabled, and the menu counts it');
        cy.loginAs('manager');
        cy.visit('/en/webhooks/subscriptions');
        cy.pickOption('[data-test=filter-enabled]', 'Auto-disabled');
        cy.then(() => cy.contains('[data-test=list-row]', deadUrl).should('exist'));
        cy.get('[data-test=list-row]').should('have.length', 1);
        cy.get('[data-test=admin-menu]').click();
        cy.get('[role=menu] a[href$="/webhooks/subscriptions"] .v-badge__badge').should(
            'have.text',
            '1'
        );
        cy.get('body').type('{esc}');

        cy.step('its page says it was switched off, and when');
        cy.then(() => cy.visit(`/en/webhooks/subscriptions/${subscriptionId}`));
        cy.contains('Auto-disabled').should('exist');
        cy.contains('Auto-disabled at').should('exist');

        cy.step('the audit trail names the switch-off as the system’s doing');
        cy.then(() =>
            cy
                .apiAs<{ items: { action: string }[] }>(
                    'admin',
                    'GET',
                    `/audit?action=system.webhook_subscription.auto_disabled&target=${subscriptionId}`
                )
                .then((page) => {
                    expect(page?.items.length, 'auto-disable audit rows').to.be.at.least(1);
                })
        );

        cy.step('the next note writes no row for a switched-off subscription');
        cy.then(() =>
            deliveriesOf(subscriptionId).then((rows) => {
                const before = rows.length;
                seededSubscription().then((seeded) =>
                    deliveriesOf(seeded.id).then((seededBefore) => {
                        const seededKnown = new Set(seededBefore.map((row) => row.id));
                        publishNote();
                        // The healthy subscription was told, so the event did travel.
                        eventually(
                            () => deliveriesOf(seeded.id),
                            (seededRows) => seededRows.some((row) => !seededKnown.has(row.id)),
                            'a delivery row for the healthy subscription'
                        );
                        deliveriesOf(subscriptionId).then((after) => {
                            expect(after.length, 'rows for the switched-off subscription').to.equal(
                                before
                            );
                        });
                    })
                );
            })
        );

        cy.step('the manager points it at a working address and enables it: the count clears');
        let aliveUrl = '';
        sinkEndpoint('/in8-alive').then((url) => {
            aliveUrl = url;
        });
        cy.then(() => {
            cy.visit(`/en/webhooks/subscriptions/${subscriptionId}/edit`);
            cy.get('[data-test=webhook-url] input').should('have.value', deadUrl);
            cy.get('[data-test=webhook-url] input').clear();
            cy.get('[data-test=webhook-url] input').type(aliveUrl);
            cy.get('form').submit();
            cy.contains('Subscription updated').should('exist');
            // Turning it back on is its own action, on the detail page.
            setEnabledOnTheDetailPage(subscriptionId, aliveUrl, true);
        });
        cy.then(() =>
            stateOf(subscriptionId).then((state) => {
                expect(state.enabled).to.equal(true);
                expect(state.consecutiveFailures).to.equal(0);
                expect(state.disabledAt).to.equal(undefined);
            })
        );

        cy.step('the manager presses Replay on an exhausted row, and it arrives');
        cy.then(() => {
            const [exhaustedId] = firstRows;
            if (!exhaustedId) throw new Error('no exhausted row to replay');
            const replay = `[data-test=webhook-delivery-replay][aria-label*="${exhaustedId}"]`;
            cy.visit(`/en/webhooks/deliveries?subscriptionId=${subscriptionId}`);
            cy.intercept('POST', '**/webhooks/deliveries/*/replay').as('replay');
            cy.get(replay).click();
            cy.wait('@replay').its('response.statusCode').should('equal', 200);
            cy.reload();
            cy.get(replay)
                .closest('[data-test=webhook-delivery-row]')
                .find('[data-test=webhook-delivery-status]')
                .should('have.attr', 'data-status', 'succeeded');
            receivedAtLeast(aliveUrl, 1);
        });
    });
});
