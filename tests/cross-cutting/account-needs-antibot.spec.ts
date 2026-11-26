/**
 * `account` hosts forms that send an antibot token (signup, login, password reset), and the
 * widget reaches them only through the `human-check` slot that `antibot` fills. Without
 * `antibot` the slot goes quiet, and a backend with `NODE_ANTIBOT_PROVIDER` set refuses signup
 * and reset with no widget to solve.
 */

import { describe, expect, it } from 'vitest';
import { enabledModules } from '@/modules';

describe('account needs antibot', () => {
    it('enables antibot whenever it enables account', () => {
        const names = new Set(enabledModules.map(({ name }) => name));

        expect(names.has('account') && !names.has('antibot')).toBe(false);
    });
});
