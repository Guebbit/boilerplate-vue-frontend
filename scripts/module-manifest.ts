/**
 * @module
 * Each FE module's tier and the siblings it may reach, read from `src/modules/<name>/module.yaml`
 * — the same two fields, the `tier:` tag in `tags` and `dependsOn`, the paired backend keeps in
 * its own `module.yaml`. Deleting a module folder
 * deletes its metadata, so nothing here goes stale.
 *
 * Tier (the one `tier:` tag a module's `tags` carry):
 * - `tier:empty` is the bare boilerplate.
 * - `core` ships with every deployment.
 * - `shop` is the demo domain; the core tiers do not carry it.
 *
 * `dependsOn` holds BACKEND module names. One with no FE folder (`addresses`, `audit-logs`) is
 * fine: `account` folds address-book screens into itself. A module calling ITS OWN backend
 * counterpart needs no entry. The reason for each edge lives on the module's docs page
 * (`docs/modules/<module>.md`, "Its neighbourhood"); see `docs/understand/strategic-ddd.md` §2.
 *
 * Read by `eslint.config.ts` (coupling and core-may-not-import-shop), the scripts,
 * and the cross-cutting specs. A module with no `module.yaml`, or tags that carry no single valid tier, is
 * reported in `problems` and fails the module-groups cross-cutting spec.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

/** The tiers a module may declare, as `tier:<name>` in its `tags`. */
export const MODULE_TIER_NAMES = ['empty', 'core', 'shop'] as const;

/** One module's tier. */
export type ModuleTier = (typeof MODULE_TIER_NAMES)[number];

/** What a tier tag starts with; every other tag is free-form. */
const TIER_PREFIX = 'tier:';

/**
 * What the loader read from a `src/modules` tree.
 *
 * - `folders`: every module folder on disk.
 * - `tiers`: tier by module name; a module whose tags carry no single valid tier is absent.
 * - `edges`: `dependsOn` by module name; a module with no `dependsOn` is absent.
 * - `problems`: one sentence per module whose `module.yaml` is missing or invalid.
 */
export interface ModuleManifest {
    folders: string[];
    tiers: Record<string, ModuleTier>;
    edges: Record<string, string[]>;
    problems: string[];
}

/** The real `src/modules` directory, one level up from `scripts/`. */
const REAL_MODULES_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '..',
    'src',
    'modules'
);

/** Whether a value is one of {@link MODULE_TIER_NAMES}. */
const isModuleTier = (value: unknown): value is ModuleTier =>
    new Set<unknown>(MODULE_TIER_NAMES).has(value);

/** The string items of a YAML value, or none when it is not a list. */
const stringList = (value: unknown): string[] =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

/**
 * Reads every module's `module.yaml` under a `src/modules` tree.
 * Takes the root so a test can point it at a scratch tree.
 *
 * @param modulesRoot - a `src/modules` directory
 * @returns the manifest; never throws on a missing or invalid file, it lists it in `problems`
 */
export const loadModuleManifest = (modulesRoot: string): ModuleManifest => {
    const manifest: ModuleManifest = { folders: [], tiers: {}, edges: {}, problems: [] };
    const folders = readdirSync(modulesRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map(({ name }) => name)
        .toSorted();

    for (const name of folders) {
        manifest.folders.push(name);
        const file = path.join(modulesRoot, name, 'module.yaml');
        if (!existsSync(file)) {
            manifest.problems.push(`Module "${name}" has no module.yaml.`);
            continue;
        }
        /**
         * `yaml` package: `parse` turns the document into plain JS values (unknown shape).
         * https://eemeli.org/yaml/#yaml-parse
         */
        const fields = parse(readFileSync(file, 'utf8')) as {
            dependsOn?: unknown;
            tags?: unknown;
        } | null;
        // Free-form tags are informational: a non-string item is a typo.
        if (
            fields?.tags !== undefined &&
            !(Array.isArray(fields.tags) && fields.tags.every((tag) => typeof tag === 'string'))
        ) {
            manifest.problems.push(`Module "${name}" has a "tags" that is not a list of strings.`);
            continue;
        }
        const claims = stringList(fields?.tags).filter((tag) => tag.startsWith(TIER_PREFIX));
        const tier = claims[0]?.slice(TIER_PREFIX.length);
        if (claims.length !== 1 || !isModuleTier(tier)) {
            manifest.problems.push(
                `Module "${name}" must have exactly one tier tag in its module.yaml tags (${MODULE_TIER_NAMES.map((tierName) => `${TIER_PREFIX}${tierName}`).join(' | ')}).`
            );
            continue;
        }
        manifest.tiers[name] = tier;
        const dependsOn = stringList(fields?.dependsOn);
        if (dependsOn.length > 0) manifest.edges[name] = dependsOn;
    }
    return manifest;
};

/** The manifest of this checkout's own `src/modules`. */
const real = loadModuleManifest(REAL_MODULES_ROOT);

/** Every FE module folder on disk. */
export const moduleFolderNames: readonly string[] = real.folders;

/** Every module's tier, by name. */
export const moduleTiers: Record<string, ModuleTier> = real.tiers;

/** Every module's `dependsOn`, by name. */
export const moduleDependsOn: Record<string, string[]> = real.edges;

/** What is wrong with this checkout's module.yaml files, one sentence each. */
export const moduleManifestProblems: readonly string[] = real.problems;

/**
 * Refuses a cycle anywhere in a `dependsOn` graph.
 *
 * `eslint.config.ts`'s per-module block only checks a module's OWN imports against its OWN
 * list, so `cart -> orders` beside `orders -> cart` would pass lint forever. A VALUE may name a
 * backend module with no FE folder. A key is a module folder by construction.
 *
 * @param edges - the graph to check: `moduleDependsOn` in production, a fixture in tests
 * @throws {Error} naming the cycle, on the first one found
 */
export const assertAcyclicModuleEdges = (edges: Record<string, string[]>): void => {
    /**
     * Standard DFS cycle check: `done` is a node whose whole subtree is known acyclic, `stack`
     * is the path from the sweep's root to the node being visited — a node reappearing on it IS
     * the cycle.
     */
    const done = new Set<string>();

    const visit = (node: string, stack: string[]): void => {
        if (done.has(node)) return;
        if (stack.includes(node))
            throw new Error(`dependsOn has a cycle: ${[...stack, node].join(' -> ')}.`);

        for (const next of edges[node] ?? []) visit(next, [...stack, node]);
        done.add(node);
    };

    for (const key of Object.keys(edges)) visit(key, []);
};
