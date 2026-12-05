// requires-module: account, notes, observability, users
/**
 * @module
 * OP14 · The audit trail follows the action. An admin publishes a note and edits a user's phone,
 * then opens "history" on the user: the audit page, narrowed to that one user, with the note's
 * own action nowhere on it. The row names the field that changed and never its value. The same
 * button on the note's page narrows the trail to that note.
 *
 * The note comes FIRST: its `note.status_changed` row already exists when the user's history is
 * read, so a page that ignored the target would show it and fail. An order's history is `op14b`.
 */
import { publishNote } from '../../../support/e2e/integrator';
import { auditHas, auditRowsFor } from '../../../support/e2e/steps';

/** The phone the admin writes, which the trail must never print. */
const PHONE = '+390000000014';

describe('OP14 · The audit trail follows the action', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('a user and a note each have a history, filtered to them, naming a changed field and never its value', () => {
        cy.step('a note is published first, so its row exists before the user is read');
        publishNote().then((noteId) => {
            auditHas(noteId, 'note.status_changed');

            cy.accountOf('user').then(({ email }) => {
                cy.apiAs<{ items: { id: string }[] }>('admin', 'POST', '/users/search', {
                    email
                }).then((found) => {
                    const userId = String(found?.items[0]?.id);

                    cy.step('the admin edits the user, and "history" opens the trail on them');
                    cy.apiAs('admin', 'PATCH', `/users/${userId}`, { phone: PHONE });
                    auditHas(userId, 'admin.user.updated').then((rows) => {
                        const edit = rows.find((row) => row.action === 'admin.user.updated');
                        expect(edit?.actorRole).to.equal('admin');
                        expect(edit?.outcome).to.equal('success');
                    });
                    cy.loginAs('admin');
                    cy.visit(`/en/users/${userId}`);
                    cy.get('[data-test=user-history]').click();
                    cy.location('pathname').should('equal', '/en/audit');
                    cy.location('search').should('contain', `target=${userId}`);
                    // No row count: opening the page writes `admin.user.viewed` after its answer.
                    cy.contains('[data-test=list-row]', 'admin.user.updated').should('exist');
                    cy.get('[data-test=list-row]').each(($row) => {
                        expect($row.text()).to.not.contain('note.');
                    });

                    cy.step('the row names the field that changed, and never the phone');
                    cy.contains('[data-test=list-row]', 'admin.user.updated').within(() => {
                        cy.get('[data-test=audit-details-toggle]').click();
                        cy.get('[data-test=audit-details]')
                            .should('contain.text', 'phone')
                            .and('not.contain.text', PHONE);
                    });

                    cy.step('the note has a history of its own, without the user’s rows');
                    cy.visit(`/en/notes/${noteId}`);
                    cy.get('[data-test=note-history]').click();
                    cy.location('search').should('contain', `target=${noteId}`);
                    cy.contains('[data-test=list-row]', 'note.status_changed').should('exist');
                    cy.get('[data-test=list-row]').each(($row) => {
                        expect($row.text()).to.not.contain('admin.user.');
                    });
                    auditRowsFor(noteId).then((rows) => {
                        expect(rows.map((row) => row.action)).to.not.include('admin.user.updated');
                    });
                });
            });
        });
    });
});
