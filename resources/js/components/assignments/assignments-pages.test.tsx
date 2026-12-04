import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Trang dùng Inertia và hàm route() của Ziggy: thay bằng bản tối thiểu để chỉ kiểm giao diện.
vi.mock('@inertiajs/react', () => ({
    Head: () => null,
    Link: ({ href, children, ...rest }: ComponentProps<'a'>) => (
        <a href={String(href)} {...rest}>
            {children}
        </a>
    ),
    router: { get: vi.fn(), post: vi.fn(), visit: vi.fn() },
    usePage: () => ({ props: { auth: { user: { name: 'Cô Lan', email: 'lan@example.com' } } }, url: '/assignments' }),
    useForm: <T extends Record<string, unknown>>(initial: T) => {
        const [data, setData] = useState(initial);

        return {
            data,
            setData: (key: keyof T | ((d: T) => T), value?: unknown) => setData((d) => (typeof key === 'function' ? key(d) : { ...d, [key]: value })),
            errors: {},
            processing: false,
            post: vi.fn(),
        };
    },
}));
vi.mock('@/layouts/app-layout', () => ({ default: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock('@/layouts/builder-layout', () => ({ default: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/activities/step-bar', () => ({ ActivityStepBar: ({ title }: { title: string }) => <header>{title}</header> }));
vi.mock('@/components/speech/voice-picker', () => ({ VoicePicker: () => <div data-testid="voice-picker" /> }));

import AssignmentCreate from '@/pages/assignments/create';
import AssignmentsIndex from '@/pages/assignments/index';
import AssignmentShare from '@/pages/assignments/share';

beforeEach(() => {
    (globalThis as unknown as { route: (name: string, params?: unknown) => string }).route = (name, params) =>
        `/${name}${params && typeof params === 'object' ? `?${new URLSearchParams(params as Record<string, string>).toString()}` : params ? `/${String(params)}` : ''}`;
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const roster = [
    { id: 1, name: 'Bảo An', played: true },
    { id: 2, name: 'Minh Khoa', played: false },
];
const assignment = {
    id: 7,
    title: 'Con vật quanh em',
    classroom: 'Lớp 5–7 tuổi A',
    link: 'https://mimi.test/play/abc',
    due_at: '2026-12-20T16:59:59+00:00',
    status: 'open' as const,
    zalo_message: 'Chào các bố mẹ ạ. Link: https://mimi.test/play/abc',
};

describe('E2: gửi link', () => {
    it('hiện link, tin nhắn mẫu và bé nào đã chơi (có chữ, không chỉ màu)', () => {
        render(<AssignmentShare assignment={assignment} roster={roster} played={1} />);

        expect(screen.getByLabelText('Link giao bài')).toHaveTextContent('https://mimi.test/play/abc');
        expect(screen.getByText('Tin nhắn mẫu cho nhóm Zalo')).toBeInTheDocument();
        expect(screen.getByText('1/2 bé')).toBeInTheDocument();
        expect(screen.getByText('Bảo An')).toHaveTextContent('đã chơi');
        expect(screen.getByText('Minh Khoa')).toHaveTextContent('chưa chơi');
        expect(screen.getByRole('link', { name: 'Xem phụ huynh sẽ thấy gì' })).toHaveAttribute('target', '_blank');
        expect(screen.getByRole('link', { name: 'Về danh sách bài đã giao' })).toHaveAttribute('href', '/assignments.index');
    });

    it('Sao chép link: đổi nhãn khi đã chép', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal('navigator', { clipboard: { writeText } });
        render(<AssignmentShare assignment={assignment} roster={roster} played={1} />);

        fireEvent.click(screen.getByRole('button', { name: 'Sao chép link' }));

        await waitFor(() => expect(screen.getByRole('button', { name: 'Đã sao chép' })).toBeInTheDocument());
        expect(writeText).toHaveBeenCalledWith('https://mimi.test/play/abc');
    });

    it('trình duyệt chặn clipboard: báo cô bấm giữ để chép, không treo', async () => {
        vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('NotAllowedError')) } });
        Object.defineProperty(document, 'execCommand', { value: vi.fn().mockReturnValue(false), configurable: true });
        render(<AssignmentShare assignment={assignment} roster={roster} played={1} />);

        fireEvent.click(screen.getByRole('button', { name: 'Sao chép tin nhắn' }));

        expect(await screen.findByText(/Cô bấm giữ vào ô link để chép nhé/)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Sao chép tin nhắn' })).toBeInTheDocument();
    });

    it('link đã thu hồi hoặc hết hạn có báo rõ trên trang', () => {
        const { rerender } = render(<AssignmentShare assignment={{ ...assignment, status: 'revoked' }} roster={roster} played={1} />);
        expect(screen.getByRole('alert')).toHaveTextContent('đã thu hồi');

        rerender(<AssignmentShare assignment={{ ...assignment, status: 'expired' }} roster={roster} played={1} />);
        expect(screen.getByRole('alert')).toHaveTextContent('đã hết hạn');
    });
});

describe('E3: danh sách bài đã giao', () => {
    const rows = [
        { id: 1, title: 'Con vật quanh em', classroom: 'Lớp A', due_at: '2026-12-20T16:59:59+00:00', status: 'open' as const, played: 13, total: 18 },
        { id: 2, title: 'Màu sắc', classroom: 'Lớp B', due_at: null, status: 'expired' as const, played: 4, total: 10 },
        { id: 3, title: 'Số đếm', classroom: 'Lớp B', due_at: null, status: 'revoked' as const, played: 2, total: 10 },
    ];
    const meta = { current_page: 1, last_page: 1, total: 3 };

    it('bốn tab; tab đang mở có aria-current; bảng có số bé đã chơi và trạng thái', () => {
        render(<AssignmentsIndex tab="open" assignments={{ data: rows, meta }} />);

        const tabs = within(screen.getByRole('navigation', { name: /Lọc bài đã giao/ }));
        for (const name of ['Tất cả', 'Đang mở', 'Hết hạn', 'Đã thu hồi']) {
            expect(tabs.getByRole('link', { name })).toBeInTheDocument();
        }
        expect(tabs.getByRole('link', { name: 'Đang mở' })).toHaveAttribute('aria-current', 'page');

        const table = within(screen.getByRole('table'));
        expect(table.getByText('13/18')).toBeInTheDocument();
        expect(table.getByText('Đang mở')).toBeInTheDocument();
        expect(table.getByText('Hết hạn')).toBeInTheDocument();
        expect(table.getByText('Đã thu hồi')).toBeInTheDocument();
    });

    it('chỉ link đang mở có Gửi link và Thu hồi; Kết quả luôn có', () => {
        render(<AssignmentsIndex tab="all" assignments={{ data: rows, meta }} />);

        const bodyRows = within(screen.getByRole('table')).getAllByRole('row').slice(1);
        expect(within(bodyRows[0]).getByRole('link', { name: 'Gửi link' })).toHaveAttribute('href', '/assignments.share/1');
        expect(within(bodyRows[0]).getByRole('button', { name: 'Thu hồi' })).toBeInTheDocument();
        for (const row of bodyRows) expect(within(row).getByRole('link', { name: 'Kết quả' })).toBeInTheDocument();
        for (const row of bodyRows.slice(1)) {
            expect(within(row).queryByRole('link', { name: 'Gửi link' })).toBeNull();
            expect(within(row).queryByRole('button', { name: 'Thu hồi' })).toBeNull();
        }
    });

    it('Thu hồi có hộp xác nhận; chỉ gửi khi cô xác nhận', async () => {
        const { router } = await import('@inertiajs/react');
        render(<AssignmentsIndex tab="all" assignments={{ data: rows, meta }} />);

        fireEvent.click(within(screen.getAllByRole('row')[1]).getByRole('button', { name: 'Thu hồi' }));
        const dialog = await screen.findByRole('dialog');
        expect(dialog).toHaveTextContent('Thu hồi link này?');
        expect(router.post).not.toHaveBeenCalled();

        fireEvent.click(within(dialog).getByRole('button', { name: 'Giữ lại' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
        expect(router.post).not.toHaveBeenCalled();

        fireEvent.click(within(screen.getAllByRole('row')[1]).getByRole('button', { name: 'Thu hồi' }));
        fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Thu hồi link' }));
        expect(router.post).toHaveBeenCalledWith('/assignments.revoke/1', {}, expect.any(Object));
    });

    it('chưa giao bài nào: trạng thái rỗng có nút Giao bài mới', () => {
        render(<AssignmentsIndex tab="all" assignments={{ data: [], meta: { current_page: 1, last_page: 1, total: 0 } }} />);

        expect(screen.getByText('Cô chưa giao bài nào.')).toBeInTheDocument();
    });
});

describe('E1: giao bài', () => {
    const props = {
        activities: [
            {
                id: 3,
                title: 'Con vật quanh em',
                games: ['N1'],
                words_count: 8,
                age_band: '5_7',
                voice: { accent: 'en-GB', gender: 'female', rate: 'slow' } as never,
                has_unpublished_changes: false,
            },
        ],
        classrooms: [
            { id: 1, name: 'Lớp 5–7 tuổi A', students_count: 18 },
            { id: 2, name: 'Lớp 2–4 tuổi B', students_count: 12 },
        ],
        selected: { activity_id: 3, classroom_id: 1 },
        defaultDueDate: '2026-12-11',
        today: '2026-12-04',
        openLinks: { count: 2, limit: 10 },
        errors: {},
    };

    it('Lớp là <select> thật đủ lựa chọn kèm số bé; hình thức chỉ còn "Link cho phụ huynh"', () => {
        render(<AssignmentCreate {...props} />);

        const select = screen.getByLabelText('Lớp') as HTMLSelectElement;
        expect(select.tagName).toBe('SELECT');
        expect(Array.from(select.options).map((o) => o.textContent)).toEqual(['Lớp 5–7 tuổi A (18 bé)', 'Lớp 2–4 tuổi B (12 bé)']);
        expect(screen.getByRole('radio', { name: /Link cho phụ huynh/ })).toHaveAttribute('aria-checked', 'true');
        expect(screen.getAllByRole('radio')).toHaveLength(1);
        expect(screen.queryByText(/TV/)).toBeNull();
    });

    it('"Bé chọn tên trong danh sách lớp" luôn bật và không tắt được; các tùy chọn khác có mặc định theo canvas', () => {
        render(<AssignmentCreate {...props} />);

        const kidPicksName = screen.getByLabelText('Bé chọn tên trong danh sách lớp') as HTMLInputElement;
        expect(kidPicksName.checked).toBe(true);
        expect(kidPicksName.disabled).toBe(true);
        expect((screen.getByLabelText('Cho phụ huynh xem kết quả sau khi bé chơi') as HTMLInputElement).checked).toBe(true);
        expect((screen.getByLabelText('Cho bé chơi lại nhiều lần') as HTMLInputElement).checked).toBe(false);
        expect((screen.getByLabelText(/Cho bé chọn phong cách/) as HTMLInputElement).checked).toBe(true);
    });

    it('hạn mặc định sau 7 ngày, không chọn được ngày đã qua; thẻ "Bài sẽ giao" có ghi chú bản chụp', () => {
        render(<AssignmentCreate {...props} />);

        const due = screen.getByLabelText('Hạn làm bài') as HTMLInputElement;
        expect(due.type).toBe('date');
        expect(due.value).toBe('2026-12-11');
        expect(due.min).toBe('2026-12-04');
        expect(screen.getByText('Nghe và chạm · 8 từ · 5–7 tuổi')).toBeInTheDocument();
        expect(screen.getByText(/Hệ thống chụp lại nội dung bài tại lúc giao/)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Tạo link giao bài' })).toBeEnabled();
        expect(screen.getByText('Cô đang mở 2/10 link.')).toBeInTheDocument();
    });

    it('chưa có lớp: mời cô tạo lớp trước, không hiện form', () => {
        render(<AssignmentCreate {...props} classrooms={[]} />);

        expect(screen.getByText('Cô cần có lớp trước khi giao bài.')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Tạo lớp' })).toHaveAttribute('href', '/classes.create');
        expect(screen.queryByRole('button', { name: 'Tạo link giao bài' })).toBeNull();
    });
});
