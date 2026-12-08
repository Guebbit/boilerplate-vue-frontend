/**
 * @module
 * Builds the browser-storage inventory from its three sources: the backend's cookies (synced in as
 * `contracts/cookies.yaml`), the shell's own rows and each module's own rows. A row names its
 * group, never a position: the table lists the groups in order, and inside one the backend's
 * cookies come first, then the shell's rows, then the modules' by name. A cookie the backend adds
 * is a sign-in row without being placed. Pure: no filesystem, so a test can walk every refusal.
 *
 * @see docs/understand/shared-rules.md
 */
import type { BrowserStorageRules, SyncedCookies } from './rules';

/**
 * The groups of the privacy page's table, in the order it shows them: what keeps a visitor signed
 * in, their choices, what a cart or checkout remembers, then what exists only after consent. A
 * module names a group, never a position, so two modules' rows cannot collide on a number.
 */
export const STORAGE_GROUPS = ['sign-in', 'choices', 'cart', 'consent'] as const;

/** One row of the merged inventory, as the generated file carries it. */
interface InventoryRow {
    /** The row's id. */
    id: string;
    /** The name the browser stores it under. */
    name: string;
    /** Who writes it. */
    setter: 'backend' | 'frontend' | 'library';
    /** Where it lives. */
    kind: 'cookie' | 'localStorage' | 'sessionStorage';
    /** Whether it needs the visitor's agreement. */
    necessity: 'necessary' | 'consent';
    /** The feature that has to be configured for the row to exist. */
    when?: 'analytics' | 'faro';
    /** Who lists it on the privacy page: `backend`, `shell`, or the module folder that declares it. */
    owner: string;
}

/** A row before it is placed: everything but who lists it, plus the group it sorts into. */
type Unplaced = Omit<InventoryRow, 'id' | 'owner'> & { group: (typeof STORAGE_GROUPS)[number] };

/** What the generated file is written from. */
export interface BrowserStorageDocument {
    /** The rows in display order. */
    items: InventoryRow[];
    /** Each row's stored name, by id. */
    names: Record<string, string>;
}

/**
 * Merges the backend's cookies, the shell's rows and every module's rows into one grouped inventory.
 *
 * @param shell - the parsed `shared/rules/browser-storage.yaml`
 * @param modules - each module's parsed `browser-storage.yaml`, by module folder, in the order they list
 * @param synced - the parsed `contracts/cookies.yaml`
 * @returns the rows in display order, and their names by id
 * @throws {Error} when an id is declared by two sources, or two rows share a stored name
 */
export const buildBrowserStorage = (
    shell: BrowserStorageRules,
    modules: Record<string, BrowserStorageRules>,
    synced: SyncedCookies
): BrowserStorageDocument => {
    const rows = new Map<string, InventoryRow & Pick<Unplaced, 'group'>>();

    /**
     * Adds one source's rows.
     * @param owner - who lists them
     * @param added - the rows, by id, each with its group
     * @throws {Error} when an id is already held
     */
    const add = (owner: string, added: [string, Unplaced][]): void => {
        for (const [id, row] of added) {
            const held = rows.get(id);
            if (held)
                throw new Error(
                    held.owner === 'backend'
                        ? `browser-storage: ${id} is also a backend cookie`
                        : `browser-storage: ${id} is declared by both ${held.owner} and ${owner}`
                );
            rows.set(id, { id, ...row, owner });
        }
    };

    add(
        'backend',
        Object.entries(synced.cookies).map(([id, row]) => [
            id,
            {
                name: row.name,
                setter: row.setter,
                kind: row.kind,
                necessity: row.necessity,
                group: 'sign-in'
            }
        ])
    );
    add('shell', Object.entries(shell.items));
    for (const [module, rules] of Object.entries(modules)) add(module, Object.entries(rules.items));

    const names = [...rows.values()].map((row) => row.name);
    if (new Set(names).size !== names.length)
        throw new Error('browser-storage: two rows share a stored name');

    // `toSorted` is stable: inside a group the order the rows were added in stays.
    const items = [...rows.values()]
        .toSorted((a, b) => STORAGE_GROUPS.indexOf(a.group) - STORAGE_GROUPS.indexOf(b.group))
        .map(({ group: _group, ...row }) => row);
    return {
        items,
        names: Object.fromEntries(items.map((row) => [row.id, row.name]))
    };
};
