/**
 * Xem trước danh sách bé ở B4 (gõ tới đâu thấy tới đó).
 * Phản chiếu quy tắc của server (app/Actions/Classrooms/StudentName.php, AddStudents.php).
 * Server luôn là nơi quyết định; bản này chỉ để cô thấy trước và không bị bất ngờ khi bấm lưu.
 */

export const MAX_NAME_LENGTH = 30;
export const MAX_STUDENTS_PER_CLASS = 60;

/** Từ 7 chữ số trở lên trong một tên là số điện thoại hoặc ngày sinh viết liền. */
const MAX_DIGITS = 6;

/** 5/3/2019, 05-03-19, 2019-03-05, 5.3.2019. Không dùng lookbehind để chạy được trên trình duyệt cũ. */
const DATE_PATTERN = /(^|\D)(\d{1,2}\s*[/.-]\s*\d{1,2}\s*[/.-]\s*\d{2,4}|\d{4}\s*[/.-]\s*\d{1,2}\s*[/.-]\s*\d{1,2})(?!\d)/u;

export type RosterProblem = 'too_long' | 'phone' | 'birthday';

export type RosterRow = {
    /** Số dòng gốc, tính từ 1 (kể cả dòng trống), khớp thông báo của server. */
    line: number;
    name: string;
    /** Chỉ có khi dòng hợp lệ. */
    code: string | null;
    /** Tên sẽ lưu: trùng tên thì thêm mã "Bin (A03)". */
    display: string;
    duplicate: boolean;
    problem: RosterProblem | null;
};

export type Roster = {
    rows: RosterRow[];
    valid: RosterRow[];
    problems: RosterRow[];
    /** Số bé tối đa còn thêm được; âm nghĩa là vượt. */
    remaining: number;
};

export function cleanName(name: string): string {
    return name.replace(/\s+/gu, ' ').trim();
}

export function nameProblem(name: string): RosterProblem | null {
    if (DATE_PATTERN.test(name)) return 'birthday';
    if ((name.match(/\d/gu) ?? []).length > MAX_DIGITS) return 'phone';
    if ([...name].length > MAX_NAME_LENGTH) return 'too_long';
    return null;
}

export function formatCode(number: number): string {
    return `A${String(number).padStart(2, '0')}`;
}

/** Số lớn nhất trong các mã A01, A02… đã có, để mã mới nối tiếp. */
export function nextCodeNumber(codes: (string | null)[]): number {
    let max = 0;
    for (const code of codes) {
        const match = code?.match(/^A(\d+)$/u);
        if (match) max = Math.max(max, Number(match[1]));
    }
    return max + 1;
}

const key = (name: string) => cleanName(name).toLowerCase();

export function parseRoster(text: string, existing: { names?: string[]; codes?: (string | null)[] } = {}): Roster {
    const taken = new Set((existing.names ?? []).map(key));
    let next = nextCodeNumber(existing.codes ?? []);

    const rows: RosterRow[] = [];

    text.split(/\r\n|\r|\n/u).forEach((raw, index) => {
        const name = cleanName(raw);
        if (name === '') return;

        const problem = nameProblem(name);
        if (problem) {
            rows.push({ line: index + 1, name, code: null, display: name, duplicate: false, problem });
            return;
        }

        const code = formatCode(next++);
        const duplicate = taken.has(key(name));
        const display = duplicate ? `${name} (${code})` : name;
        taken.add(key(display));
        rows.push({ line: index + 1, name, code, display, duplicate, problem: null });
    });

    const valid = rows.filter((row) => row.problem === null);

    return {
        rows,
        valid,
        problems: rows.filter((row) => row.problem !== null),
        remaining: MAX_STUDENTS_PER_CLASS - (existing.names?.length ?? 0) - valid.length,
    };
}
