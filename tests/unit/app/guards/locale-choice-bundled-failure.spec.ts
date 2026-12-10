/**
 * A language this build BUNDLES whose file fails to load is a fault, unlike one it ships no file
 * for. `fetchLanguageApi` still resolves (callers have no `.catch`), and says so through the logger.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '@/infrastructure/utils/logger.ts';

vi.mock('@/infrastructure/locale-overrides.ts', () => ({
    withLocaleOverrides: (_locale: string, own: Record<string, unknown>) => Promise.resolve(own)
}));

/** `it.json` throws on import, as a corrupt or missing chunk would. */
vi.mock('@/locales/it.json', () => {
    throw new Error('chunk failed');
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('fetchLanguageApi with a bundled file that fails', () => {
    it('warns, and resolves with an empty base', () => {
        const warned = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);

        return import('@/app/guards/locale-choice.ts')
            .then(({ fetchLanguageApi }) => fetchLanguageApi('it'))
            .then((result) => {
                expect(result).toEqual(['it', {}]);
                expect(warned).toHaveBeenCalledWith(
                    expect.stringContaining('it'),
                    expect.any(Error)
                );
            });
    });
});
