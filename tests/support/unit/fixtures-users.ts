// requires-module: users
/**
 * Typed factories for the `users` module's contract entities: `aUser` and its `UserActions` flags.
 * Typed against the generated contract types and parsed through `GetUserByIdResponse`, so a value
 * a spec overrides with one the contract refuses fails at the factory; the result is the original
 * object, never the parse. Deleted with the module (`demo:remove` reads the header).
 */
import { GetUserByIdResponse } from '@api/schemas';
import { contractBody } from './orval-fixture-schema.ts';
import type { User, UserActions } from '@types';

/** Every `UserActions` flag `false`: a row the caller may do nothing to. */
export const NO_USER_ACTIONS: UserActions = {
    update: false,
    assignRole: false,
    revokeRole: false,
    delete: false,
    hardDelete: false,
    restore: false,
    activate: false,
    deactivate: false
};

/** Every `UserActions` flag `true`: a row the caller may do anything to. */
export const ALL_USER_ACTIONS: UserActions = {
    update: true,
    assignRole: true,
    revokeRole: true,
    delete: true,
    hardDelete: true,
    restore: true,
    activate: true,
    deactivate: true
};

/**
 * `UserActions` with every flag `false` but the ones a case names.
 *
 * @param allowed - the flags that are `true`
 * @returns a complete `UserActions`
 */
export const userActionsOf = (allowed: Partial<UserActions>): UserActions => ({
    ...NO_USER_ACTIONS,
    ...allowed
});

/**
 * A valid user as `GET /users/{id}` answers it — the required fields (`actions` included, all
 * `false`), plus whatever a case sets.
 *
 * @param overrides - the fields a case actually cares about
 * @returns a `User` that parses against the generated schema
 */
export const aUser = (overrides: Partial<User> = {}): User =>
    contractBody<User>(GetUserByIdResponse, {
        id: '1',
        email: 'ada@example.com',
        username: 'ada',
        actions: NO_USER_ACTIONS,
        ...overrides
    });
