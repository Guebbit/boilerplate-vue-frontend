/**
 * @module
 * How the permissions a token may hold are grouped for the create form: by subject, with the
 * viewer's own ones told apart. Pure: it reads the list the server offered and the rules the server
 * published, and never adds or drops an id.
 */

/**
 * The part of a published ability rule the grouping reads.
 */
export interface PermissionRule {
    action: string | readonly string[];
    subject?: string | readonly string[];
    conditions?: unknown;
}

/**
 * One permission the form offers.
 */
export interface PermissionItem {
    /** The rule as the contract spells it, `<action>:<Subject>`. */
    id: string;
    action: string;
    /** The viewer holds it over their own records only. */
    own: boolean;
}

/**
 * The permissions over one subject.
 */
export interface PermissionGroup {
    subject: string;
    items: PermissionItem[];
}

/**
 * Whether a rule is narrowed to the viewer's own records: it names the action and the subject, and
 * carries a `userId` condition.
 *
 * @param rule - One published rule.
 * @param action - The permission's action.
 * @param subject - The permission's subject.
 */
const isOwnRule = (rule: PermissionRule, action: string, subject: string): boolean =>
    [rule.action].flat().includes(action) &&
    [rule.subject].flat().includes(subject) &&
    typeof rule.conditions === 'object' &&
    rule.conditions !== null &&
    'userId' in rule.conditions;

/**
 * Groups the offered permissions by subject: groups holding an "own" one first, then by subject.
 *
 * @param permissions - The offered rules, `<action>:<Subject>`, in the server's order.
 * @param rules - The viewer's published rules.
 */
export const permissionGroupsOf = (
    permissions: readonly string[],
    rules: readonly PermissionRule[]
): PermissionGroup[] => {
    const groups = new Map<string, PermissionItem[]>();

    for (const id of permissions) {
        const [action = '', subject = ''] = id.split(':', 2);
        const items = groups.get(subject) ?? [];
        items.push({ id, action, own: rules.some((rule) => isOwnRule(rule, action, subject)) });
        groups.set(subject, items);
    }

    const hasOwn = (group: PermissionGroup) => (group.items.some((item) => item.own) ? 0 : 1);

    return [...groups]
        .map(([subject, items]) => ({ subject, items }))
        .toSorted((a, b) => hasOwn(a) - hasOwn(b) || a.subject.localeCompare(b.subject));
};
