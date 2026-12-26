/**
 * @module
 * `permissionGroupsOf`: which of the offered rules are the viewer's "own", and in what order the
 * subjects come.
 */
import { describe, expect, it } from 'vitest';
import { permissionGroupsOf } from '../domain/permission-groups.ts';

/** An administrator: their own notes, and everyone's. */
const RULES = [
    { action: 'read', subject: 'Note', conditions: { userId: 'u1' } },
    { action: 'readAll', subject: 'Note' },
    { action: ['read', 'write'], subject: 'Account', conditions: { userId: 'u1' } },
    { action: 'read', subject: 'Locale' }
];

describe('permissionGroupsOf', () => {
    it('puts the groups holding an own rule first, then sorts by subject', () => {
        const groups = permissionGroupsOf(
            ['read:Locale', 'read:Note', 'readAll:Note', 'write:Account'],
            RULES
        );

        expect(groups.map((group) => group.subject)).toEqual(['Account', 'Note', 'Locale']);
    });

    it("tells an admin's `read:Note` own and `readAll:Note` not", () => {
        const [group] = permissionGroupsOf(['read:Note', 'readAll:Note'], RULES);

        expect(group?.items).toEqual([
            { id: 'read:Note', action: 'read', own: true },
            { id: 'readAll:Note', action: 'readAll', own: false }
        ]);
    });

    it('keeps a subject nothing knows, and never adds or drops an id', () => {
        const offered = ['read:Unworded', 'read:Locale', 'write:Account'];
        const ids = permissionGroupsOf(offered, RULES).flatMap((group) =>
            group.items.map((item) => item.id)
        );

        expect(ids.toSorted()).toEqual(offered.toSorted());
    });
});
