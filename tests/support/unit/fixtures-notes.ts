// requires-module: notes
/**
 * Typed factory for the `notes` module's contract entity: `aNote`.
 * Typed against the generated contract type and parsed through `GetNoteByIdResponse`, so a value a
 * spec overrides with one the contract refuses fails at the factory; the result is the original
 * object, never the parse. Deleted with the module (its header names it).
 */
import { GetNoteByIdResponse } from '@api/schemas';
import { contractBody } from './orval-fixture-schema.ts';
import type { Note } from '@types';

/**
 * A valid note as `GET /notes/{id}` answers it: every required field (`actions` included, all
 * `false`), plus whatever a case sets.
 *
 * @param overrides - the fields a case actually cares about
 * @returns a `Note` that parses against the generated schema
 */
export const aNote = (overrides: Partial<Note> = {}): Note =>
    contractBody<Note>(GetNoteByIdResponse, {
        id: 'ex-1',
        title: 'A title',
        body: 'A body',
        status: 'draft',
        userId: 'u-1',
        createdAt: '2026-01-01T00:00:00.000Z',
        actions: { publish: false, archive: false, unarchive: false, update: false, delete: false },
        ...overrides
    });
