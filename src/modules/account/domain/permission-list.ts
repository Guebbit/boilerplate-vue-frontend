/**
 * @module
 * The signed-in person's rules, grouped for reading: one line per subject, the actions after it.
 * Pure, so the profile card is only a loop over the answer. What the server published, for reading
 * and no authority: the server re-checks every write.
 */

/**
 * One rule as the session's ability keeps it, reduced to what the list reads.
 */
export interface PermissionRule {
    /** What the rule allows; one name, or several that share the rule. */
    action: string | readonly string[];
    /** What the rule is about; one name, or several that share the rule. */
    subject: string | readonly string[];
    /** The CASL condition, when the rule holds only for some rows. */
    conditions?: Record<string, unknown>;
    /** A rule that takes the permission away; the server emits none. */
    inverted?: boolean;
}

/**
 * One subject and what the person may do to it.
 */
export interface PermissionLine {
    /** The subject's name, as the contract spells it (`Note`). */
    subject: string;
    /** The actions, sorted; `ownOnly` when every rule of that action holds for the person's own rows only. */
    actions: { action: string; ownOnly: boolean }[];
}

/**
 * Whether a rule holds for the person's own rows only: its condition names `userId`. Another
 * condition (`tenantId`, `active`) narrows the rows without making them the person's own.
 */
const isOwnOnly = (rule: PermissionRule): boolean =>
    rule.conditions !== undefined && 'userId' in rule.conditions;

/**
 * Groups rules by subject, then by action, both sorted. An action is `ownOnly` only when every rule
 * that grants it for that subject is, so a rule for everyone's rows next to one for the person's own
 * reads as the wider one.
 *
 * @param rules - the session's rules (`ability.rules`)
 * @returns one line per subject, empty for no rules
 */
export const permissionsOf = (rules: readonly PermissionRule[]): PermissionLine[] => {
    // subject -> action -> whether every rule seen so far is own-only
    const grouped = new Map<string, Map<string, boolean>>();
    for (const rule of rules) {
        if (rule.inverted === true) continue;
        for (const subject of [rule.subject].flat()) {
            const actions = grouped.get(subject) ?? new Map<string, boolean>();
            for (const action of [rule.action].flat())
                actions.set(action, (actions.get(action) ?? true) && isOwnOnly(rule));
            grouped.set(subject, actions);
        }
    }
    return [...grouped]
        .toSorted(([a], [b]) => a.localeCompare(b))
        .map(([subject, actions]) => ({
            subject,
            actions: [...actions]
                .toSorted(([a], [b]) => a.localeCompare(b))
                .map(([action, ownOnly]) => ({ action, ownOnly }))
        }));
};
