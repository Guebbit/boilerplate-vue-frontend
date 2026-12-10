/**
 * `formatContractIssues` — the one line format of every `[contract]` diagnostic (the response,
 * request and SSE-frame checks): grep-able, and the same wherever a payload drifts.
 */
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { formatContractIssues } from '@/infrastructure/http/validate.ts';

describe('formatContractIssues', () => {
    it('lists every issue on its own line, by dotted path', () => {
        const result = z.object({ id: z.string(), user: z.object({ age: z.number() }) }).safeParse({
            id: 1,
            user: { age: 'x' }
        });

        expect(result.success).toBe(false);
        expect(formatContractIssues(result.error?.issues ?? [])).toBe(
            [
                '  - id: Invalid input: expected string, received number',
                '  - user.age: Invalid input: expected number, received string'
            ].join('\n')
        );
    });

    it('names an issue on the value itself `(root)`', () => {
        const result = z.string().safeParse(1);

        expect(formatContractIssues(result.error?.issues ?? [])).toBe(
            '  - (root): Invalid input: expected string, received number'
        );
    });
});
