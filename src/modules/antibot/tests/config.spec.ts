/**
 * @module
 * `fetchAntibotConfig`, which `human-check.spec.ts` mocks away to test `HumanCheck.vue`'s own
 * branching, so this file is the only place proving it reads the public config.
 */
import { describe, expect, it, vi } from 'vitest';
import { fetchAntibotConfig } from '../config.ts';
import { loadConfig } from '@/infrastructure/config.ts';
import { asStub } from '../../../../tests/support/stub.ts';

vi.mock('@/infrastructure/config.ts', () => ({ loadConfig: vi.fn() }));

describe('fetchAntibotConfig', () => {
    it('answers the antibot member of the public config', () => {
        vi.mocked(loadConfig).mockResolvedValue(asStub<never>({ antibot: 'antibot-config' }));
        return expect(fetchAntibotConfig()).resolves.toBe('antibot-config');
    });

    it('rejects when the public config could not be read', () => {
        vi.mocked(loadConfig).mockResolvedValue(undefined);
        return expect(fetchAntibotConfig()).rejects.toThrow('public config');
    });
});
