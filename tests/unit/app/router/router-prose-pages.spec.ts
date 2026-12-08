/**
 * @module
 * The prose pages' route names, split from `router-core.spec.ts`: the routes belong to the modules
 * that ship the pages and this tier ships none, so what is pinned here is the formula every link
 * to them is built with, which the footer and the cross-links use whether or not a route exists.
 */
import { describe, expect, it } from 'vitest';
import { STATIC_PAGES, staticPageRouteName } from '@/infrastructure/static-pages.ts';

/**
 * The prose pages — one naming formula.
 *
 * Worth pinning because the NAME is computed (`'Static' + page[0].toUpperCase() + page.slice(1)`)
 * and every navigation to these pages is by name. An off-by-one in that expression produces
 * `StaticLegal` → `Staticlegal`, which TypeScript cannot see and which fails only as a dead link.
 */
describe('static prose pages', () => {
    it.each([
        ['terms', 'StaticTerms'],
        ['privacy', 'StaticPrivacy'],
        ['legal', 'StaticLegal']
    ] as const)('names the route of /%s %s', (page, name) => {
        expect(STATIC_PAGES).toContain(page);
        expect(staticPageRouteName(page)).toBe(name);
    });
});
