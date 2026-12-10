/**
 * The account's block in the development panel: its session line reads the public config, so it
 * says what the API answered and not a guess (`module.ts`, `devBlocks`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { loadConfig, resetConfig } from '@/infrastructure/config.ts';
import { server } from '../../../../tests/support/unit/msw-server';
import { configAnswer } from '../../../../tests/support/unit/config-answer';
import accountModule from '../module.ts';

/** The one line of the account's blocks that carries a live fact. */
const sessionLine = accountModule.devBlocks
    ?.flatMap(({ lines }) => lines)
    .find((line) => 'detail' in line);

afterEach(resetConfig);

describe('the session line of the development panel', () => {
    it('says the answer is unknown until the API has answered', () => {
        expect(sessionLine?.detail?.()).toBe('unknown: the API did not answer');
    });

    it('says the session mode the API reported', async () => {
        server.use(
            http.get('*/config', () =>
                HttpResponse.json(
                    configAnswer({
                        session: {
                            mode: 'cookie',
                            lifetimeSeconds: { short: 86_400, medium: 604_800, long: 2_592_000 }
                        }
                    })
                )
            )
        );
        await loadConfig();

        expect(sessionLine?.detail?.()).toBe('cookie');
    });
});
