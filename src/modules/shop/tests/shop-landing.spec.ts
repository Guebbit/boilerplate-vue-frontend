/**
 * @module
 * `ShopLanding.vue`, the storefront landing the shop puts in the Home page's `home` slot: the
 * products button appears only when the build routes `ProductsList`.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import ShopLanding from '../components/ShopLanding.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

wireModulesIntoCore();

/**
 * A router with, or without, the `ProductsList` route.
 *
 * @param withProducts - Whether the build ships the products module.
 */
const routerWith = (withProducts: boolean) =>
    createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/:locale', name: 'Home', component: { render: () => null } },
            ...(withProducts
                ? [
                      {
                          path: '/:locale/products',
                          name: 'ProductsList',
                          component: { render: () => null }
                      }
                  ]
                : [])
        ]
    });

/**
 * Mounts the landing on the given router, at an English address.
 *
 * @param router - The router the page runs under.
 */
const mountLanding = (router: ReturnType<typeof routerWith>) =>
    router
        .push('/en')
        .then(() => router.isReady())
        .then(() => mount(ShopLanding, { global: { plugins: [vuetify, i18n, router] } }));

beforeEach(() => loadLocale('en'));

describe('ShopLanding', () => {
    it('renders the hero and the featured cards from its own dictionary', () =>
        mountLanding(routerWith(true)).then((wrapper) => {
            expect(wrapper.get('h2').text()).toBe('Welcome to your Vue boilerplate');
            expect(wrapper.text()).toContain('Starter UI Kit');
        }));

    it('offers the products button when ProductsList is routed', () =>
        mountLanding(routerWith(true)).then((wrapper) => {
            expect(wrapper.text()).toContain('Browse products');
        }));

    it('offers no products button on a build without ProductsList', () =>
        mountLanding(routerWith(false)).then((wrapper) => {
            expect(wrapper.text()).not.toContain('Browse products');
        }));
});
