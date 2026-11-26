/**
 * Typed factory for the one contract shape the shell's own specs build: `aProblem`, the problem
 * details a failed call rejects with.
 *
 * Typed against the generated `Problem`, so a member the contract adds or requires is a compile
 * error here and not a drift nobody sees. The module-owned entities (`anAccount`, `aUser`,
 * `aTask`, …) are `fixtures-<module>.ts` beside this file: each parses what it builds through the
 * generated response schema, and each carries a `requires-module` header, so a strip takes it with
 * its module.
 *
 * Fork of BE `<paired-backend>/tests/support/body-of.ts`, not kept in step.
 */
import { STATUS_CODES } from 'node:http';
import type { ErrorItem, Problem } from '@types';

/** One error item as a spec writes it; `field` is the key `onResponseReject` lifts for the forms. */
type ProblemItem = ErrorItem & { field?: string };

/** The RFC 9110 names Node's `STATUS_CODES` still has under their older spelling. */
const CURRENT_TITLES: Record<number, string> = {
    413: 'Content Too Large',
    422: 'Unprocessable Content'
};

/**
 * The problem details an answered failure rejects with (RFC 9457), as the HTTP layer hands them to
 * a catch. One builder for every spec, typed on the generated `Problem`, so a member the contract
 * adds or requires is a compile error here and not a drift nobody sees.
 *
 * `Problem` has no response schema in `contracts/rest.generated/schemas.zod.ts`, so this fixture is typed on the generated
 * type but not parsed through the contract.
 *
 * @param status - The HTTP status the server answered with.
 * @param errors - The `errors` items; the first one's message is the `detail` unless one is given.
 * @param detail - The summary sentence, when a spec needs one that differs from the first item's.
 * @returns The rejection value.
 */
export const aProblem = (
    status: number,
    errors: ProblemItem[],
    detail: string = errors[0]?.message ?? ''
): Problem => ({
    type: 'about:blank',
    title: CURRENT_TITLES[status] ?? STATUS_CODES[status] ?? 'Error',
    status,
    detail,
    errors
});
