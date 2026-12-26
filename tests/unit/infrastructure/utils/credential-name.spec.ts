/**
 * @module
 * `toKeyName`: a whole key or personal token, pasted or typed, is cut to its public name, so the
 * secret never reaches an address or a request; anything else is only trimmed.
 */
import { describe, expect, it } from 'vitest';
import { toKeyName } from '@/infrastructure/utils/credential-name.ts';

/** A secret part, long enough to be unmistakable in a failure message. */
const SECRET = 'x'.repeat(43);

describe('toKeyName', () => {
    it.each(['sk_a1b2c3d4', 'pat_a1b2c3d4'])('cuts a whole %s to its name', (name) => {
        expect(toKeyName(`${name}_${SECRET}`)).toBe(name);
    });

    it('cuts it with spaces and a newline around', () => {
        expect(toKeyName(`  pat_a1b2c3d4_${SECRET}\n`)).toBe('pat_a1b2c3d4');
    });

    it('cuts it after "Bearer "', () => {
        expect(toKeyName(`Bearer pat_a1b2c3d4_${SECRET}`)).toBe('pat_a1b2c3d4');
    });

    it('keeps a `_` that is one of the 8', () => {
        expect(toKeyName(`sk_ab_d1234_${SECRET}`)).toBe('sk_ab_d1234');
    });

    it.each(['_', 'x', '7', '-'])('cuts as soon as a ninth character follows: %j', (next) => {
        expect(toKeyName(`sk_a1b2c3d4${next}`)).toBe('sk_a1b2c3d4');
    });

    it.each(['pat_a1b2c3d4', 'sk_a1b2', 'carla', ''])('leaves %j as it is', (value) => {
        expect(toKeyName(value)).toBe(value);
    });

    it('answers undefined for no value', () => {
        expect(toKeyName()).toBeUndefined();
    });
});
