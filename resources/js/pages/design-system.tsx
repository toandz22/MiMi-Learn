import { Head } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';

import {
    Badge,
    Button,
    Card,
    CardDescription,
    CardTitle,
    Input,
    MimiBubble,
    MimiMascot,
    type MimiMood,
    Modal,
    ProgressBar,
    Select,
    type SelectOption,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
    Tile,
    type TileState,
    ToastProvider,
    useToast,
} from '@/components/mimi';
import { contrastRatio, wcagLevel } from '@/lib/contrast';
import { contrastPairs, mimiColorGroups, resolveHex } from '@/lib/mimi-tokens';

/*
 * Trang mẫu design system (P0.02). Chỉ hiện ở môi trường local (xem routes/web.php).
 * Đây là trang dành cho người làm sản phẩm: chữ demo viết thẳng ở đây, không phải màn nghiệp vụ.
 */

const ageOptions: SelectOption[] = [
    { value: '2-4', label: '2–4 tuổi' },
    { value: '5-7', label: '5–7 tuổi' },
    { value: '8-10', label: '8–10 tuổi' },
];

const topicOptions: SelectOption[] = [
    { value: 'animals', label: 'Con vật' },
    { value: 'colors', label: 'Màu sắc' },
    { value: 'family', label: 'Gia đình' },
    { value: 'food', label: 'Đồ ăn' },
    { value: 'school', label: 'Trường lớp' },
];

const voiceOptions: SelectOption[] = [
    { value: 'en-GB-f', label: 'Anh–Anh, giọng nữ' },
    { value: 'en-GB-m', label: 'Anh–Anh, giọng nam' },
    { value: 'en-US-f', label: 'Anh–Mỹ, giọng nữ' },
    { value: 'en-US-m', label: 'Anh–Mỹ, giọng nam', disabled: true },
];

const moods: { mood: MimiMood; title: string; bubble: string; tone: 'default' | 'correct' | 'wrong' }[] = [
    { mood: 'idle', title: 'Bình thường', bubble: 'Mình chơi nhé!', tone: 'default' },
    { mood: 'happy', title: 'Vui (đúng)', bubble: 'Giỏi quá!', tone: 'correct' },
    { mood: 'sad', title: 'Buồn (sai)', bubble: 'Thử lại nào!', tone: 'wrong' },
    { mood: 'cheer', title: 'Cổ vũ', bubble: 'Cố lên bạn ơi!', tone: 'default' },
    { mood: 'sleep', title: 'Ngủ (9 giây không chạm)', bubble: 'Zzz…', tone: 'default' },
];

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
    return (
        <section aria-labelledby={`${id}-title`} className="scroll-mt-6">
            <h2 id={`${id}-title`} className="text-mimi-text text-[28px] leading-tight font-extrabold">
                {title}
            </h2>
            {description && <p className="text-mimi-text-muted mt-1 max-w-3xl text-base">{description}</p>}
            <div className="mt-5">{children}</div>
        </section>
    );
}

function ColorSection() {
    return (
        <div className="flex flex-col gap-8">
            {mimiColorGroups.map((group) => (
                <div key={group.title}>
                    <h3 className="text-mimi-text mb-3 text-lg font-extrabold">{group.title}</h3>
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        {group.tokens.map((token) => (
                            <li key={token.name} className="rounded-mimi-tile border-mimi-pink-border overflow-hidden border-2 bg-white">
                                <div className="border-mimi-pink-border h-14 border-b-2" style={{ backgroundColor: token.hex }} aria-hidden="true" />
                                <div className="p-3">
                                    <p className="text-mimi-text text-sm font-extrabold break-words">{token.name}</p>
                                    <p className="text-mimi-text-muted font-mono text-xs uppercase">{token.hex}</p>
                                    <p className="text-mimi-text-muted mt-1 text-xs">{token.usage}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

const levelText = { AAA: 'AAA', AA: 'AA', 'AA-large': 'AA (chữ lớn)', fail: 'Không đạt' } as const;

function ContrastSection() {
    return (
        <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <caption className="sr-only">Tỉ lệ tương phản của các cặp chữ và nền đang dùng</caption>
                    <thead className="bg-mimi-pink-50 text-mimi-ink">
                        <tr>
                            <th scope="col" className="p-3 font-extrabold">
                                Mẫu
                            </th>
                            <th scope="col" className="p-3 font-extrabold">
                                Chữ / nền
                            </th>
                            <th scope="col" className="p-3 font-extrabold">
                                Dùng ở đâu
                            </th>
                            <th scope="col" className="p-3 text-right font-extrabold">
                                Tỉ lệ
                            </th>
                            <th scope="col" className="p-3 font-extrabold">
                                Mức WCAG
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {contrastPairs.map((pair) => {
                            const fg = resolveHex(pair.foreground);
                            const bg = resolveHex(pair.background);
                            const ratio = contrastRatio(fg, bg);
                            const level = wcagLevel(ratio);
                            const passes = pair.large ? ratio >= 3 : ratio >= 4.5;
                            return (
                                <tr key={`${pair.foreground}-${pair.background}-${pair.usage}`} className="border-mimi-pink-border border-t-2">
                                    <td className="p-3">
                                        <span
                                            className="rounded-mimi-field inline-block px-3 py-1 text-base font-extrabold"
                                            style={{ color: fg, backgroundColor: bg }}
                                        >
                                            Aa Mimi
                                        </span>
                                    </td>
                                    <td className="text-mimi-text-muted p-3 font-mono text-xs">
                                        {pair.foreground} / {pair.background}
                                    </td>
                                    <td className="text-mimi-text p-3">{pair.usage}</td>
                                    <td className="text-mimi-text p-3 text-right font-extrabold whitespace-nowrap">{ratio.toFixed(2)} : 1</td>
                                    <td className="p-3">
                                        {pair.forbidden ? (
                                            <Badge tone="wrong">Cấm dùng (chữ thường không đạt AA)</Badge>
                                        ) : passes ? (
                                            <Badge tone="teal">Đạt {levelText[level]}</Badge>
                                        ) : (
                                            <Badge tone="wrong">Không đạt</Badge>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <p className="border-mimi-pink-border bg-mimi-gray-50 text-mimi-text-muted border-t-2 p-3 text-sm">
                WCAG 2.x AA: chữ thường cần ≥ 4,5 : 1; chữ lớn (≥ 24px, hoặc ≥ 19px đậm) cần ≥ 3 : 1. Quy tắc dự án: chữ trên nền hồng luôn là{' '}
                <b>mimi-ink</b>.
            </p>
        </Card>
    );
}

function TypographySection() {
    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Card>
                <p className="text-mimi-text-muted text-sm font-extrabold">Tiêu đề trang cô giáo — 28–32px / 800</p>
                <p className="text-mimi-text mt-1 text-[32px] leading-tight font-extrabold">Bài của tôi: Con vật quanh nhà</p>
                <p className="text-mimi-text-muted mt-4 text-sm font-extrabold">Chữ thân — 17px / 400</p>
                <p className="text-mimi-text mt-1 text-[17px]">Cô chọn mười từ, chọn trò chơi, rồi gửi link vào nhóm Zalo của lớp.</p>
                <p className="text-mimi-text-muted mt-4 text-sm font-extrabold">Đủ dấu tiếng Việt</p>
                <p className="text-mimi-text mt-1 text-[17px]">Ăn quả nhớ kẻ trồng cây; ươm mầm xanh, ổ ếch ở đằng kia; Ơ kìa, ngư ông đuổi chuột.</p>
            </Card>
            <Card>
                <p className="text-mimi-text-muted text-sm font-extrabold">Màn của bé: từ lớn + IPA</p>
                <p className="text-mimi-text mt-1 text-5xl leading-tight font-extrabold">butterfly</p>
                <p className="text-mimi-text-muted text-2xl">/ˈbʌt.ə.flaɪ/</p>
                <p className="text-mimi-text-muted mt-4 text-sm font-extrabold">Ký hiệu IPA (Nunito thiếu nên dùng font IPA dự phòng)</p>
                <p className="text-mimi-text mt-1 text-xl">/θɪŋk/ /ʃɪp/ /ðæt/ /ˈmʌðə/ /tʃɔːk/ /dʒʌmp/ /ŋ/ /əʊ/ /ɜː/ /ɑː/ /ʊ/ /ɒ/</p>
                <p className="text-mimi-text mt-1 text-xl font-extrabold">/θɪŋk/ /ʃɪp/ /ˈmʌðə/ /tʃɔːk/ (đậm)</p>
            </Card>
        </div>
    );
}

function ButtonSection() {
    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Card>
                <CardTitle>Kiểu nút</CardTitle>
                <CardDescription>Rê chuột: nâng 2px. Nhấn: hạ 4px, mất bóng.</CardDescription>
                <div className="mt-4 flex flex-wrap gap-4">
                    <Button>Tiếp tục</Button>
                    <Button variant="secondary">Nghe lại</Button>
                    <Button variant="outline">Xem thử</Button>
                    <Button variant="danger">Xóa bài</Button>
                </div>
                <div className="mt-6 flex flex-wrap gap-4">
                    <Button disabled>Đang khóa</Button>
                    <Button variant="secondary" disabled>
                        Đang khóa
                    </Button>
                    <Button variant="outline" disabled>
                        Đang khóa
                    </Button>
                </div>
            </Card>
            <Card>
                <CardTitle>Kích cỡ</CardTitle>
                <CardDescription>Lớn 58px (màn bé), vừa 50px, nhỏ 44px (vùng chạm tối thiểu).</CardDescription>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                    <Button size="lg">Lớn 58px</Button>
                    <Button size="md">Vừa 50px</Button>
                    <Button size="sm">Nhỏ 44px</Button>
                </div>
                <div className="mt-6 flex flex-col gap-4">
                    <Button fullWidth>Bắt đầu chơi (rộng hết cỡ)</Button>
                    <Button asChild variant="secondary" size="md">
                        <a href="#mau-title">Nút dạng link (asChild)</a>
                    </Button>
                </div>
            </Card>
        </div>
    );
}

function CardSection() {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Card>
                <CardTitle>Thẻ trắng</CardTitle>
                <CardDescription>Viền 2px, bo 28px, bóng 3D dưới thẻ. Dùng cho màn cô giáo.</CardDescription>
            </Card>
            <Card tone="pink" border="bold">
                <CardTitle>Thẻ hồng nhạt, viền 4px</CardTitle>
                <CardDescription>Viền dày như thẻ trong màn chơi.</CardDescription>
            </Card>
            <Card tone="teal">
                <CardTitle>Thẻ xanh ngọc nhạt</CardTitle>
                <CardDescription>Dùng cho khối “đúng”, mẹo hoặc gợi ý.</CardDescription>
            </Card>
        </div>
    );
}

const quizWords = ['cat', 'dog', 'fish', 'bird'];

function TileSection() {
    const [chosen, setChosen] = useState<string | null>(null);
    const correct = 'cat';

    const stateOf = (word: string): TileState => {
        if (chosen === null) return 'default';
        if (word === chosen) return word === correct ? 'correct' : 'wrong';
        // Chọn sai thì vẫn cho bé thấy đáp án đúng
        return word === correct ? 'correct' : 'default';
    };

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Card>
                <CardTitle>Bốn trạng thái</CardTitle>
                <CardDescription>Đúng = xanh ngọc + dấu ✓. Sai = đỏ + dấu ✕ + rung. Màu không phải dấu hiệu duy nhất.</CardDescription>
                <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
                    <div className="flex flex-col items-center gap-2">
                        <Tile state="default">cat</Tile>
                        <span className="text-mimi-text-muted text-sm font-extrabold">Mặc định</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <Tile state="selected">cat</Tile>
                        <span className="text-mimi-text-muted text-sm font-extrabold">Đã chọn</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <Tile state="correct">cat</Tile>
                        <span className="text-mimi-text-muted text-sm font-extrabold">Đúng</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <Tile state="wrong">cat</Tile>
                        <span className="text-mimi-text-muted text-sm font-extrabold">Sai</span>
                    </div>
                </div>
            </Card>
            <Card>
                <CardTitle>Thử chạm: “Con mèo” là từ nào?</CardTitle>
                <CardDescription>Chạm một ô để xem trạng thái đúng hoặc sai.</CardDescription>
                <div className="mt-6 grid grid-cols-2 gap-5">
                    {quizWords.map((word) => (
                        <Tile
                            key={word}
                            state={stateOf(word)}
                            disabled={chosen !== null}
                            onClick={() => setChosen(word)}
                            className="min-h-[110px] text-2xl"
                        >
                            {word}
                        </Tile>
                    ))}
                </div>
                <div className="mt-6 flex items-center gap-4">
                    <Button size="md" variant="outline" onClick={() => setChosen(null)} disabled={chosen === null}>
                        Chơi lại
                    </Button>
                    {chosen !== null && (
                        <MimiBubble tone={chosen === correct ? 'correct' : 'wrong'}>
                            {chosen === correct ? 'Đúng rồi, giỏi quá!' : 'Chưa đúng, thử lại nhé!'}
                        </MimiBubble>
                    )}
                </div>
            </Card>
        </div>
    );
}

function FormSection() {
    const [age, setAge] = useState('5-7');

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Card>
                <CardTitle>Ô nhập</CardTitle>
                <div className="mt-4 flex flex-col gap-5">
                    <Input label="Tên lớp" placeholder="Ví dụ: Lớp Chồi 1" />
                    <Input label="Tên gọi của bé" hint="Chỉ nhập biệt danh, không nhập họ tên đầy đủ." defaultValue="Bin" />
                    <Input label="Mã lớp" error="Mã lớp đã có, hãy chọn mã khác." defaultValue="A01" />
                    <Input label="Trường (bị khóa)" disabled defaultValue="Mầm non Hoa Sen" />
                </div>
            </Card>
            <Card>
                <CardTitle>Select (thẻ &lt;select&gt; thật)</CardTitle>
                <div className="mt-4 flex flex-col gap-5">
                    <Select
                        label="Nhóm tuổi"
                        options={ageOptions}
                        value={age}
                        onChange={(event) => setAge(event.target.value)}
                        hint={`Đang chọn: ${age}`}
                    />
                    <Select label="Chủ đề" options={topicOptions} placeholder="Chọn chủ đề" defaultValue="" />
                    <Select label="Giọng đọc" options={voiceOptions} defaultValue="en-GB-f" hint="Một lựa chọn bị khóa để thử trạng thái." />
                    <Select label="Trạng thái" options={ageOptions} placeholder="Chọn nhóm tuổi" defaultValue="" error="Vui lòng chọn nhóm tuổi." />
                </div>
            </Card>
        </div>
    );
}

function BadgeSection() {
    return (
        <Card>
            <div className="flex flex-wrap gap-3">
                <Badge>Bản nháp</Badge>
                <Badge tone="solid">Đang giao</Badge>
                <Badge tone="teal">Đã duyệt</Badge>
                <Badge tone="wrong">Cần sửa</Badge>
                <Badge tone="star">★ 3 sao</Badge>
                <Badge tone="neutral">Đã ẩn</Badge>
            </div>
        </Card>
    );
}

function TabsSection() {
    return (
        <Card>
            <Tabs defaultValue="words">
                <TabsList aria-label="Ví dụ tab">
                    <TabsTrigger value="words">Từ vựng</TabsTrigger>
                    <TabsTrigger value="games">Trò chơi</TabsTrigger>
                    <TabsTrigger value="settings">Cài đặt</TabsTrigger>
                </TabsList>
                <TabsContent value="words">
                    <p className="text-mimi-text text-base">Danh sách từ của bài: cat, dog, fish, bird.</p>
                </TabsContent>
                <TabsContent value="games">
                    <p className="text-mimi-text text-base">Chọn trò chơi: Nghe và chạm, Thẻ học từ, Ghép cặp…</p>
                </TabsContent>
                <TabsContent value="settings">
                    <p className="text-mimi-text text-base">Giọng đọc, tốc độ, trộn thứ tự câu hỏi.</p>
                </TabsContent>
            </Tabs>
        </Card>
    );
}

function ProgressSection() {
    return (
        <Card className="flex flex-col gap-5">
            <ProgressBar label="Tiến độ bài học" value={3} max={10} valueText="3/10" />
            <ProgressBar label="Đã làm đúng" value={70} tone="teal" valueText="70%" />
            <ProgressBar label="Hoàn thành" value={100} valueText="10/10" />
            <ProgressBar label="Chưa bắt đầu" value={0} valueText="0/10" />
        </Card>
    );
}

function FeedbackSection() {
    const { toast } = useToast();
    const [open, setOpen] = useState(false);

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <Card>
                <CardTitle>Toast</CardTitle>
                <CardDescription>Tự đóng sau 4 giây. Lỗi được đọc ngay (role=alert).</CardDescription>
                <div className="mt-4 flex flex-wrap gap-3">
                    <Button size="md" variant="outline" onClick={() => toast({ title: 'Đã lưu nháp', tone: 'info' })}>
                        Thông tin
                    </Button>
                    <Button
                        size="md"
                        variant="secondary"
                        onClick={() => toast({ title: 'Đã giao bài', description: 'Link lớp đã sẵn sàng để gửi Zalo.', tone: 'success' })}
                    >
                        Thành công
                    </Button>
                    <Button
                        size="md"
                        variant="danger"
                        onClick={() => toast({ title: 'Không lưu được', description: 'Kiểm tra mạng rồi thử lại.', tone: 'error' })}
                    >
                        Lỗi
                    </Button>
                </div>
            </Card>
            <Card>
                <CardTitle>Modal</CardTitle>
                <CardDescription>Khóa focus trong hộp, Esc để đóng.</CardDescription>
                <div className="mt-4">
                    <Button size="md" onClick={() => setOpen(true)}>
                        Mở hộp thoại
                    </Button>
                </div>
                <Modal
                    open={open}
                    onOpenChange={setOpen}
                    title="Xóa bài này?"
                    description="Bài đã giao và kết quả của các bé sẽ bị xóa theo. Không thể hoàn tác."
                    footer={
                        <>
                            <Button size="md" variant="outline" onClick={() => setOpen(false)}>
                                Hủy
                            </Button>
                            <Button
                                size="md"
                                variant="danger"
                                onClick={() => {
                                    setOpen(false);
                                    toast({ title: 'Đã xóa bài', tone: 'success' });
                                }}
                            >
                                Xóa bài
                            </Button>
                        </>
                    }
                />
            </Card>
        </div>
    );
}

function MascotSection() {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {moods.map((item) => (
                <Card key={item.mood} className="flex flex-col items-center gap-3 text-center">
                    <MimiMascot mood={item.mood} size={140} />
                    <p className="text-mimi-text text-sm font-extrabold">{item.title}</p>
                    <p className="text-mimi-text-muted font-mono text-xs">mood=&quot;{item.mood}&quot;</p>
                    <MimiBubble tone={item.tone}>{item.bubble}</MimiBubble>
                </Card>
            ))}
        </div>
    );
}

function ShapeSection() {
    const radii = [
        { cls: 'rounded-mimi-field', name: 'field 18px' },
        { cls: 'rounded-mimi-tile', name: 'tile 24px' },
        { cls: 'rounded-mimi-card', name: 'card 28px' },
        { cls: 'rounded-mimi-modal', name: 'modal 32px' },
        { cls: 'rounded-mimi-pill', name: 'pill 999px' },
    ];
    const shadows = [
        { cls: 'bg-mimi-pink shadow-mimi-btn-pink', name: 'btn-pink' },
        { cls: 'bg-mimi-teal shadow-mimi-btn-teal', name: 'btn-teal' },
        { cls: 'bg-white border-2 border-mimi-text shadow-mimi-btn-white', name: 'btn-white' },
        { cls: 'bg-mimi-wrong shadow-mimi-btn-wrong', name: 'btn-wrong' },
        { cls: 'bg-white border-2 border-mimi-pink-border shadow-mimi-card', name: 'card' },
    ];

    return (
        <Card className="flex flex-col gap-6">
            <div>
                <h3 className="text-mimi-text mb-3 text-lg font-extrabold">Bo góc lớn</h3>
                <ul className="flex flex-wrap gap-4">
                    {radii.map((r) => (
                        <li key={r.name} className="flex flex-col items-center gap-2">
                            <div className={`border-mimi-pink bg-mimi-pink-50 size-20 border-4 ${r.cls}`} aria-hidden="true" />
                            <span className="text-mimi-text-muted text-xs font-extrabold">{r.name}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <div>
                <h3 className="text-mimi-text mb-3 text-lg font-extrabold">Bóng 3D</h3>
                <ul className="flex flex-wrap gap-5">
                    {shadows.map((s) => (
                        <li key={s.name} className="flex flex-col items-center gap-3">
                            <div className={`rounded-mimi-pill h-12 w-24 ${s.cls}`} aria-hidden="true" />
                            <span className="text-mimi-text-muted text-xs font-extrabold">{s.name}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </Card>
    );
}

const toc = [
    ['mau', 'Màu'],
    ['tuong-phan', 'Tương phản'],
    ['chu', 'Chữ'],
    ['hinh', 'Bo góc, bóng'],
    ['nut', 'Nút'],
    ['the', 'Thẻ'],
    ['o-dap-an', 'Ô đáp án'],
    ['form', 'Ô nhập, Select'],
    ['badge', 'Badge'],
    ['tab', 'Tab'],
    ['tien-do', 'Tiến độ'],
    ['phan-hoi', 'Toast, Modal'],
    ['mimi', 'Mimi'],
] as const;

export default function DesignSystem() {
    return (
        <ToastProvider>
            <Head title="Design system" />
            <div className="bg-mimi-page text-mimi-text min-h-dvh">
                <header className="border-mimi-pink-border border-b-2 bg-white">
                    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-center gap-4">
                            <MimiMascot mood="happy" size={88} className="shrink-0" />
                            <div>
                                <h1 className="text-mimi-text text-[32px] leading-tight font-extrabold">Design system Mimi Learn</h1>
                                <p className="text-mimi-text-muted mt-1 text-base">
                                    Trang mẫu P0.02. Chỉ hiện ở môi trường local; không phải màn nghiệp vụ.
                                </p>
                            </div>
                        </div>
                        <Badge tone="star" className="self-start lg:self-auto">
                            Chỉ local
                        </Badge>
                    </div>
                    <nav aria-label="Mục lục" className="mx-auto max-w-6xl overflow-x-auto px-4 pb-4 sm:px-6">
                        <ul className="flex gap-2">
                            {toc.map(([id, label]) => (
                                <li key={id}>
                                    <a
                                        href={`#${id}-title`}
                                        className="mimi-focus rounded-mimi-pill bg-mimi-pink-50 text-mimi-link-hover hover:bg-mimi-pink-border inline-flex min-h-[44px] items-center px-4 text-sm font-extrabold whitespace-nowrap"
                                    >
                                        {label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </header>

                <main className="mx-auto flex max-w-6xl flex-col gap-14 px-4 py-10 sm:px-6">
                    <Section
                        id="mau"
                        title="Màu"
                        description="Token Tailwind khai báo ở resources/css/mimi.css: dùng class như bg-mimi-pink, text-mimi-ink. Không gõ hex trong component."
                    >
                        <ColorSection />
                    </Section>
                    <Section id="tuong-phan" title="Kiểm tra tương phản" description="Tỉ lệ tính bằng công thức WCAG 2.x từ chính mã màu của token.">
                        <ContrastSection />
                    </Section>
                    <Section
                        id="chu"
                        title="Chữ"
                        description="Nunito tự host (không gọi Google Fonts), có dấu tiếng Việt. Ký hiệu IPA mà Nunito thiếu được bù bằng Noto Sans."
                    >
                        <TypographySection />
                    </Section>
                    <Section id="hinh" title="Bo góc và bóng 3D">
                        <ShapeSection />
                    </Section>
                    <Section id="nut" title="Nút" description="Nút chính hồng (chữ mimi-ink), nút phụ xanh ngọc, nút viền trắng, nút nguy hiểm.">
                        <ButtonSection />
                    </Section>
                    <Section id="the" title="Thẻ">
                        <CardSection />
                    </Section>
                    <Section id="o-dap-an" title="Ô đáp án (Tile)">
                        <TileSection />
                    </Section>
                    <Section id="form" title="Ô nhập và Select">
                        <FormSection />
                    </Section>
                    <Section id="badge" title="Badge">
                        <BadgeSection />
                    </Section>
                    <Section id="tab" title="Tab">
                        <TabsSection />
                    </Section>
                    <Section id="tien-do" title="Thanh tiến độ">
                        <ProgressSection />
                    </Section>
                    <Section id="phan-hoi" title="Toast và Modal">
                        <FeedbackSection />
                    </Section>
                    <Section id="mimi" title="Linh vật Mimi" description="Placeholder SVG vẽ bằng code: vui, buồn, cổ vũ, bình thường, ngủ.">
                        <MascotSection />
                    </Section>
                </main>
            </div>
        </ToastProvider>
    );
}
