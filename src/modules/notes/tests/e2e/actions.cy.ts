/**
 * @module
 * The note module's failure rows, run through the shared `actionTable` runner: each control is
 * pressed with its request answered by a server fault, and the page must show the alert, keep
 * what was typed, and work again once the stub is gone. This is the table a new module copies.
 */
import { actionTable } from '../../../../../tests/support/e2e/action-table';

/** The editor's seeded published note, the same pinned id the a11y sweep edits. */
const EDITOR_PUBLISHED = '65e1a0000000000000000e01';

/** That note's row, by its title: "some row is listed" would be true of any other one. */
const PUBLISHED_ROW = '[data-test=list-row]:contains("Training a puppy to sit")';

actionTable('note', [
    {
        name: 'a failed create keeps the form and its typed values, and a retry succeeds',
        persona: 'editor',
        route: '/en/notes/create',
        prepare: () => {
            cy.get('[data-test=note-title] input').type('A note that fails to save');
            cy.get('[data-test=note-body] textarea').type('Typed before the fault.');
        },
        trigger: () => {
            cy.get('form button[type=submit]').click();
        },
        intercept: { method: 'POST', url: '**/notes', operation: '/notes' },
        kind: 'form',
        alert: 'note-create-error',
        message: 'The create failed',
        control: 'form button[type=submit]'
    },
    {
        name: 'a failed edit keeps the form and its typed values, and a retry succeeds',
        persona: 'editor',
        route: `/en/notes/${EDITOR_PUBLISHED}/edit`,
        prepare: () => {
            cy.get('[data-test=note-title] input').should('not.have.value', '');
            cy.get('[data-test=note-title] input').type(' (edited)');
        },
        trigger: () => {
            cy.get('[data-test=note-submit]').click();
        },
        intercept: {
            method: 'PATCH',
            url: `**/notes/${EDITOR_PUBLISHED}`,
            operation: '/notes/{id}'
        },
        kind: 'form',
        alert: 'note-edit-form-error',
        message: 'The save failed',
        control: '[data-test=note-submit]'
    },
    {
        name: 'a failed delete keeps the row listed and shows the alert, and a retry succeeds',
        persona: 'editor',
        route: '/en/notes',
        trigger: () => {
            cy.get(`${PUBLISHED_ROW} [data-test=row-delete]`).click();
            cy.get('[data-test=app-dialog-confirm]').click();
        },
        intercept: { method: 'DELETE', url: '**/notes/*', operation: '/notes/{id}' },
        kind: 'row',
        alert: 'notes-list-row-action-error',
        message: 'The delete failed',
        listed: PUBLISHED_ROW
    },
    {
        name: 'a failed delete from the detail page keeps the note and its button, and a retry succeeds',
        persona: 'editor',
        route: `/en/notes/${EDITOR_PUBLISHED}`,
        trigger: () => {
            cy.get('[data-test=note-delete]').click();
            cy.get('[data-test=app-dialog-confirm]').click();
        },
        intercept: {
            method: 'DELETE',
            url: `**/notes/${EDITOR_PUBLISHED}`,
            operation: '/notes/{id}'
        },
        kind: 'row',
        alert: 'note-target-delete-error',
        message: 'The delete failed',
        listed: '[data-test=note-delete]'
    },
    {
        name: 'a failed status move shows the alert in place and keeps the buttons, and a retry succeeds',
        persona: 'editor',
        route: `/en/notes/${EDITOR_PUBLISHED}`,
        trigger: () => {
            cy.get('[data-test=note-move-archive]').click();
        },
        intercept: {
            method: 'POST',
            url: `**/notes/${EDITOR_PUBLISHED}/archive`,
            operation: '/notes/{id}/archive'
        },
        kind: 'row',
        alert: 'note-target-status-error',
        message: 'The move failed',
        listed: '[data-test=note-status-actions]'
    }
]);
