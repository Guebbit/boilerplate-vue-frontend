/**
 * @module
 * The options of every role select in this module, read from the server: the roles the signed-in
 * caller may assign, as the `abilities` of `GET /account` published them. There is no list in this repo to
 * drift, and the picker offers exactly what the write would accept instead of a role it would
 * answer `409` to.
 */
import { useI18n } from 'vue-i18n';
import { useSessionStore } from '@/infrastructure/session.ts';

/**
 * One `v-select` option. A role's value and title are the same raw name: roles are data in the
 * shared files, which a fork may change, not an enum with translated titles. The one translated
 * option is the empty value, which means "no staff role": a plain customer.
 */
export interface RoleOption {
    value: string;
    title: string;
}

/**
 * The role options for the signed-in caller.
 *
 * @returns `grantableRoles` — the names the caller may assign, empty when they may assign none —
 *  and `roleOptions`, which builds the select's items.
 */
export const useRoleOptions = () => {
    /** The session, whose `grantableRoles` is what the server last answered. */
    const session = useSessionStore();

    /** Translates the one option that is not a role name. */
    const { t } = useI18n();

    /**
     * Select items: "no staff role" first, then the grantable roles, plus the target's current role
     * so the select can still show a value the caller could not assign themselves.
     *
     * @param currentRole - the role the edited account holds now, if any
     */
    const roleOptions = (currentRole?: string): RoleOption[] => {
        const names = new Set(session.grantableRoles);
        if (currentRole) names.add(currentRole);
        return [
            { value: '', title: t('user-access-dialog.role-none') },
            ...[...names].map((role) => ({ value: role, title: role }))
        ];
    };

    return { grantableRoles: () => session.grantableRoles, roleOptions };
};
