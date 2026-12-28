/**
 * @module
 * Cypress end-to-end spec driving the real app: list, create, edit and delete for the admin-only
 * webhook subscriptions module. The a11y sweep is its own spec (`a11y.cy.ts`); this one is the
 * functional coverage of create, edit, delete and list.
 */

import { sinkEndpoint } from '../../../../../tests/support/e2e/integrator';
import { eventually } from '../../../../../tests/support/e2e/steps';
import { unique } from '../../../../../tests/support/e2e/unique';

/** A webhook path of this run's own, resolved onto the seeded sink's origin by `sinkEndpoint`. */
const uniquePath = () => `/e2e-hook-${unique()}`;

/** The events field's own words for `*`. */
const ALL_EVENTS = 'All events, even ones added later';

/** Makes a note and publishes it: one `note.published` event. */
const publishANote = () =>
    cy.createNote().then((note) => cy.apiAs('admin', 'POST', `/notes/${note.id}/publish`));

describe('Webhook subscriptions', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.loginAs('admin');
    });

    describe('List', () => {
        beforeEach(() => {
            cy.visit('/en/webhooks/subscriptions');
        });

        it('shows the page title', () => {
            cy.get('#webhooks-list-page').should('exist');
            cy.get('h1').should('contain.text', 'Webhook subscriptions');
        });

        it('sorts by address from the header, and a reload keeps the order', () => {
            const stem = `/e2e-sort-${Date.now()}`;
            sinkEndpoint(`${stem}-a`).then((first) => {
                sinkEndpoint(`${stem}-b`).then((second) => {
                    cy.createWebhookSubscription({ url: second });
                    cy.createWebhookSubscription({ url: first });
                    cy.visit('/en/webhooks/subscriptions');
                    cy.pickOption('[data-test=page-size]', '50');

                    /** The two subscriptions' rows in the order the page shows them. */
                    const order = () =>
                        cy.get('[data-test=list-row]').then((rows) =>
                            [...rows]
                                .map((row) => row.textContent ?? '')
                                .filter((text) => text.includes(stem))
                                .map((text) => (text.includes(first) ? 'first' : 'second'))
                        );

                    cy.contains('th', 'URL').click();
                    cy.location('search').should('include', 'sort=url');
                    order().should('deep.equal', ['first', 'second']);

                    cy.reload();
                    cy.location('search').should('include', 'sort=url');
                    order().should('deep.equal', ['first', 'second']);
                });
            });
        });
    });

    describe('Create', () => {
        it('creates a subscription through the real form and lands on its detail page', () => {
            cy.visit('/en/webhooks/subscriptions/create');
            sinkEndpoint(uniquePath()).then((url) => {
                cy.get('[data-test=webhook-url] input').type(url);
                cy.wrap(url, { log: false }).as('createdUrl');
            });
            cy.get('[data-test=webhook-description] input').type('e2e coverage');
            cy.pickOption('[data-test=webhook-event-types]', 'note.published');
            // The multi-select stays open after one pick; close it before the submit below.
            cy.get('body').type('{esc}');
            cy.get('form').submit();

            // The new signing secret is shown in a modal.
            cy.get('[data-test=secret-reveal]').should('be.visible');
            cy.get('[data-test=secret-reveal-confirm-saved] input').click();
            cy.get('[data-test=secret-reveal-continue]').click();

            cy.url().should('include', '/webhooks/subscriptions/').and('not.include', '/create');
            cy.contains('Subscription created').should('exist');
            cy.get<string>('@createdUrl').then((url) => cy.contains(url).should('exist'));
        });

        it('makes one webhook from a create whose answer is lost, and says where its secret is', () => {
            const sentKeys: unknown[] = [];
            let cutAnswers = true;
            /**
             * The browser may re-send a cut request on its own, so every answer is cut until the
             * page has shown the error. https://docs.cypress.io/api/commands/intercept#Response-phase
             */
            cy.intercept('POST', '**/webhooks/subscriptions', (request) => {
                sentKeys.push(request.headers['idempotency-key']);
                request.continue((response) => {
                    if (cutAnswers) response.send({ forceNetworkError: true });
                });
            });
            cy.visit('/en/webhooks/subscriptions/create');
            sinkEndpoint(uniquePath()).then((url) => {
                cy.get('[data-test=webhook-url] input').type(url);
                cy.pickOption('[data-test=webhook-event-types]', 'note.published');
                cy.get('body').type('{esc}');
                cy.get('form').submit();
                cy.get('[data-test=webhook-create-error]').should('be.visible');

                cy.then(() => {
                    cutAnswers = false;
                });
                cy.get('form').submit();
                cy.url()
                    .should('include', '/webhooks/subscriptions/')
                    .and('not.include', '/create');
                cy.contains(
                    `The webhook ${url} was created. To read its secret, select "Show" on its page.`
                ).should('exist');
                cy.get('[data-test=secret-reveal]').should('not.exist');
                cy.wrap(sentKeys).should((keys) => {
                    const [first] = keys;
                    expect(keys.length).to.be.at.least(2);
                    expect(first).to.be.a('string').and.not.equal('');
                    expect(keys.every((key) => key === first)).to.equal(true);
                });
                cy.apiAs<{ items: { url: string }[] }>(
                    'admin',
                    'GET',
                    '/webhooks/subscriptions'
                ).should((page) => {
                    expect(page?.items.filter((item) => item.url === url)).to.have.length(1);
                });
                cy.get('[data-test=webhook-secret-show]').first().click();
                cy.get('[data-test=secret-reveal-value]')
                    .invoke('text')
                    .should('match', /^\s*whsec_/);
            });
        });

        it('creates a subscription to every event, picked in words and never as `*`', () => {
            cy.visit('/en/webhooks/subscriptions/create');
            sinkEndpoint(uniquePath()).then((url) => {
                cy.get('[data-test=webhook-url] input').type(url);
            });
            cy.pickOption('[data-test=webhook-event-types]', ALL_EVENTS);
            cy.get('body').type('{esc}');
            cy.get('form').submit();

            cy.get('[data-test=secret-reveal-confirm-saved] input').click();
            cy.get('[data-test=secret-reveal-continue]').click();

            cy.url().should('include', '/webhooks/subscriptions/').and('not.include', '/create');
            cy.contains('.v-chip', ALL_EVENTS).should('be.visible');
            cy.contains('.v-chip', '*').should('not.exist');
            cy.location('pathname').then((path) =>
                cy
                    .apiAs<{ eventTypes: string[] }>(
                        'admin',
                        'GET',
                        `/webhooks/subscriptions/${path.split('/').pop() ?? ''}`
                    )
                    .its('eventTypes')
                    .should('deep.equal', ['*'])
            );
        });

        it('offers every event to a manager, disabled, as they may not read them all', () => {
            cy.switchUser('manager');
            cy.visit('/en/webhooks/subscriptions/create');
            cy.get('[data-test=webhook-event-types] .v-field').click();
            cy.contains('.v-list-item', ALL_EVENTS).should('have.class', 'v-list-item--disabled');
        });
    });

    describe('Edit', () => {
        it('edits a subscription through the real form and the change survives a reload', () => {
            const editedDescription = `edited-${unique()}`;

            sinkEndpoint(uniquePath())
                .then((originalUrl) =>
                    cy.createWebhookSubscription({
                        url: originalUrl,
                        eventTypes: ['note.published']
                    })
                )
                .then((subscription) => {
                    cy.visit(`/en/webhooks/subscriptions/${subscription.id}/edit`);
                    // The form disables its fields while the subscription loads; typing into a disabled one drops the keys.
                    cy.get('[data-test=webhook-description] input').should('not.be.disabled');
                    cy.get('[data-test=webhook-description] input').clear();
                    cy.get('[data-test=webhook-description] input').type(editedDescription);
                    cy.get('form').submit();
                    cy.contains('Subscription updated').should('exist');

                    cy.reload();
                    cy.get('[data-test=webhook-description] input').should(
                        'have.value',
                        editedDescription
                    );
                });
        });

        it('opens a subscription to every event, and lets one be picked', () => {
            sinkEndpoint(uniquePath())
                .then((url) => cy.createWebhookSubscription({ url, eventTypes: ['*'] }))
                .then((subscription) => {
                    cy.visit(`/en/webhooks/subscriptions/${subscription.id}/edit`);
                    cy.get('[data-test=webhook-description] input').should('not.be.disabled');
                    cy.get('[data-test=webhook-event-types]')
                        .should('contain.text', ALL_EVENTS)
                        .and('not.contain.text', '*');
                    cy.pickOption('[data-test=webhook-event-types]', 'note.published');
                    cy.get('body').type('{esc}');
                    cy.get('[data-test=webhook-event-types]')
                        .should('contain.text', 'note.published')
                        .and('not.contain.text', ALL_EVENTS);
                    cy.get('form').submit();
                    cy.contains('Subscription updated').should('exist');
                    cy.apiAs<{ eventTypes: string[] }>(
                        'admin',
                        'GET',
                        `/webhooks/subscriptions/${subscription.id}`
                    )
                        .its('eventTypes')
                        .should('deep.equal', ['note.published']);
                });
        });
    });

    describe('Delivery log', () => {
        it('names each delivery by its event id, and Refresh shows the one that arrived since', () => {
            sinkEndpoint(uniquePath())
                .then((url) =>
                    cy.createWebhookSubscription({ url, eventTypes: ['note.published'] })
                )
                .then((subscription) => {
                    /** The subscription's deliveries as the API lists them. */
                    const deliveries = () =>
                        cy.apiAs<{ items: { eventId: string }[] }>(
                            'admin',
                            'GET',
                            `/webhooks/deliveries?subscriptionId=${subscription.id}`
                        );
                    publishANote();
                    eventually(
                        deliveries,
                        (page) => (page?.items.length ?? 0) >= 1,
                        'a first delivery row'
                    );
                    cy.visit(`/en/webhooks/deliveries?subscriptionId=${subscription.id}`);
                    cy.get('[data-test=webhook-delivery-row]').should('have.length', 1);

                    cy.step('the row carries the event id the API lists, the receiver sees it');
                    deliveries().then((page) => {
                        const eventId = page?.items[0]?.eventId ?? '';
                        expect(eventId, 'an event id').to.not.equal('');
                        cy.get('[data-test=webhook-delivery-event-id]').should(
                            'have.text',
                            eventId
                        );
                    });

                    cy.step('a second event is made; Refresh reads it past the cache');
                    publishANote();
                    eventually(
                        deliveries,
                        (page) => (page?.items.length ?? 0) >= 2,
                        'a second delivery row'
                    );
                    cy.get('[data-test=webhook-deliveries-refresh]').click();
                    cy.get('[data-test=webhook-delivery-row]').should('have.length', 2);
                });
        });
    });

    describe('Delete', () => {
        it('deletes a subscription after confirming, and it drops out of the list', () => {
            sinkEndpoint(uniquePath()).then((url) => {
                cy.createWebhookSubscription({ url, eventTypes: ['note.published'] });
                cy.visit('/en/webhooks/subscriptions');
                cy.pickOption('[data-test=page-size]', '50');

                cy.contains('[data-test=list-row]', url).within(() => {
                    cy.get('[data-test=row-delete]').click();
                });
                cy.get('[data-test=app-dialog-confirm]').click();
                cy.contains('Subscription deleted').should('exist');
                cy.contains('[data-test=list-row]', url).should('not.exist');
            });
        });
    });
});
