// requires-module: tasks
/**
 * Typed factories for the `tasks` module's contract entities: `aTask` and `aTaskListItem`. Typed
 * against the generated contract types and parsed through `GetTaskResponse`, so a value a spec
 * overrides with one the contract refuses fails at the factory; the result is the original object,
 * never the parse. Deleted with the module (`demo:remove` reads the header).
 */
import { GetTaskResponse } from '@api/schemas';
import { contractBody } from './orval-fixture-schema.ts';
import type { Task, TaskListItem } from '@types';

/**
 * A new, unassigned visitor task the way the API answers it; a case overrides what it needs.
 *
 * @param overrides - Fields to replace.
 * @returns A task that passes the response schema.
 */
export const aTask = (overrides: Partial<Task> = {}): Task =>
    contractBody<Task>(GetTaskResponse, {
        id: 't1',
        source: 'visitor',
        kind: 'contact',
        routeSet: 'TaskDisplay',
        notes: [],
        overdue: false,
        actions: {
            resolve: true,
            markSpam: true,
            reopen: false,
            assign: true,
            unassign: false,
            note: true,
            delete: true
        },
        email: 'curious@example.com',
        subject: 'A question',
        message: 'About the cats',
        status: 'new',
        createdAt: '2026-01-01T00:00:00.000Z',
        ...overrides
    });

/**
 * A row of the staff inbox as `POST /tasks/search` answers it: a preview of the message, no notes.
 *
 * @param overrides - the fields a case actually cares about
 * @returns a `TaskListItem`
 */
export const aTaskListItem = (overrides: Partial<TaskListItem> = {}): TaskListItem => ({
    id: 't1',
    source: 'visitor',
    kind: 'contact',
    overdue: false,
    actions: {
        resolve: true,
        markSpam: true,
        reopen: false,
        assign: true,
        unassign: false,
        note: true,
        delete: true
    },
    email: 'curious@example.com',
    subject: 'A question',
    messagePreview: 'About the cats',
    status: 'new',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides
});
