// @vitest-environment node
/**
 * The unit setup file must load where there is no DOM: a spec under `@vitest-environment node`
 * would otherwise crash before it starts.
 */
import { describe, expect, it } from 'vitest';

describe('unit setup in the node environment', () => {
    it('loads without a DOM', () => {
        expect(typeof HTMLElement).toBe('undefined');
    });
});
