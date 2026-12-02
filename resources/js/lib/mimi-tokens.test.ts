import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { mimiColorGroups } from './mimi-tokens';

const css = readFileSync(resolve(process.cwd(), 'resources/css/mimi.css'), 'utf8');

describe('token màu', () => {
    it('mimi-tokens.ts khớp từng màu trong resources/css/mimi.css (nguồn chính)', () => {
        for (const group of mimiColorGroups) {
            for (const token of group.tokens) {
                const match = css.match(new RegExp(`--color-${token.name}:\\s*(#[0-9a-fA-F]{6})`));
                expect(match, `thiếu --color-${token.name} trong mimi.css`).not.toBeNull();
                expect(match![1].toLowerCase(), token.name).toBe(token.hex.toLowerCase());
            }
        }
    });

    it('ba token thương hiệu đúng giá trị đã chốt', () => {
        expect(css).toMatch(/--color-mimi-pink:\s*#dc71a5/i);
        expect(css).toMatch(/--color-mimi-teal:\s*#64bbb8/i);
        expect(css).toMatch(/--color-mimi-ink:\s*#3d0f26/i);
    });
});
