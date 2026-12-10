/**
 * The human-check block in the development panel: its provider line reads the public config, so it
 * says what the API answered and not a guess (`module.ts`, `devBlocks`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { loadConfig, resetConfig } from '@/infrastructure/config.ts';
import { server } from '../../../../tests/support/unit/msw-server';
import { configAnswer } from '../../../../tests/support/unit/config-answer';
import antibotModule from '../module.ts';

/** The one line of the block that carries a live fact. */
const providerLine = antibotModule.devBlocks
    ?.flatMap(({ lines }) => lines)
    .find((line) => 'detail' in line);

afterEach(resetConfig);

describe('the provider line of the development panel', () => {
    it('says the answer is unknown until the API has answered', () => {
        expect(providerLine?.detail?.()).toBe('unknown: the API did not answer');
    });

    it('says the provider and the email policy the API reported', async () => {
        server.use(http.get('*/config', () => HttpResponse.json(configAnswer())));
        await loadConfig();

        expect(providerLine?.detail?.()).toBe(
            'none; identity budgets always on; email policy: off'
        );
    });
});
