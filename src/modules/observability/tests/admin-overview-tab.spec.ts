/**
 * @module
 * `AdminOverviewTab.vue` — scoped to two things: the `queues` parked-jobs card, and the error-rate
 * KPI, which is written in the reader's locale (`2,5%` in Italian). Every other KPI/section on
 * this tab is a pure function of props this suite does not otherwise exercise.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import AdminOverviewTab from '../components/AdminOverviewTab.vue';
import { i18n, loadLocale } from '@/i18n';
import vuetify from '@/ui/vuetify';
import { wireModulesIntoCore } from '../../../../tests/support/unit/wire-modules.ts';
import type { ObservabilityHealth, ObservabilityMetricsSummary } from '@types';

wireModulesIntoCore();

/** A minimal health payload, everything but `queues` fixed. */
const aHealth = (queues: ObservabilityHealth['queues']): ObservabilityHealth => ({
    status: 'ok',
    environment: 'test',
    service: 'api',
    runtimeVersion: 'v24',
    uptimeSeconds: 10,
    dependencies: {
        database: { status: 'ready' },
        cache: { status: 'disabled' },
        queue: { status: 'disabled' }
    },
    jobs: [],
    queues,
    timestamp: '2026-09-19T00:00:00.000Z'
});

/** Mounts the overview tab with the given health snapshot. */
const mountTab = (health?: ObservabilityHealth) =>
    mount(AdminOverviewTab, {
        props: { health, loading: false },
        global: { plugins: [vuetify, i18n] }
    });

beforeEach(() => loadLocale('en'));

describe('AdminOverviewTab — parked jobs', () => {
    it('shows no section at all when queues is empty', () => {
        const wrapper = mountTab(aHealth([]));
        expect(wrapper.findAll('[data-test=parked-queue-row]')).toHaveLength(0);
    });

    it('shows no section at all when queues is absent (no health yet)', () => {
        const wrapper = mountTab(undefined);
        expect(wrapper.findAll('[data-test=parked-queue-row]')).toHaveLength(0);
    });

    it('names every queue ObservabilityHealthQueue lists, with its own parked count', () => {
        const wrapper = mountTab(
            aHealth([
                { name: 'worker.email.send', parked: 0 },
                { name: 'worker.image.digest', parked: 3 }
            ])
        );

        const rows = wrapper.findAll('[data-test=parked-queue-row]');
        expect(rows).toHaveLength(2);
        expect(rows[0]?.text()).toContain('worker.email.send');
        expect(rows[0]?.text()).toContain('0');
        expect(rows[1]?.text()).toContain('worker.image.digest');
        expect(rows[1]?.text()).toContain('3');
    });
});

/** Metrics whose only interesting figure is a 2.5 % error rate. */
const aMetrics = (): ObservabilityMetricsSummary => ({
    http: {
        totalRequests: 200,
        totalErrors: 5,
        errorRate: 0.025,
        inFlight: 0,
        latencyMs: { p50: 5, p95: 20 }
    },
    auth: {},
    business: {},
    database: {},
    process: {},
    timestamp: '2026-01-01T00:00:00.000Z'
});

describe('AdminOverviewTab — error rate', () => {
    it.each([
        ['en', '2.5%'],
        ['it', '2,5%']
    ])('writes the rate the way %s readers do', (locale, expected) => {
        return loadLocale(locale).then(() => {
            const wrapper = mount(AdminOverviewTab, {
                props: { metrics: aMetrics(), loading: false },
                global: { plugins: [vuetify, i18n] }
            });

            expect(wrapper.text()).toContain(expected);
        });
    });
});
