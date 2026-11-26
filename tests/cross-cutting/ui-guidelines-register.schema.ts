/**
 * @module
 * The shape of `scripts/audit/ui-guidelines/register.yaml`: one row per check of the UI-guideline
 * group, or per rule the app does not apply. Beside the spec that reads it, because the spec is
 * the register's only reader in code; the audit's Step 0 reads the YAML by path.
 *
 * @see docs/build/ai-auditing.md
 */
import { z } from 'zod';

/** How a row is checked. `excluded` is a rule the audit must not flag. */
export const CHECKS = ['eslint', 'vitest', 'cypress', 'audit', 'excluded'] as const;

/** One row of the register. */
export const registerRowSchema = z.strictObject({
    /** Unique, kebab case. */
    id: z.string().regex(/^[\d.a-z-]+$/),
    /** Where the rule comes from: `wig:<line>`, `wig:<first>-<last>`, `wcag:2.4.11`, `govuk`… */
    source: z.string().min(1),
    /** The rule in a few words (never a copy of the source's text). */
    rule: z.string().min(1),
    check: z.enum(CHECKS),
    /**
     * `eslint`: a rule id. `vitest` and `cypress`: a repo file. `audit`: `<audit>:<item>`.
     * `excluded`: the reason the rule is not applied.
     */
    where: z.string().min(1),
    /** The decision that shaped the row: `plan`, a card id (`Q4`) or `UIG-5`. */
    card: z.string().min(1)
});

/** Shape of the whole file. */
export const registerSchema = z
    .strictObject({ rows: z.array(registerRowSchema).min(1) })
    .refine(
        (register) => new Set(register.rows.map((row) => row.id)).size === register.rows.length,
        {
            message: 'a row id is used twice'
        }
    );

/** One parsed row. */
export type RegisterRow = z.infer<typeof registerRowSchema>;
