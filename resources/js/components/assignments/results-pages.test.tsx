import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { type ComponentProps, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    Link: ({ href, children, ...rest }: ComponentProps<'a'>) => (
        <a href={String(href)} {...rest}>
            {children}
        </a>
    ),
}));
vi.mock('@/layouts/app-layout', () => ({ default: ({ children }: { children: ReactNode }) => <div>{children}</div> }));

import AssignmentResults from '@/pages/assignments/results';
import AssignmentResultsStudent from '@/pages/assignments/results-student';

beforeEach(() => {
    // route('tên', [id, id, { attempt }]) -> /tên/id/id?attempt=..
    (globalThis as unknown as { route: (name: string, params?: unknown) => string }).route = (name, params) => {
        const list = Array.isArray(params) ? params : params === undefined ? [] : [params];
        const query = list.find((p) => typeof p === 'object') as Record<string, string> | undefined;
        const path = list.filter((p) => typeof p !== 'object').join('/');

        return `/${name}${path ? `/${path}` : ''}${query ? `?${new URLSearchParams(query).toString()}` : ''}`;
    };
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const assignment = { id: 7, title: 'Con vật quanh em', classroom: 'Lớp 5–7 tuổi A', due_at: '2026-12-20T16:59:59+00:00', status: 'open' as const };
const base = {
    assignment,
    stats: { attempts: 31, completed: 13, students: 18, avgScorePercent: 82, avgDurationSec: 250 },
    words: [
        { wordId: 1, headword: 'cat', percent: 95, answers: 20, low: false },
        { wordId: 2, headword: 'fish', percent: 52, answers: 20, low: true },
    ],
    students: [
        { id: 1, name: 'Bảo An', status: 'submitted' as const, score: 7, total: 8, durationSec: 220, attemptsCount: 1 },
        { id: 2, name: 'Minh Khoa', status: 'submitted' as const, score: 6, total: 8, durationSec: 250, attemptsCount: 3 },
        { id: 3, name: 'Hải Đăng', status: 'playing' as const, score: null, total: null, durationSec: null, attemptsCount: 0 },
        { id: 4, name: 'Tuệ Lâm', status: 'not_started' as const, score: null, total: null, durationSec: null, attemptsCount: 0 },
    ],
    zaloReminder: 'Chào các bố mẹ ạ. Các bé chưa làm: Hải Đăng, Tuệ Lâm. Link: https://mimi.test/play/abc',
};

describe('E4: kết quả cả lớp', () => {
    it('4 thẻ số, tỷ lệ đúng theo từ (từ sai nhiều có chữ báo, không chỉ màu đỏ) và bảng từng bé', () => {
        render(<AssignmentResults {...base} />);

        expect(screen.getByRole('heading', { level: 1, name: 'Kết quả: Con vật quanh em' })).toBeInTheDocument();
        expect(screen.getByText(/Lớp 5–7 tuổi A · hạn 2\d\/12\/2026/)).toBeInTheDocument();
        const stats = screen.getByLabelText('Số liệu của bài');
        expect(within(stats).getByText('Lượt làm').nextSibling).toHaveTextContent('31');
        expect(within(stats).getByText('Bé đã hoàn thành').nextSibling).toHaveTextContent('13/18');
        expect(within(stats).getByText('Điểm trung bình').nextSibling).toHaveTextContent('82%');
        expect(within(stats).getByText('Thời gian trung bình').nextSibling).toHaveTextContent('4 phút');

        expect(screen.getByRole('meter', { name: 'cat' })).toHaveAttribute('aria-valuetext', '95%');
        expect(screen.getByRole('meter', { name: 'fish' })).toHaveAttribute('aria-valuetext', '52%, nhiều bé làm sai');

        const table = screen.getByRole('table');
        const rows = within(table).getAllByRole('row');
        expect(within(rows[1]).getByRole('rowheader')).toHaveTextContent('Bảo An');
        expect(within(rows[1]).getByText('Đã nộp')).toBeInTheDocument();
        expect(rows[1]).toHaveTextContent('7/8');
        expect(rows[1]).toHaveTextContent('3:40');
        expect(rows[2]).toHaveTextContent('(3 lượt)');
        expect(within(rows[3]).getByText('Đang làm')).toBeInTheDocument();
        expect(within(rows[4]).getByText('Chưa chơi')).toBeInTheDocument();
    });

    it('`Chi tiết` chỉ có ở bé đã nộp và trỏ tới E5 bằng id bé (không có tên trong địa chỉ)', () => {
        render(<AssignmentResults {...base} />);

        // Bảng (máy tính) và thẻ (điện thoại) cùng có mặt trong DOM; CSS chọn cái hiện.
        const links = screen.getAllByRole('link', { name: /Chi tiết/ });
        expect(links).toHaveLength(4);
        expect(links[0]).toHaveAttribute('href', '/assignments.results.student/7/1');
        expect(links[0].getAttribute('href')).not.toContain('Bảo');
    });

    it('`Tải kết quả` là liên kết tải tệp CSV', () => {
        render(<AssignmentResults {...base} />);

        expect(screen.getByRole('link', { name: 'Tải kết quả' })).toHaveAttribute('href', '/assignments.results.export/7');
    });

    it('chưa ai nộp: thẻ số hiện dấu gạch, báo chưa có tỷ lệ đúng', () => {
        render(
            <AssignmentResults
                {...base}
                stats={{ attempts: 0, completed: 0, students: 4, avgScorePercent: null, avgDurationSec: null }}
                words={[]}
                students={base.students.map((s) => ({ ...s, status: 'not_started' as const }))}
            />,
        );

        expect(screen.getByText('Điểm trung bình').nextSibling).toHaveTextContent('–');
        expect(screen.getByText('Thời gian trung bình').nextSibling).toHaveTextContent('–');
        expect(screen.getByText('Chưa có bé nào nộp bài nên chưa có tỷ lệ đúng.')).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: /Chi tiết/ })).not.toBeInTheDocument();
    });

    it('thời gian trung bình dưới 1 phút ghi bằng giây', () => {
        render(<AssignmentResults {...base} stats={{ ...base.stats, avgDurationSec: 45 }} />);

        expect(screen.getByText('Thời gian trung bình').nextSibling).toHaveTextContent('45 giây');
    });

    it('`Nhắc nhóm Zalo` mở tin nhắc và sao chép được; trình duyệt chặn thì báo cô bấm giữ', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal('navigator', { clipboard: { writeText } });
        render(<AssignmentResults {...base} />);

        fireEvent.click(screen.getByRole('button', { name: 'Nhắc nhóm Zalo' }));
        const dialog = await screen.findByRole('dialog');
        expect(within(dialog).getByLabelText('Tin nhắc cho nhóm Zalo')).toHaveTextContent('Các bé chưa làm: Hải Đăng, Tuệ Lâm');

        fireEvent.click(within(dialog).getByRole('button', { name: 'Sao chép tin nhắn' }));
        await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Đã sao chép tin nhắn' })).toBeInTheDocument());
        expect(writeText).toHaveBeenCalledWith(base.zaloReminder);
    });

    it('không có ai cần nhắc, hoặc link đã đóng: nút khóa kèm lý do bằng chữ', () => {
        const { rerender } = render(<AssignmentResults {...base} zaloReminder={null} />);
        expect(screen.getByRole('button', { name: 'Nhắc nhóm Zalo' })).toBeDisabled();
        expect(screen.getByText('Mọi bé đã chơi, không cần nhắc.')).toBeInTheDocument();

        rerender(<AssignmentResults {...base} assignment={{ ...assignment, status: 'revoked' }} zaloReminder={null} />);
        expect(screen.getByText(/Link đã hết hạn hoặc đã thu hồi/)).toBeInTheDocument();
    });
});

const review = {
    assignment: { id: 7, title: 'Con vật quanh em', classroom: 'Lớp 5–7 tuổi A' },
    student: { id: 1, name: 'Bảo An' },
    attempts: [{ id: 11, number: 1, score: 7, total: 8, finishedAt: '2026-12-05T01:00:00+00:00' }],
    current: {
        id: 11,
        number: 1,
        score: 7,
        total: 8,
        durationSec: 220,
        playMode: 'parent_link' as const,
        answers: [
            { key: 'N1:1', wordId: 1, headword: 'cat', imageUrl: null, game: 'N1', chosen: 'cat', correct: true, correctAnswer: 'cat' },
            {
                key: 'N1:3',
                wordId: 3,
                headword: 'fish',
                imageUrl: '/img/fish.webp',
                game: 'N1',
                chosen: 'bird',
                correct: false,
                correctAnswer: 'fish',
            },
        ],
    },
};

describe('E5: kết quả từng bé', () => {
    it('tiêu đề, điểm, thời gian, chơi bằng, từng câu (Đúng / Sai, đáp án là …) và ghi chú đáp án chỉ cô thấy', () => {
        render(<AssignmentResultsStudent {...review} />);

        expect(screen.getByRole('heading', { level: 1, name: 'Bảo An · lượt làm 1' })).toBeInTheDocument();
        expect(screen.getByText('Lớp 5–7 tuổi A · Con vật quanh em')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: '← Về kết quả' })).toHaveAttribute('href', '/assignments.results/7');
        expect(screen.getByText('Điểm').nextSibling).toHaveTextContent('7/8');
        expect(screen.getByText('Thời gian').nextSibling).toHaveTextContent('3:40');
        expect(screen.getByText('Link phụ huynh')).toBeInTheDocument();

        const items = within(screen.getByRole('list', { name: 'Từng câu của bé' })).getAllByRole('listitem');
        expect(items[0]).toHaveTextContent('cat');
        expect(items[0]).toHaveTextContent('Nghe và chạm · Bé chọn: cat');
        expect(items[0]).toHaveTextContent('Đúng');
        expect(items[1]).toHaveTextContent('Bé chọn: bird');
        expect(items[1]).toHaveTextContent('Sai, đáp án là fish');
        expect(screen.getByText(/Đáp án đúng chỉ hiển thị cho cô/)).toBeInTheDocument();
    });

    it('bé chỉ chơi một lượt thì không có thanh chọn lượt', () => {
        render(<AssignmentResultsStudent {...review} />);

        expect(screen.queryByRole('navigation', { name: 'Chọn lượt làm' })).not.toBeInTheDocument();
    });

    it('bé chơi lại: có thanh chọn lượt, lượt đang xem đánh dấu, đổi lượt bằng ?attempt=', () => {
        render(
            <AssignmentResultsStudent
                {...review}
                attempts={[
                    { id: 11, number: 1, score: 5, total: 8, finishedAt: null },
                    { id: 12, number: 2, score: 7, total: 8, finishedAt: null },
                ]}
                current={{ ...review.current, id: 12, number: 2 }}
            />,
        );

        const nav = screen.getByRole('navigation', { name: 'Chọn lượt làm' });
        const first = within(nav).getByRole('link', { name: 'Lượt làm 1 · 5/8' });
        const second = within(nav).getByRole('link', { name: 'Lượt làm 2 · 7/8' });
        expect(second).toHaveAttribute('aria-current', 'page');
        expect(first).not.toHaveAttribute('aria-current');
        expect(first).toHaveAttribute('href', '/assignments.results.student/7/1?attempt=11');
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('lượt làm 2');
    });

    it('từ chưa có hình hiện ô chữ cái đầu, có hình thì dùng ảnh trang trí (alt rỗng)', () => {
        const { container } = render(<AssignmentResultsStudent {...review} />);

        expect(container.querySelectorAll('img')).toHaveLength(1);
        expect(container.querySelector('img')).toHaveAttribute('alt', '');
    });
});
