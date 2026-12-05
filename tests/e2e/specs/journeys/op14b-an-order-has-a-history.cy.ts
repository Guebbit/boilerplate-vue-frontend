// requires-module: account, delivery, observability, orders
/**
 * @module
 * OP14b · An order has a history. An admin changes an order's email and cancels it,
 * ships a parcel and delivers it, corrects a status by hand,
 * and then opens "history" on the order: the shop's audit page, narrowed to that one order.
 * The same button on a user's and a note's page is `op14`'s.
 *
 * What the page shows is the ACTION, the actor's role and the outcome — `AdminAuditTab` has no
 * column for the reason. A status-only override keeps its reason in the audit row's `metadata`,
 * read off `GET /audit?target=` beside the page. A delivery takes no reason: it writes
 * `admin.order.delivered` with the shipment it closed.
 *
 * An override can never leave `pending` (only the offline-payment door does), so the parcel's
 * subject is the paid `order.paidExpress`: a paid order is started, shipped and delivered the
 * ordinary way. The status-only override (OrderEdit) carries `stepUp: critical`: the admin signs
 * in seconds before, so no re-auth dialog is expected.
 */
import { auditHas, auditRowsFor, eventually } from '../../../support/e2e/steps';

/** The reasons the admin types, chosen here so the audit rows can be searched for them. */
const REASONS = {
    status: 'Fixing a status the warehouse keyed in wrong'
};

describe('OP14b · An order has a history', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('an order has a history, filtered to it, with the reasons on record', () => {
        cy.subjectId('order.awaitingTransfer').then((editedId) => {
            cy.subjectId('order.paidExpress').then((deliveredId) => {
                cy.subjectId('order.paid').then((correctedId) => {
                    cy.loginAs('admin');

                    cy.step('change the order email, then cancel it');
                    cy.visit(`/en/orders/${editedId}/edit`);
                    cy.get('[data-test=order-edit-email] input').should('not.be.disabled').clear();
                    cy.get('[data-test=order-edit-email] input').type('changed@example.com');
                    cy.get('[data-test=order-edit-email]').closest('form').submit();
                    auditHas(editedId, 'order.updated');
                    cy.get('[data-test=button-cancel-only]').should('not.be.disabled').click();
                    cy.get('[data-test=button-cancel-only]').should('be.disabled');
                    auditHas(editedId, 'order.canceled');

                    cy.step('"history" opens the audit page narrowed to that order');
                    cy.visit(`/en/orders/${editedId}`);
                    cy.get('[data-test=order-history]').click();
                    cy.location('pathname').should('equal', '/en/audit');
                    cy.location('search').should('contain', `target=${editedId}`);
                    auditRowsFor(editedId).then((rows) => {
                        const actions = rows.map((row) => row.action);
                        expect(actions).to.include('order.updated');
                        expect(actions).to.include('order.canceled');
                        // One row on the page per row the API holds for this order, no more.
                        cy.get('[data-test=list-row]').should('have.length', rows.length);
                        // The order's own creation row is the customer's; the two edits are the admin's.
                        for (const row of rows.filter((found) =>
                            ['order.updated', 'order.canceled'].includes(found.action)
                        )) {
                            expect(row.actorRole).to.equal('admin');
                            expect(row.outcome).to.equal('success');
                        }
                    });
                    cy.get('[data-test=list-row]').should('contain.text', 'order.canceled');
                    cy.get('[data-test=list-row]').should('contain.text', 'order.updated');

                    cy.step('a paid order is started and shipped the ordinary way');
                    cy.visit(`/en/orders/${deliveredId}`);
                    cy.get('[data-test=mark-started]').click();
                    cy.get('[data-test=open-ship]').first().click();
                    cy.get('[data-test=ship-force-toggle]').should('not.exist');
                    cy.get('[data-test=ship-tracking-code] input').type('TRK-E2E-OP14');
                    cy.get('[data-test=ship-submit]').should('not.be.disabled').click();
                    cy.get('[data-test=shipment-tracking]').should('contain.text', 'TRK-E2E-OP14');

                    cy.step('the parcel is delivered with one click, and the trail names the act');
                    cy.get('[data-test=mark-delivered]').click();
                    cy.get('[data-test=mark-delivered]').should('not.exist');
                    eventually(
                        () => auditRowsFor(deliveredId),
                        (rows) => rows.some((row) => row.action === 'admin.order.delivered')
                    ).should((rows) => {
                        expect(rows.map((row) => row.action)).to.include.members([
                            'admin.order.shipped',
                            'admin.order.delivered'
                        ]);
                        const delivered = rows.find(
                            (row) => row.action === 'admin.order.delivered'
                        );
                        expect(delivered?.actorRole).to.equal('admin');
                    });

                    cy.step('the status-only override offers only later states and needs a reason');
                    cy.visit(`/en/orders/${correctedId}/edit`);
                    cy.get('[data-test=button-override]').should('be.disabled');
                    cy.get('[data-test=override-status-select]').click();
                    // `order.paid` is paid: only what lies ahead of it is on offer.
                    cy.get('[role=listbox] [role=option]').then(($options) => {
                        const labels = $options
                            .toArray()
                            .map((option) => option.textContent?.trim());
                        expect(labels).to.have.length(3);
                        expect(labels).to.not.include('Paid');
                        expect(labels).to.not.include('Pending');
                    });
                    cy.get('[role=listbox] [role=option]').contains('Processing').click();
                    cy.get('[data-test=button-override]').should('be.disabled');
                    cy.get('[data-test=override-reason] textarea').type(REASONS.status);
                    cy.get('[data-test=button-override]').should('not.be.disabled').click();
                    auditHas(correctedId, 'order.status_overridden').should((rows) => {
                        const row = rows.find(
                            (entry) => entry.action === 'order.status_overridden'
                        );
                        expect(row?.metadata).to.include({
                            mode: 'status',
                            from: 'paid',
                            to: 'processing',
                            reason: REASONS.status
                        });
                    });
                });
            });
        });
    });
});
