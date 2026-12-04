/**
 * @module
 * Cypress end-to-end spec driving the real app: the note module's whole loop. An editor writes
 * a note, publishes it, and a stranger reads it; the lists narrow to who is asking. The backend's
 * demo scenario seeds the editor three notes (one per status) and the admin one published
 * note, so each list starts with something in it. Authoring is staff-only; `roles.cy.ts`
 * checks that a shopper is turned away.
 */

/** A value unique enough per run that two specs racing the same backend cannot collide. */
const unique = () => `${Date.now()}-${Math.floor(Math.random() * 1000)}`;

describe('Note', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    describe('Who sees what', () => {
        it('shows an editor their own notes and nobody else’s', () => {
            cy.loginAs('editor');
            cy.visit('/en/notes');

            cy.get('#notes-list-page').should('exist');
            cy.contains('[data-test=list-row]', 'Training a puppy to sit').should('exist');
            cy.contains('[data-test=list-row]', 'Welcome to the notes module').should('not.exist');
        });

        it('shows an administrator everyone’s', () => {
            cy.loginAs('admin');
            cy.visit('/en/notes');

            cy.contains('[data-test=list-row]', 'Welcome to the notes module').should('exist');
            cy.contains('[data-test=list-row]', 'Training a puppy to sit').should('exist');
        });

        it('narrows the list by status', () => {
            cy.loginAs('editor');
            cy.visit('/en/notes');

            cy.pickOption('[data-test=filter-status]', 'Archived');
            cy.contains('[data-test=list-row]', 'A winter coat checklist').should('exist');
            cy.contains('[data-test=list-row]', 'Training a puppy to sit').should('not.exist');
        });
    });

    describe('Write, publish, read', { tags: '@smoke' }, () => {
        it('creates a draft, publishes it, and lets a stranger read it', () => {
            const title = `e2e-note-${unique()}`;

            cy.loginAs('editor');
            cy.visit('/en/notes/create');
            cy.get('[data-test=note-title] input').type(title);
            cy.get('[data-test=note-body] textarea').type('Written through the real form.');
            cy.get('form button[type=submit]').click();

            // The new note opens as a draft, and publishing is one click away.
            cy.get('#note-target').should('exist');
            cy.get('[data-test=note-target-status]').should('contain.text', 'Draft');

            // Two quick presses move the note once: the second would only meet a 409 for a move that worked.
            cy.intercept({ method: 'POST', url: '**/notes/*/publish' }, (request) => {
                request.on('response', (response) => {
                    response.setDelay(500);
                });
            }).as('publish');
            cy.get('[data-test=note-move-publish]').click();
            cy.get('[data-test=note-move-publish]').click({ force: true });
            cy.get('[data-test=note-target-status]').should('contain.text', 'Published');
            cy.get('@publish.all').should('have.length', 1);
            cy.get('[data-test=note-target-status-error]').should('not.exist');

            cy.location('pathname').then((pathname) => {
                const id = pathname.split('/').at(-1);

                // The author opens the public page from the note's own page.
                cy.get('[data-test=note-open-public]').click();
                cy.get('[data-test=note-published-body]').should('exist');

                // A stranger: the session is gone, and the public page still answers.
                cy.logout();
                cy.visit(`/en/notes/published/${id}`);
                cy.get('[data-test=note-published-body]').should(
                    'contain.text',
                    'Written through the real form.'
                );

                // The author withdraws it: the list keeps the first publish, and says it is gone.
                cy.loginAs('editor');
                cy.visit(`/en/notes/${id}`);
                cy.get('[data-test=note-move-archive]').click();
                cy.get('[data-test=note-target-status]').should('contain.text', 'Archived');
                cy.get('[data-test=note-publication]').should('contain.text', 'Withdrawn');
            });
        });

        it('keeps a draft away from the public page', () => {
            // The editor’s seeded draft: readable by its owner, a 404 for a stranger (no session).
            cy.visit('/en/notes/published/65e1a0000000000000000e02');

            cy.get('#note-published-page').should('not.exist');
            cy.url().should('include', '/error/');
        });
    });

    describe('Edit and delete', () => {
        it('changes a title through the edit form', () => {
            const title = `e2e-renamed-${unique()}`;

            cy.loginAs('editor');
            cy.visit('/en/notes/65e1a0000000000000000e02/edit');
            cy.get('[data-test=note-title] input').should('not.have.value', '').clear();
            cy.get('[data-test=note-title] input').type(title);
            cy.get('[data-test=note-submit]').click();

            cy.contains('Note updated').should('exist');
            cy.visit('/en/notes');
            cy.contains('[data-test=list-row]', title).should('exist');
        });

        it('deletes a note after a confirmation', () => {
            cy.loginAs('editor');
            cy.visit('/en/notes');

            cy.contains('[data-test=list-row]', 'Notes on a first vet visit').within(() => {
                cy.get('[data-test=row-delete]').click();
            });
            cy.get('[data-test=app-dialog-confirm]').click();

            cy.contains('Note deleted').should('exist');
            cy.contains('[data-test=list-row]', 'Notes on a first vet visit').should('not.exist');
        });
    });
});
