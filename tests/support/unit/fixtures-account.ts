// requires-module: account
/**
 * Typed factories for the `account` module's contract entity: `anAccount`. Typed against the
 * generated contract types and parsed through `UpdateAccountResponse`, so a value a spec overrides
 * with one the contract refuses fails at the factory; the result is the original object, never the
 * parse. Deleted with the module (`demo:remove` reads the header).
 */
import { UpdateAccountResponse } from '@api/schemas';
import { contractBody } from './orval-fixture-schema.ts';
import type { Account } from '@types';

/**
 * A valid account as `PATCH /account` answers it — the three required fields, plus whatever a case
 * sets.
 *
 * @param overrides - the fields a case actually cares about
 * @returns an `Account` that parses against the generated schema
 */
export const anAccount = (overrides: Partial<Account> = {}): Account =>
    contractBody<Account>(UpdateAccountResponse, {
        id: '1',
        email: 'ada@example.com',
        username: 'ada',
        ...overrides
    });
