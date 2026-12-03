import { type ComponentType, lazy } from 'react';

import { type GameModule, type GameProps } from './types';

/**
 * Mỗi trò một chunk (nạp lười): vào bài mới tải code của trò cần chơi, giữ bundle đầu nhẹ cho máy yếu
 * và trình duyệt trong Zalo. Thêm trò: thêm một dòng ở đây VÀ thêm mã trò vào `QuestionCatalog::SUPPORTED_GAMES`
 * ở máy chủ (hai bên phải khớp, nếu không máy chủ từ chối kết quả).
 */
const loaders: Record<string, () => Promise<GameModule>> = {
    N1: () => import('./n1-listen-and-tap'),
    N2: () => import('./n2-flash-cards'),
    M1: () => import('./m1-match-pairs'),
    M6: () => import('./m6-true-or-false'),
    L1: () => import('./l1-word-quiz'),
};

/**
 * Trò tự có nút Tiếp/Xong (N2: nút `Thẻ tiếp` mờ khi chưa lật, bấm sớm thì Mimi nhắc lật trước). Khung không vẽ nút Tiếp
 * của nó cho các trò này; trò gọi `ctx.next()`.
 */
const SELF_ADVANCE = new Set(['N2']);

export function isSelfAdvancing(code: string): boolean {
    return SELF_ADVANCE.has(code);
}

const cache = new Map<string, ComponentType<GameProps>>();

export function hasGame(code: string): boolean {
    return code in loaders;
}

export function getGame(code: string): ComponentType<GameProps> | null {
    const loader = loaders[code];
    if (!loader) return null;
    if (!cache.has(code)) cache.set(code, lazy(loader));

    return cache.get(code) ?? null;
}

/** Nạp trước chunk của trò (vd. lúc bé còn ở màn F3) để vào câu đầu không bị chờ. */
export function prefetchGame(code: string): void {
    void loaders[code]?.();
}
