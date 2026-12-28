/**
 * @module
 * Cypress end-to-end spec driving the real app: the note module's whole loop. An editor writes
 * a note, publishes it, corrects it, takes it back and deletes it, and a stranger reads it between
 * the steps; the lists narrow to who is asking. The backend's demo scenario seeds the editor three
 * notes (one per status) and the admin one published note, so each list starts with something in
 * it. Authoring is staff-only; `roles.cy.ts` checks that a customer is turned away.
 */

import { applyViewport } from '../../../../../tests/support/e2e/apply-viewport';
import { pollForImageSource, UPLOAD_PATH } from '../../../../../tests/support/e2e/images';
import { switchStatisticsOn } from '../../../../../tests/support/e2e/statistics';
import { unique } from '../../../../../tests/support/e2e/unique';

/**
 * One note of the editor's, made through the API: `cy.createNote` always creates as the admin,
 * and an editor neither sees nor edits an admin's note.
 *
 * @param title - the note's title
 * @returns a chain yielding the new note's id
 */
const editorNote = (title: string): Cypress.Chainable<string> =>
    cy
        .apiAs<{ id: string }>('editor', 'POST', '/notes', {
            title,
            body: 'Made by an end-to-end spec.'
        })
        .then((note) => {
            if (!note) throw new Error('editorNote: the create answered no note');
            return note.id;
        });

/** The cover as the note's own pages show it (`note-target-page.cover-alt`). */
const COVER = 'img[alt^="Cover image of"]';

/** Whether two elements' boxes share any area on screen: one lies on the other. */
const boxesMeet = (a: Element, b: Element): boolean => {
    const first = a.getBoundingClientRect();
    const second = b.getBoundingClientRect();
    return (
        first.left < second.right &&
        second.left < first.right &&
        first.top < second.bottom &&
        second.top < first.bottom
    );
};

/** The refusal a guest is shown on a protected page. */
const refusalNotice = () =>
    cy.contains('.toast-stack [role=status]', 'You must be logged to access this page');

/** Types a title into the new-note form, then asks to leave it: the "Unsaved changes" question. */
const leaveHalfTyped = () => {
    cy.get('[data-test=note-title] input').type('Half typed');
    cy.get('#note-create-page a[href$="/en/notes"]').click();
    cy.get('[data-test=app-dialog]').should('be.visible');
};

/** The one notice a refused form raises, wherever the toast stack stands. */
const formNotice = () =>
    cy
        .get('.toast-stack [role=status]')
        .filter(':contains("Please fix the highlighted form errors.")');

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
        it('takes a note from the menu to a reader, through a correction and a withdrawal', () => {
            const title = `e2e-note-${unique()}`;
            const first = 'Written through the real form.';
            const corrected = 'Corrected after it went out.';
            const row = () => cy.contains('[data-test=list-row]', title);

            cy.step('the way in: the menu, then "New note"');
            cy.loginAs('editor');
            cy.navigateViaMenu('admin', '/en/notes');
            cy.get('[data-test=note-create]').click();

            cy.step('writes a draft');
            cy.get('[data-test=note-title] input').type(title);
            cy.get('[data-test=note-body] textarea').type(first);
            cy.get('form button[type=submit]').click();
            cy.get('#note-target').should('contain.text', title).and('contain.text', first);
            cy.get('[data-test=note-target-status]').should('contain.text', 'Draft');
            cy.get('[data-test=note-publication]').should('contain.text', 'Never published');

            cy.step('finds it again on the list');
            cy.contains('a', 'Back to notes').click();
            row().should('contain.text', 'Draft');
            row().find('[data-test=row-view]').click();
            cy.get('#note-target').should('contain.text', title).and('contain.text', first);

            cy.step('publishes it');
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
            cy.get('[data-test=note-open-public]').click();
            cy.get('[data-test=note-published-body]').should('contain.text', first);

            cy.location('pathname').then((publicPage) => {
                cy.step('a stranger reads it');
                // The session is gone, and the public page still answers.
                cy.logout();
                cy.visit(publicPage);
                cy.get('#note-published-page')
                    .should('contain.text', title)
                    .and('contain.text', first)
                    .and('contain.text', 'Published on');
                cy.get('[data-test=note-go-to-edit], [data-test=note-delete]').should('not.exist');
                cy.get('[data-test=user-menu]').should('not.exist');

                cy.step('the author corrects it');
                // Cookies only: the page reads the session on a load.
                cy.loginAsFast('editor');
                cy.visit('/en');
                cy.navigateViaMenu('admin', '/en/notes');
                row().find('[data-test=row-edit]').click();
                cy.get('[data-test=note-body] textarea').should('have.value', first);
                cy.get('[data-test=note-body] textarea').clear();
                cy.get('[data-test=note-body] textarea').type(corrected);
                cy.get('[data-test=note-submit]').click();
                cy.contains('Note updated').should('exist');
                cy.navigateViaMenu('admin', '/en/notes');
                row().should('contain.text', 'Published');

                cy.step('the stranger reads the correction');
                cy.logout();
                cy.visit(publicPage);
                cy.get('[data-test=note-published-body]')
                    .should('contain.text', corrected)
                    .and('not.contain.text', first);

                cy.step('the author takes it back: the first publish stays on record');
                // Cookies only: the page reads the session on a load.
                cy.loginAsFast('editor');
                cy.visit('/en');
                cy.navigateViaMenu('admin', '/en/notes');
                row().find('[data-test=row-view]').click();
                cy.get('[data-test=note-move-archive]').click();
                cy.get('[data-test=note-target-status]').should('contain.text', 'Archived');
                cy.get('[data-test=note-publication]').should('contain.text', 'Withdrawn');

                cy.step('the stranger is told there is no such page');
                cy.logout();
                cy.visit(publicPage);
                cy.get('#error-page').should('contain.text', 'Page not found');
                cy.get('body').should('not.contain.text', title);
            });

            cy.step('the author thinks twice, then deletes it');
            cy.loginAsFast('editor');
            cy.visit('/en');
            cy.navigateViaMenu('admin', '/en/notes');
            row().find('[data-test=row-delete]').click();
            cy.trackNetwork();
            cy.get('[data-test=app-dialog-cancel]').click();
            cy.get('[data-test=app-dialog-message]').should('not.exist');
            // Once any request the press sent is over, the note is still there.
            cy.settleNetwork();
            row().should('exist');

            row().find('[data-test=row-delete]').click();
            cy.get('[data-test=app-dialog-confirm]').click();
            cy.contains('Note deleted').should('exist');
            cy.throughFreshPage(() => {
                cy.reload();
            });
            // The table has its other rows: an empty one would not prove this note gone.
            cy.get('[data-test=list-row]').should('have.length.at.least', 1);
            row().should('not.exist');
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

    describe('A refused send, on a phone', () => {
        it('shows one notice, keeps it off the leave question, and takes it away on leaving', () => {
            applyViewport('phone');
            cy.loginAs('admin');
            cy.visit('/en/notes/create');

            cy.get('form button[type=submit]').click();
            cy.get('form button[type=submit]').click();
            formNotice()
                .should('have.length', 1)
                .and(($toast) => {
                    // Opaque: a see-through toast over a page reads as neither.
                    expect($toast.css('background-color')).not.to.equal('rgba(0, 0, 0, 0)');
                });

            leaveHalfTyped();

            const parts = [
                '[data-test=app-dialog] .v-card-title',
                '[data-test=app-dialog-message]',
                '[data-test=app-dialog-cancel]',
                '[data-test=app-dialog-confirm]'
            ];
            for (const part of parts) {
                // Retried: the dialog slides in, and the padding follows the toast's measured height.
                formNotice().should(($toast) => {
                    const element = Cypress.$(part)[0];
                    expect(element, part).to.not.equal(undefined);
                    expect(boxesMeet($toast[0], element), `the notice lies on ${part}`).to.equal(
                        false
                    );
                });
            }

            cy.get('[data-test=app-dialog-confirm]').click();
            cy.location('pathname').should('eq', '/en/notes');
            // The stack, not the toast: with no toast left there is nothing to `get`.
            cy.get('.toast-stack').should(
                'not.contain.text',
                'Please fix the highlighted form errors.'
            );
        });
    });

    describe('A refused send, on a screen wide enough for the top', () => {
        it('stands its notice above the title of the leave question', () => {
            applyViewport('phone-landscape');
            cy.loginAs('admin');
            cy.visit('/en/notes/create');

            cy.get('form button[type=submit]').click();
            leaveHalfTyped();

            formNotice().should(($toast) => {
                const title = Cypress.$('[data-test=app-dialog] .v-card-title')[0];
                expect(title, 'the title').to.not.equal(undefined);
                expect($toast[0].getBoundingClientRect().bottom).to.be.at.most(
                    title.getBoundingClientRect().top
                );
            });
        });
    });

    describe('A refused page, with the consent banner up', () => {
        beforeEach(() => {
            switchStatisticsOn();
        });

        it('keeps its notice off both choices', () => {
            applyViewport('phone');
            // A first-time visitor: the global hook answers the banner, this case does not.
            cy.clearCookies();
            cy.visit('/en/notes');
            refusalNotice().should('be.visible');

            refusalNotice().should(($notice) => {
                const choices = Cypress.$(
                    '[data-test=analytics-consent-decline], [data-test=analytics-consent-accept]'
                ).toArray();
                expect(choices).to.have.length(2);
                for (const choice of choices)
                    expect(boxesMeet($notice[0], choice), 'the notice lies on a choice').to.equal(
                        false
                    );
            });
        });

        it('opens the language menu over its raised notice', () => {
            applyViewport('desktop');
            cy.clearCookies();
            cy.visit('/en/notes');
            refusalNotice().should('be.visible');
            // The banner is what raises the notice: without it the click below proves nothing.
            cy.get('[data-test=analytics-consent-banner]').should('be.visible');

            cy.get('[data-test=language-switcher]').click();
            // No `force`: a notice lying on the entry fails the click.
            cy.get('[data-test=language-option-it]').click();
            cy.location('pathname').should('match', /^\/it\//);
        });

        it('keeps the focus scroll clear of its raised notice', () => {
            applyViewport('phone');
            cy.clearCookies();
            cy.visit('/en/notes');
            refusalNotice().should('be.visible');
            cy.get('[data-test=analytics-consent-banner]').should('be.visible');

            // Retried: the room follows the notice's measured height.
            refusalNotice().should(($notice) => {
                const page = $notice[0].ownerDocument.documentElement;
                const window_ = $notice[0].ownerDocument.defaultView;
                const room = Number.parseFloat(
                    window_?.getComputedStyle(page).scrollPaddingTop ?? ''
                );
                expect(room).to.be.at.least($notice[0].getBoundingClientRect().bottom);
            });
        });
    });

    describe('Cover, stale, sort', () => {
        it('shows an uploaded cover on the edit page, the note page and the public page', () => {
            editorNote(`e2e-cover-${unique()}`).then((id) => {
                cy.loginAs('editor');
                cy.visit(`/en/notes/${id}/edit`);
                // The form hydrates from the record; a file picked before that is wiped by it.
                cy.get('[data-test=note-title] input').should('not.have.value', '');
                cy.get('input[type=file]').selectFile('tests/e2e/fixtures/sample-image.png', {
                    force: true
                });
                cy.get('[data-test=note-submit]').click();
                cy.contains('Note updated').should('exist');
                pollForImageSource('img[alt="Image preview"]', UPLOAD_PATH).should(
                    'match',
                    UPLOAD_PATH
                );

                cy.visit(`/en/notes/${id}`);
                pollForImageSource(COVER, UPLOAD_PATH).should('match', UPLOAD_PATH);

                cy.get('[data-test=note-move-publish]').click();
                cy.get('[data-test=note-target-status]').should('contain.text', 'Published');
                cy.visit(`/en/notes/published/${id}`);
                pollForImageSource(COVER, UPLOAD_PATH).should('match', UPLOAD_PATH);
                // The address says nothing of a picture that never arrived.
                cy.get(COVER).its('0.naturalWidth').should('be.greaterThan', 0);
            });
        });

        it('brings an archived note back to a draft', () => {
            editorNote(`e2e-unarchive-${unique()}`).then((id) => {
                cy.apiAs('editor', 'POST', `/notes/${id}/archive`);
                cy.loginAs('editor');
                cy.visit(`/en/notes/${id}`);
                cy.get('[data-test=note-target-status]').should('contain.text', 'Archived');

                cy.get('[data-test=note-move-unarchive]').click();

                cy.get('[data-test=note-target-status]').should('contain.text', 'Draft');
            });
        });

        it('refuses a save over a newer version, and saves once the latest is reloaded', () => {
            editorNote(`e2e-stale-${unique()}`).then((id) => {
                cy.loginAs('editor');
                cy.visit(`/en/notes/${id}/edit`);
                cy.get('[data-test=note-title] input').should('not.have.value', '');

                cy.step('another writer changes the note behind the open form');
                const other = `e2e-other-${unique()}`;
                cy.apiAs('editor', 'PATCH', `/notes/${id}`, { title: other });

                cy.step('this save is refused, and offers the latest');
                cy.get('[data-test=note-title] input').clear();
                cy.get('[data-test=note-title] input').type(`e2e-mine-${unique()}`);
                cy.get('[data-test=note-submit]').click();
                cy.get('[data-test=note-edit-form-error]').should(
                    'contain.text',
                    'your unsaved changes will be replaced'
                );
                cy.get('[data-test=note-reload-latest]').click();
                cy.get('[data-test=note-title] input').should('have.value', other);
                cy.get('[data-test=note-reload-latest]').should('not.exist');

                cy.step('with the latest loaded, the next save goes through');
                const final = `e2e-final-${unique()}`;
                cy.get('[data-test=note-title] input').clear();
                cy.get('[data-test=note-title] input').type(final);
                cy.get('[data-test=note-submit]').click();
                cy.contains('Note updated').should('exist');
            });
        });

        it('refuses it too when Edit was opened from the list', () => {
            const title = `e2e-from-list-${unique()}`;
            editorNote(title).then((id) => {
                cy.loginAs('editor');
                cy.visit('/en/notes');
                cy.get('[data-test=filter-text] input').type(`${title}{enter}`);

                cy.step('opening Edit reads the note: a list row carries no version');
                cy.intercept({ method: 'GET', url: `**/notes/${id}` }).as('read');
                cy.contains('[data-test=list-row]', title).find('[data-test=row-edit]').click();
                cy.wait('@read');
                cy.get('[data-test=note-title] input')
                    .should('have.value', title)
                    .and('not.be.disabled');

                cy.step('another writer changes the note, and this save is refused');
                const other = `e2e-other-${unique()}`;
                cy.apiAs('editor', 'PATCH', `/notes/${id}`, { title: other });
                cy.get('[data-test=note-title] input').clear();
                cy.get('[data-test=note-title] input').type(`e2e-mine-${unique()}`);
                cy.get('[data-test=note-submit]').click();
                cy.get('[data-test=note-edit-form-error]').should(
                    'contain.text',
                    'your unsaved changes will be replaced'
                );

                cy.step('the server still holds the other writer’s title');
                cy.get('[data-test=note-reload-latest]').click();
                cy.get('[data-test=note-title] input').should('have.value', other);
            });
        });

        it('finds a note by its words, and sorts by a header that survives a reload', () => {
            const stem = `e2e-find-${unique()}`;
            editorNote(`${stem} Alpha`);
            editorNote(`${stem} Zulu`);
            cy.loginAs('editor');
            cy.visit('/en/notes');

            cy.step('the text filter keeps the one note whose words match');
            cy.get('[data-test=filter-text] input').type(`${stem} Alpha{enter}`);
            cy.contains('[data-test=list-row]', `${stem} Alpha`).should('exist');
            cy.contains('[data-test=list-row]', `${stem} Zulu`).should('not.exist');

            cy.step('both, newest first; the Title header puts Alpha first, and a reload keeps it');
            cy.get('[data-test=filter-text] input').clear();
            cy.get('[data-test=filter-text] input').type(`${stem}{enter}`);
            cy.get('[data-test=list-row]').should('have.length', 2);
            cy.get('[data-test=list-row]').first().should('contain.text', 'Zulu');
            cy.contains('th', 'Title').click();
            cy.location('search').should('include', 'sort=title');
            cy.get('[data-test=list-row]').first().should('contain.text', 'Alpha');
            cy.reload();
            cy.location('search').should('include', 'sort=title');
            cy.get('[data-test=list-row]').first().should('contain.text', 'Alpha');
        });

        it('reads the list again when the language changes', () => {
            cy.loginAs('admin');
            cy.intercept({ method: 'GET', url: '**/notes?*' }).as('list');
            cy.visit('/en/notes');
            cy.wait('@list');

            cy.get('[data-test=language-switcher]').first().click();
            cy.get('[data-test=language-option-it]').click();

            cy.location('pathname').should('eq', '/it/notes');
            // The second read, and it asks in the new language.
            cy.wait('@list').its('request.headers.accept-language').should('match', /^it/);
        });

        it('opens the translations screen for an editor, and the history for who may read it', () => {
            editorNote(`e2e-links-${unique()}`).then((id) => {
                cy.loginAs('editor');
                cy.visit(`/en/notes/${id}`);
                cy.get('[data-test=note-go-to-edit]').should('exist');
                cy.get('[data-test=note-history]').should('not.exist');
                cy.get('[data-test=note-translations]').click();
                cy.get('#entity-translations-page').should('exist');

                cy.logout();
                cy.loginAs('admin');
                cy.visit(`/en/notes/${id}`);
                cy.get('[data-test=note-history]').click();
                cy.location('pathname').should('include', '/audit');
                cy.location('search').should('include', `target=${id}`);
            });
        });
    });
});
