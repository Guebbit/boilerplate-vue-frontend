/**
 * @module
 * Who may open the note pages: every persona walks the pages and buttons below, and the browser must agree
 * with what that persona's own rules say. Co-located so deleting the module deletes its sweep.
 * The helper is `tests/support/e2e/role-sweep.ts`; this file is the case list.
 */
import { sweepRoles } from '../../../../../tests/support/e2e/role-sweep';

sweepRoles('note', [
    {
        name: 'notes list',
        route: '/en/notes',
        can: ['read', 'Note'],
        pageRoot: '#notes-list-page',
        buttons: [{ selector: '[data-test=note-create]', can: ['create', 'Note'] }]
    },
    {
        name: 'note create',
        route: '/en/notes/create',
        can: ['create', 'Note'],
        pageRoot: '#note-create-page'
    }
]);

/** The admin's seeded published note: a moderator may read it, and it is not theirs. */
const ADMIN_PUBLISHED = '65e1a0000000000000000e04';

describe('note, another author’s record', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('lets a moderator read it but offers no edit, delete or status move', () => {
        /**
         * The moderator holds `display:Note` (read everyone's) but `update`/`delete` only on
         * their own rows, so the row's `actions` switch the controls off.
         */
        cy.loginAs('moderator');
        cy.visit(`/en/notes/${ADMIN_PUBLISHED}`);

        cy.get('#note-target').should('exist');
        cy.get('[data-test=note-go-to-edit]').should('not.exist');
        cy.get('[data-test=note-delete]').should('not.exist');
        cy.get('[data-test=note-status-actions]').should('not.exist');
    });
});
