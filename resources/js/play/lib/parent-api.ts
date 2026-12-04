import { type ParentResults, type PlayStyleInfo, type Roster, type RosterStudent } from '../types';

/**
 * Gọi máy chủ cho các màn của phụ huynh (P1.12): danh sách bé (F1), báo bé đã chọn, kết quả (F9).
 * Không có tên bé trong URL: chỉ id nội bộ, và khóa lượt chơi ngẫu nhiên. Lỗi mạng trả `null` thay vì ném, để màn tự báo nhẹ.
 */
type Send = typeof fetch;

const JSON_HEADERS = { Accept: 'application/json' };

export async function fetchRoster(endpoint: string, send: Send = fetch): Promise<Roster | null> {
    try {
        const response = await send(endpoint, { headers: JSON_HEADERS, credentials: 'same-origin', referrerPolicy: 'no-referrer' });
        if (!response.ok) return null;
        const data = (await response.json()) as Roster;

        return Array.isArray(data.students) ? data : null;
    } catch {
        return null;
    }
}

/** Báo máy chủ phụ huynh chọn bé này; nhận lại style bé đã nhớ. Hỏng thì thôi, vẫn chơi được (style mặc định). */
export async function chooseStudent(
    endpoint: string,
    studentId: number,
    send: Send = fetch,
): Promise<{ student: RosterStudent; style: PlayStyleInfo } | null> {
    try {
        const response = await send(endpoint, {
            method: 'POST',
            headers: { ...JSON_HEADERS, 'Content-Type': 'application/json' },
            body: JSON.stringify({ student_id: studentId }),
            credentials: 'same-origin',
            referrerPolicy: 'no-referrer',
        });
        if (!response.ok) return null;

        return (await response.json()) as { student: RosterStudent; style: PlayStyleInfo };
    } catch {
        return null;
    }
}

export type ResultsOutcome = { status: 'ok'; results: ParentResults } | { status: 'pending' } | { status: 'failed' };

/** Lấy kết quả của lượt chơi `key`. 202 = máy bé còn đang gửi: `pending`. */
export async function fetchResults(endpointTemplate: string, key: string, send: Send = fetch): Promise<ResultsOutcome> {
    try {
        const response = await send(endpointTemplate.replace('__KEY__', encodeURIComponent(key)), {
            headers: JSON_HEADERS,
            credentials: 'same-origin',
            referrerPolicy: 'no-referrer',
            cache: 'no-store',
        });
        if (response.status === 202) return { status: 'pending' };
        if (!response.ok) return { status: 'failed' };

        return { status: 'ok', results: (await response.json()) as ParentResults };
    } catch {
        return { status: 'failed' };
    }
}
