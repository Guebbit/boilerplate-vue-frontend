/**
 * @module
 * Which flags the audit log can filter and badge by. The enabled modules' `auditFlags` are
 * installed once at boot (`main.ts`), the way `record-routes.ts` installs the audit targets: the
 * audit log may not import the modules that raise the flags, so a build without them has no flag
 * filter and the observability code names none.
 */

/**
 * Every enabled module's audit flags, in module order.
 */
let registeredFlags: readonly string[] = [];

/**
 * Install the enabled modules' audit flags. Replaces rather than appends. Skip it and the audit
 * log offers no flag filter.
 *
 * @param flags - flag names, from `collectModuleAuditFlags`
 */
export const registerAuditFlags = (flags: readonly string[]): void => {
    registeredFlags = flags;
};

/**
 * The audit flags the enabled modules declared.
 *
 * @returns The flag names, empty when no enabled module raises one.
 */
export const declaredAuditFlags = (): readonly string[] => registeredFlags;
