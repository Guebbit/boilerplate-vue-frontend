/**
 * `scripts/e2e/touched-specs.ts` — which live specs a pull request's changed files call for.
 */
import { describe, expect, it } from 'vitest';
import { touchedSpecs } from '../../../../scripts/e2e/touched-specs';

const SPECS = [
    'tests/e2e/specs/harness.cy.ts',
    'src/modules/notes/tests/e2e/a11y.cy.ts',
    'src/modules/notes/tests/e2e/note.cy.ts',
    'src/modules/site/tests/e2e/operator.cy.ts'
];

describe('touchedSpecs', () => {
    it('runs every spec of a module whose files changed, and nothing of the others', () => {
        expect(touchedSpecs(['src/modules/notes/components/NoteList.vue'], SPECS)).toEqual([
            'src/modules/notes/tests/e2e/a11y.cy.ts',
            'src/modules/notes/tests/e2e/note.cy.ts'
        ]);
    });

    it('runs a spec that itself changed, outside any module', () => {
        expect(touchedSpecs(['tests/e2e/specs/harness.cy.ts'], SPECS)).toEqual([
            'tests/e2e/specs/harness.cy.ts'
        ]);
    });

    it('runs every spec when the Cypress support code changed', () => {
        expect(touchedSpecs(['tests/support/e2e/commands.ts'], SPECS)).toEqual(
            [...SPECS].toSorted()
        );
    });

    it('runs nothing for a change no spec answers to', () => {
        expect(touchedSpecs(['docs/build/live-e2e.md', 'src/kernel/index.ts'], SPECS)).toEqual([]);
    });
});
