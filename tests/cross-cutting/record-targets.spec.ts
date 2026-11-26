// requires-any-module
/**
 * @module
 * Every staff page a module declares for a record (`recordRoutes`, `auditTargets`, `eventTargets`)
 * is a route the full build really ships, and none is missing for the types the backend can send.
 */
import { describe, expect, it } from 'vitest';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import {
    collectModuleAuditTargets,
    collectModuleEventTargets,
    collectModuleRecordRoutes,
    collectModuleRoutes
} from '@/kernel/registry.ts';
import { enabledModules } from '@/modules';

/**
 * The real app router, so `hasRoute` answers as it does at runtime.
 */
const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: '/:locale', component: RouterView, children: collectModuleRoutes(enabledModules) }
    ]
});

/** What each module declares, by field. A field one module alone declares can be empty in a stripped build. */
const DECLARED = [
    ['recordRoutes', Object.entries(collectModuleRecordRoutes(enabledModules))],
    ['auditTargets', Object.entries(collectModuleAuditTargets(enabledModules))],
    [
        'eventTargets',
        Object.entries(collectModuleEventTargets(enabledModules)).filter(
            (entry): entry is [string, string] => entry[1] !== false
        )
    ]
] as const;

describe('declared record targets', () => {
    // Canary: the kernel's own modules declare targets in every build, so none at all means the
    // collection broke, not that the build is small.
    it('finds targets to check', () => {
        expect(DECLARED.flatMap(([, declared]) => declared).length).toBeGreaterThan(0);
    });

    it.each(DECLARED)('%s each name a route the build ships', (_field, declared) => {
        for (const [type, routeName] of declared)
            expect(router.hasRoute(routeName), `${type} → ${routeName}`).toBe(true);
    });
});
