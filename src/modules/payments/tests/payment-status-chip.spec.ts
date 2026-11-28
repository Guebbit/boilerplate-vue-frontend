/**
 * `PaymentStatusChip` names every status the contract lists, and one a newer backend sends before
 * this build knows it: the wire value, never a raw translation key (`CLAUDE.md`, backward
 * compatibility: tolerate an unknown enum value).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import PaymentStatusChip from '../components/PaymentStatusChip.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { PaymentDisplayStatus } from '@types';

wireModulesIntoCore();

beforeAll(() => loadLocale('en'));

/** The chip's text for one status. */
const chipText = (status: PaymentDisplayStatus): string =>
    mount(PaymentStatusChip, { props: { status }, global: { plugins: [vuetify, i18n] } })
        .get('[data-test="payment-status"]')
        .text();

describe('PaymentStatusChip', () => {
    it('names a status the contract lists', () => {
        expect(chipText('refund_pending')).toBe('Refund pending');
    });

    it('shows a status this build has no wording for as its wire value', () => {
        // @ts-expect-error -- a status the contract does not list, as a newer backend sends it, is the case under test
        expect(chipText('chargeback_lost')).toBe('chargeback_lost');
    });
});
