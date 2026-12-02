import { useSyncExternalStore } from 'react';

import { type AnswerSync, type SyncStatus } from '../lib/answer-sync';

const subscribeNone = () => () => undefined;
const idle = (): SyncStatus => 'idle';

/** Trạng thái gửi kết quả (đang gửi, chờ mạng, bị từ chối). Không có hàng đợi (xem thử) thì luôn `idle`. */
export function useSyncStatus(sync: AnswerSync | null): SyncStatus {
    return useSyncExternalStore(sync?.subscribe ?? subscribeNone, sync?.getStatus ?? idle, idle);
}
