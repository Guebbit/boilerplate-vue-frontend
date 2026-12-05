/**
 * @module
 * Shared list of the site's prose pages (terms/privacy/legal) and the one formula that
 * turns a page name into its route name. The router, the footer and every page that cross-links
 * its siblings all read from here, so the mapping lives in exactly one place.
 */
import { STATIC_PAGE_NAMES } from './static-pages.generated';

/**
 * The site's prose pages, in the order they are linked everywhere (footer, cross-links).
 */
export const STATIC_PAGES = STATIC_PAGE_NAMES;

/**
 * One of the site's prose pages.
 */
export type StaticPageName = (typeof STATIC_PAGES)[number];

/**
 * The router name for a static page — `terms` becomes `StaticTerms`, etc.
 *
 * @param page - Which static page.
 * @returns The route name declared in the router.
 */
export const staticPageRouteName = (page: StaticPageName): string =>
    'Static' + page[0].toUpperCase() + page.slice(1);
