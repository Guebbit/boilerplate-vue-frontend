/**
 * @module
 * Promise wrapper around `UserAccessDialog.vue`, so a caller awaits the admin's decision the same
 * way it already awaits `useDialogStore().confirm()` — `request(...).then((result) => ...)` —
 * instead of wiring its own open flag and resolver. `UserAccessDialog` itself stays a plain
 * `v-model` component (this module's usual pattern, see `LanguageFormDialog.vue`); this composable
 * is what three call sites (`UsersList.vue`, `UserTarget.vue`, `UserEdit.vue`) would otherwise each
 * reimplement.
 */
import { ref, watch } from 'vue';
import type { UserActions } from '@types';

/**
 * The user the dialog is acting on, and its current, server-loaded role/active state — the
 * baseline `UserAccessDialog` compares an admin's choice against.
 */
export interface UserAccessDialogTarget {
    id: string;
    name: string;
    role?: string;
    active?: boolean;
    /**
     * What the signed-in admin may do to this account, as the server answered for the row. The
     * dialog offers the role picker only with `assignRole` and the status toggle only with the
     * `activate` / `deactivate` flag for the move.
     * Absent reads as "everything", the shape of a caller that never loaded the row's actions.
     */
    actions?: UserActions;
}

/**
 * A `request()` call's options — `skipPicker` and the values already chosen elsewhere, for
 * `UserEdit.vue`'s case: its own form collected role/active, so the dialog only needs to run its
 * confirm step, not offer the picker again.
 */
export interface UserAccessDialogRequestOptions {
    skipPicker?: boolean;
    chosenRole?: string;
    chosenActive?: boolean;
}

/**
 * The admin's decision — each field present only when it differs from the target's loaded value.
 * The store's `applyAccessChange` turns it into the `assign-role` / `revoke-role` door (role) and an
 * activate / deactivate call.
 */
export interface UserAccessDialogResult {
    /** The new role; `null` removes the staff role (the dialog's "none" option). */
    role?: string | null;
    active?: boolean;
}

/**
 * One dialog instance's open state and pending request, shared between a view and its template.
 *
 * @returns `isOpen` and `target`/`options` to bind onto `<UserAccessDialog>`, `request()` to open
 *  it and await the outcome, and `confirm`/`cancel` to wire onto the dialog's own events.
 */
export const useUserAccessDialog = () => {
    /**
     * Whether the dialog is currently shown.
     */
    const isOpen = ref(false);

    /**
     * The user the open dialog is acting on; `undefined` while closed.
     */
    const target = ref<UserAccessDialogTarget>();

    /**
     * The open dialog's picker/skip-picker configuration; `undefined` while closed.
     */
    const options = ref<UserAccessDialogRequestOptions>();

    /**
     * Settles the promise `request()` handed back to its caller. `undefined` while closed.
     */
    let settle: ((result?: UserAccessDialogResult) => void) | undefined;

    /**
     * Opens the dialog for one user and returns a promise for the admin's decision.
     *
     * @param requestedTarget - Who the dialog acts on, and their loaded role/active.
     * @param requestOptions - Skip-picker mode plus the values already chosen, for `UserEdit.vue`.
     * @returns A promise resolving with the changed fields once the admin confirms, or `undefined`
     *  once they cancel — never rejects, mirroring `useDialogStore().confirm()`.
     */
    const request = (
        requestedTarget: UserAccessDialogTarget,
        requestOptions: UserAccessDialogRequestOptions = {}
    ): Promise<UserAccessDialogResult | undefined> => {
        target.value = requestedTarget;
        options.value = requestOptions;
        isOpen.value = true;
        return new Promise((resolve) => {
            settle = resolve;
        });
    };

    /**
     * Closes the dialog and settles its promise, whichever way it ended.
     *
     * @param result - The confirmed change, or `undefined` on cancel.
     */
    const settleAndClose = (result?: UserAccessDialogResult) => {
        isOpen.value = false;
        settle?.(result);
        settle = undefined;
    };

    /**
     * Escape and a click beside the dialog close it through its `v-model`, with no `cancel`: a
     * closed dialog is a no. After `confirm` or `cancel` there is nothing left to settle.
     */
    watch(isOpen, (open) => {
        if (!open) settleAndClose();
    });

    return {
        isOpen,
        target,
        options,
        request,
        confirm: (result: UserAccessDialogResult) => settleAndClose(result),
        cancel: () => settleAndClose(undefined)
    };
};
