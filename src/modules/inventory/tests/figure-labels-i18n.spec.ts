/**
 * @module
 * Each total `inventory` adds to the admin overview must have a `figure.inventory.*` label in both
 * locales: `AdminOverviewTab.vue` falls back to the raw key for a total nobody labelled, which is
 * exactly the symptom this guards against. The keys are the backend's `inventory.lowStock` and
 * `inventory.unitsReserved`.
 *
 * Against the real i18n instance, asking each locale for the key by name: the fallback locale `en`
 * answers for a key `it` lacks, so a plain translation would pass on a missing Italian label.
 */
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { nextTick } from 'vue';
import { loadLocale, i18n } from '@/i18n';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';

/**
 * Switches the active i18n locale and waits for the DOM-facing reactivity to settle.
 *
 * @param locale - Locale code to switch to.
 * @returns A promise resolving once the locale is active.
 */
const setLocale = (locale: string) => loadLocale(locale).then(() => nextTick());

describe('inventory overview figure labels', () => {
    beforeAll(() => {
        wireModulesIntoCore();
        return setLocale('en');
    });
    afterEach(() => setLocale('en'));

    it.each(['en', 'it'])('has a label for each total in %s', (locale) =>
        setLocale(locale).then(() => {
            for (const name of ['lowStock', 'unitsReserved'])
                expect(i18n.global.te(`figure.inventory.${name}`, locale)).toBe(true);
        })
    );
});
