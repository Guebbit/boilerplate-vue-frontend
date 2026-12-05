/**
 * @module
 * `permissionsOf` turns the session's rules into one line per subject: the actions sorted after it,
 * "own rows only" where every rule of that action carries the `userId` condition and no other.
 */
import { describe, expect, it } from 'vitest';
import { permissionsOf, type PermissionRule } from '../domain/permission-list.ts';

/** The condition the server writes for "the person's own rows". */
const OWN = { userId: '$caller.id' };

describe('permissionsOf', () => {
    it('answers nothing for no rules', () => {
        expect(permissionsOf([])).toEqual([]);
    });

    it('groups by subject, sorted by subject and then by action', () => {
        const rules: PermissionRule[] = [
            { action: 'update', subject: 'Note' },
            { action: 'read', subject: 'Note' },
            { action: 'read', subject: 'ApiKey' }
        ];

        expect(permissionsOf(rules)).toEqual([
            { subject: 'ApiKey', actions: [{ action: 'read', ownOnly: false }] },
            {
                subject: 'Note',
                actions: [
                    { action: 'read', ownOnly: false },
                    { action: 'update', ownOnly: false }
                ]
            }
        ]);
    });

    it('marks an action own-only when its rule carries the userId condition', () => {
        const [line] = permissionsOf([{ action: 'read', subject: 'Order', conditions: OWN }]);

        expect(line?.actions).toEqual([{ action: 'read', ownOnly: true }]);
    });

    it('does not read a tenant condition alone as ownership', () => {
        const [line] = permissionsOf([
            { action: 'read', subject: 'Note', conditions: { tenantId: 't1' } }
        ]);

        expect(line?.actions[0]?.ownOnly).toBe(false);
    });

    it('does not read a visibility condition as ownership', () => {
        const [line] = permissionsOf([
            { action: 'read', subject: 'Locale', conditions: { active: true } }
        ]);

        expect(line?.actions[0]?.ownOnly).toBe(false);
    });

    it('reads own plus everyone’s as the wider one, whatever the order', () => {
        const own = { action: 'read', subject: 'Order', conditions: OWN };
        const all = { action: 'read', subject: 'Order' };

        expect(permissionsOf([own, all])[0]?.actions).toEqual([{ action: 'read', ownOnly: false }]);
        expect(permissionsOf([all, own])[0]?.actions).toEqual([{ action: 'read', ownOnly: false }]);
    });

    it('lets a rule name several actions and subjects', () => {
        const lines = permissionsOf([{ action: ['read', 'update'], subject: ['Note', 'Task'] }]);

        expect(lines.map((line) => [line.subject, line.actions.length])).toEqual([
            ['Note', 2],
            ['Task', 2]
        ]);
    });

    it('skips an inverted rule', () => {
        expect(permissionsOf([{ action: 'read', subject: 'Note', inverted: true }])).toEqual([]);
    });
});
