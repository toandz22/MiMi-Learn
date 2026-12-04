# Design system – Mimi Learn

Nguồn: canvas thiết kế https://claude.ai/artifact/D3uAe1gULUHHkXu8bfxDGA (đã đọc mã nguồn các artboard ngày 2026-12-02). Các giá trị dưới đây **đọc thẳng từ mã canvas** trừ chỗ gắn `[Suy ra]`. Khi canvas và tài liệu này lệch nhau, canvas là chuẩn; báo Toàn.

Canvas là bản vẽ tĩnh bằng HTML. Đừng sao chép HTML của canvas; dựng lại bằng React + Tailwind theo token ở đây (mã việc P0.02).

## 1. Màu

Khai báo thành token Tailwind, không gõ hex rải rác (`mimi-pink`, `mimi-teal`, `mimi-ink`, …).

| Token gợi ý | Hex | Dùng cho |
|---|---|---|
| `mimi-pink` | `#DC71A5` | Màu chủ đạo, nút chính, bước đang chọn |
| `mimi-pink-shadow` | `#A2537A` | Bóng 3D dưới nút hồng |
| `mimi-teal` | `#64BBB8` | Màu chủ đạo thứ hai, **trạng thái đúng**, nút phụ |
| `mimi-teal-shadow` | `#4A8A88` (nút trang giới thiệu) / `#3E8F8B` (nút trong game) | Bóng 3D dưới nút xanh ngọc |
| `mimi-ink` | `#3D0F26` | **Chữ đặt trên nền hồng** (đủ tương phản) |
| `ink` | `#1B2430` | Chữ thường, viền nút trắng |
| `ink-muted` | `#4A5565` | Chữ phụ, mô tả |
| `page-bg` | `#FFF6FA` | Nền trang |
| `pink-50` | `#FCE4F0` / `#FBE4EE` | Nền nhạt hồng (nhãn, thẻ, bong bóng Mimi) |
| `pink-border` | `#F0D5E3` | Viền thẻ, ô chưa chọn |
| `field-border` | `#D8B4C9` | Viền ô nhập |
| `card-shadow` | `#DCC3D0` | Bóng 3D dưới thẻ trắng |
| `teal-50` | `#DDF1EB`, `#E6F6F5`, `#BFE6E4`, `#E0F4F3`, `#DFF3F2` | Nền nhạt xanh ngọc (đúng, panel bên trái trang đăng nhập) |
| `link` | `#8F2D5F` (hover `#6B1F47`) | Liên kết |
| `wrong` | `#B3382C` | **Trạng thái sai**: viền, nút nguy hiểm |
| `wrong-bg` | `#FFE1DC` | Nền ô sai |
| `wrong-ink` | `#8A2A20` | Chữ báo sai |
| `star-yellow` | `#FFD95E` | Sao, nút trong style Vũ trụ |

Quy tắc đã chốt:
- Đúng = xanh ngọc, sai = đỏ. Ô đúng: nền `#E0F4F3`, viền `#64BBB8`. Ô sai: nền `#FFE1DC`, viền `#B3382C`, chữ `#8A2A20`.
- Chữ trên nền hồng luôn `#3D0F26`. Chữ trắng trên hồng không đạt tương phản; chỉ dùng trắng trên nút nền đỏ `#B3382C` hoặc nền tối.
- Màu không được là cách duy nhất phân biệt đúng/sai: ô sai còn rung và có lời Mimi bằng chữ. `[Suy ra từ mã canvas]`

## 2. Chữ

- Font: **Nunito** (Google Fonts), trọng số 400, 600, 700, 800. Có dấu tiếng Việt và IPA (kiểm IPA hiển thị đúng; nếu thiếu glyph, dự phòng font hệ thống). `[Suy ra: IPA]`
- Tiêu đề trang cô giáo: 28–32px, 800. Tiêu đề lớn trang giới thiệu: 54px (laptop), 36px mục. Nhãn trường: 15px, 800. Chữ thân: 16–17px.
- Màn của bé: từ tiếng Anh rất lớn (96px trên TV G2; trên điện thoại khoảng 40–48px `[Suy ra]`), IPA 20–30px màu `ink-muted`.
- Ngôn ngữ giao diện: tiếng Việt, đưa vào file ngôn ngữ; có lựa chọn English ở H1 nhưng bản đầu chỉ cần tiếng Việt `[Suy ra]`.

## 3. Hình dạng, bóng 3D, khoảng cách

| Thành phần | Quy cách (từ canvas) |
|---|---|
| Nút chính | cao tối thiểu 58px, bo tròn hoàn toàn (`999px`), chữ 19px/800, nền hồng, chữ `#3D0F26`, bóng `0 4px 0 #A2537A` + bóng mềm `0 10px 16px -4px rgba(143,45,95,.18)` |
| Nút phụ | cao 50px, nền trắng, viền `2px #1B2430`, bóng `0 4px 0 #18212C` |
| Nút xanh ngọc | nền `#64BBB8`, chữ `#1B2430` (trang giới thiệu) hoặc `#12302F` (game), bóng `0 4px 0 #4A8A88` |
| Nút nguy hiểm | nền `#B3382C`, chữ trắng, bóng `0 5px 0 #842920` |
| Nhấn nút (game) | hover nâng 2px; `:active` hạ 4px, bỏ bóng 3D, scale .98 (class `.b3`) |
| Ô nhập | cao 48px, viền `2px #D8B4C9`, bo 18px, chữ 17px |
| Thẻ | nền trắng, viền `2px #F0D5E3` (game: `4px`), bo 24–32px, bóng `0 4px 0 #DCC3D0` |
| Chip/nhãn | bo `999px`, nền `#FCE4F0`, chữ `#6B1F47`, 14px/800 |
| Vùng chạm | tối thiểu 44px; màn bé dùng ô lớn (xem F4: ô đáp án ≥ 100px) |
| Focus | `outline: 4px solid #3D0F26; outline-offset: 3px` (có trên bản laptop F*L) |

`<select>` phải là select thật (`<select>` HTML) với đủ lựa chọn; không dùng danh sách giả. Mọi `label` gắn `for`; nút chỉ-icon có `aria-label`; icon trang trí `aria-hidden`.

## 4. Linh vật Mimi (mèo hồng)

Mimi xuất hiện ở phản hồi đúng/sai, tiến độ, màn hoàn thành, màn chờ. Là SVG vẽ bằng code (mặt, tai, đuôi, mắt, miệng), đổi biểu cảm bằng trạng thái.

| Trạng thái | Khi nào | Biểu cảm / chuyển động |
|---|---|---|
| `idle` | mặc định | mắt mở, chớp mắt (`blink` 4s), đuôi vẫy, nhún lên xuống 4px (2,4s lặp) |
| `happy` | đáp án đúng, chạm vào Mimi, mở màn | mắt cười `^ ^`, miệng mở, nhảy 38px (0,9s), hạ rồi nảy |
| `oops` | đáp án sai | mắt nhướn, giọt mồ hôi, miệng nhỏ, lắc ±9° (0,7s) |
| `sleep` | **9 giây** không tương tác | mắt nhắm, chữ `z z z` bay lên, thở phập phồng (3,2s lặp). Chạm bất kỳ → tỉnh |

Bong bóng thoại của Mimi (`bub`, scale vào 0,35s): chữ tiếng Việt ngắn, nền theo trạng thái: thường trắng, chữ `#3D0F26`; đúng nền `#DFF3F2` chữ `#1E5F5C`; sai nền `#FFE1DC` chữ `#8A2A20`. Danh sách lời thoại nằm ở `screens/f-be-va-phu-huynh-choi.md`.

## 5. Chuyển động và âm thanh

| Tên | Mô tả | Thời lượng |
|---|---|---|
| `shake` | rung ngang ±9px khi sai | 0,45s |
| `pop` | phóng 1,35 rồi về 1 (ngôi sao tăng) | 0,45s |
| `alive` | ô đúng nảy, méo nhẹ, nghiêng | 0,8s |
| `enter` | câu mới vào: scale 0,3 → 1,08 → 1 | 0,5s |
| `cardin` | thẻ trượt từ phải, nghiêng 6° | 0,45s |
| `confetti` | 30 mảnh giấy rơi (hồng, xanh ngọc, vàng, trắng, tím, hồng nhạt) | 1,8s |
| `starfly` | 5 ngôi sao bay lên | 1,1s |
| `hintp` | ô gợi ý nhấp nháy scale 1 ↔ 1,07 | 1s lặp |
| `btnp` | nút nhấp nháy 1 ↔ 1,05 | 1,6s lặp |
| `ring` | vòng sóng quanh nút âm thanh | 1,4s lặp |
| `dance` | từ nhảy khi đúng | 0,9s lặp |

- Có công tắc **hiệu ứng** (`data-fx`) và **âm thanh** trong màn chơi; tắt hiệu ứng thì bỏ mọi animation. Tôn trọng `prefers-reduced-motion: reduce` (tắt hết animation/transition).
- Âm thanh nền tảng (Web Audio, không cần file): tiếng “ting” đúng = hai nốt `880→1320Hz` (0,22s) rồi `1320→1980Hz` (0,3s) sau 130ms, sóng sine, âm lượng 0,12; tiếng sai = `240→170Hz` 0,28s sóng tam giác. Giọng đọc từ: xem `games.md` mục giọng đọc.
- Hiệu ứng nặng phải nhẹ máy yếu: CSS/SVG, không engine game. Mỗi style dưới 1,5MB (P2.09).

## 6. Bố cục theo thiết bị

| Đối tượng | Khung vẽ trên canvas | Ghi chú |
|---|---|---|
| Trang cô giáo, Admin | 1280px rộng, thanh bên trái | Cô: menu `Tổng quan, Lớp học, Bài của tôi, Ngân hàng từ vựng, Thư viện chung, Giao bài và kết quả, Cài đặt` + khối “Hạn mức tháng này” + tên cô + `Đăng xuất`. Admin: menu `Từ vựng, Duyệt nội dung, Hạn mức và AI` (+ Tổng quan, Giáo viên) — **hai khu khác nhau**, vai trò khác nhau |
| Màn phụ huynh/bé (điện thoại) | 390 × 844 | Một cột, nút cao 58px, thanh tiến độ trên cùng |
| Màn phụ huynh/bé (laptop) | 1440 × 900 | Cùng logic, bố cục lại 2 cột; **một bản responsive**, không làm hai bản code riêng (quyết định đã chốt) |
| TV (G, tạm bỏ) | 1280 × 720 | Không làm ở bản đầu; màn G giữ trên canvas trang “Hoãn” |

Trang tạo bài của cô (D1–D8, E1, E2) dùng **thanh bước** 4 bước: `1. Nội dung`, `2. Chỉnh sửa`, `3. Đầu ra`, `4. Xem thử và giao` + trạng thái `Đã lưu nháp` / `Chưa lưu` + nút `Thoát`.

## 7. Visual style của trò chơi (J và K)

Cùng màn “Nghe và chạm”, đổi **bộ da**: nền, hình dạng ô đáp án, màu nút, hiệu ứng. Logic và câu hỏi không đổi; Mimi vẫn đồng hành ở mọi style. **Cô** bật tập style bé được chọn và đặt style mặc định ở D6 (`<select>` “Style mặc định” + lưới bật/tắt); **bé chọn** một style trong tập đó ở F3b (xem trước nhỏ, nhớ theo tên bé). Màu thương hiệu hồng `#dc71a5` và xanh ngọc `#64bbb8` vẫn là style “Mặc định Mimi”; trạng thái đúng/sai không đổi theo style (đúng xanh ngọc, sai đỏ).

| Mã | Tên | Hình ô đáp án (bo góc) | Nền | Màu nút | Viền | Màu nhấn | Màn mẫu |
|---|---|---|---|---|---|---|---|
| `mimi` | Mặc định Mimi (hồng và xanh ngọc) | `12px` | `#E6F6F5 → #FBE4EE` | `#DC71A5` | `#F0D5E3` | `#64BBB8` | F4–F10 |
| `rung` | Rừng xanh | `4px 28px 4px 28px` (lá) | `#CDEFD2 → #B9E2A2` | `#7BC96F` | `#BFE3B4` | `#4CAF50` | K1 |
| `daiduong` | Đại dương | `50%` (bong bóng) | `#C6ECFB → #5DB4E0` | `#FF9E7A` | `#BDE3F5` | `#3F9ED0` | K2 |
| `vutru` | Vũ trụ | `50%` (hành tinh) | `#1E1A4A → #4A2F8F` | `#FFD95E` | `#D7CCFF` | `#DC71A5` | K3 |
| `congchua` | Công chúa kẹo ngọt | `18px 18px 8px 8px` (bánh) | `#FFE0EF → #FFC2DD` | `#DC71A5` | `#F4BCD7` | `#B89BFF` | K4 |
| `nongtrai` | Nông trại | `6px` (thùng gỗ) | `#FFF1C9 → #CDE9A8` | `#F2A65A` | `#F0DCA0` | `#E8574A` | K5 |
| `khunglong` | Khủng long | `50% 50% 45% 45% / 60% 60% 40% 40%` (trứng) | `#E3F2B8 → #9ED67A` | `#8ED06A` | `#CFE8A0` | `#3E9B5A` | K6 |
| `thanhpho` | Thành phố xe cộ | `50%` (biển báo) | `#DCE9F5 → #B7CBE0` | `#F2C14E` | `#C6D6E6` | `#E8574A` | K7 |
| `butchi` | Tranh bút chì | `8px 14px 6px 12px` (khung vẽ tay) | `#FBFAF4 → #EEEBDD` | `#9AA0A6` | `#D6D2C2` | `#64BBB8` | K8 |

Chữ trên style tối (Vũ trụ) là `#FFFFFF`; Bút chì dùng chữ `#2B2B2B`.

Phase: Phase 1 chỉ làm **2 style** (Mimi mặc định và Rừng xanh K1; P1.10 đã làm, xem `screens/k-visual-style-tro-choi.md`); các style còn lại ở Phase 2 (P2.09). Cột "Hình ô đáp án" của `mimi` (`12px`) là bo của ô xem trước nhỏ; ô đáp án thật của Mimi giữ bo 28–32px của canvas F4.

**Ba hướng phong cách cho màn bé (J1–J3)** — việc còn mở, Toàn chưa chọn:

| Mã | Hướng | Đặc điểm đọc từ canvas |
|---|---|---|
| J1 | Kawaii pastel | Bo `32px/28px`, hồng `#DC71A5` + `#E3A7C6`, chữ `#3D0F26` |
| J2 | Hoạt hình nhiều màu | Bo `26px`, viền đậm `#1B2430`, nhiều màu rực (`#FFC93C`, `#3E8F8B`) |
| J3 | Phẳng, tối giản | Bo `22px/18px/8px`, ít bóng, nền kem `#E3E0D8`, nút `TIẾP TỤC` chữ hoa |

> **Chưa chốt:** hướng nào áp cho toàn bộ màn bé. Hiện F1–F9 vẫn dùng bảng màu cũ. **Không tự chọn;** hỏi Toàn.

## 8. Ảnh và minh họa trong canvas

Hình trong canvas (mèo, chó, táo, cá) là **SVG vẽ tay trong HTML để minh họa**, không phải tài sản thật. Hình thật lấy từ ngân hàng từ vựng (`vocabulary_media`), có giấy phép (xem `data-model.md`). Ảnh vào kho: WebP nhiều cỡ, mỗi ảnh dưới 200KB.

## 9. Cài đặt trong code (P0.02)

Mã nằm ở: `resources/css/mimi.css` (token), `resources/css/fonts.css` (font), `resources/js/components/mimi/` (component), `resources/js/pages/design-system.tsx` (trang mẫu, mở ở **`/design-system`**, chỉ môi trường `local`, nơi khác trả 404).

- **Token Tailwind** (`@theme static`): `bg-mimi-pink`, `text-mimi-ink`, `border-mimi-pink-border`, `bg-mimi-teal-50`, `bg-mimi-wrong-bg`, thang `mimi-gray-50…900`; bo góc `rounded-mimi-{field,tile,card,modal,pill}`; bóng 3D `shadow-mimi-btn-{pink,teal,white,wrong}`, `shadow-mimi-card`, `shadow-mimi-tile*`; animation `animate-mimi-{shake,pop,alive,enter,bubble,...}`. Component **không** gõ hex; `resources/js/lib/mimi-tokens.ts` chỉ để trang mẫu hiển thị, có test bắt lệch với `mimi.css`.
- **Component** (import từ `@/components/mimi`): `Button` (primary hồng, secondary xanh ngọc, outline, danger; `asChild` cho link), `Card`, `Tile` (`state`: default / selected / correct / wrong), `Select` (thẻ `<select>` thật, nhận `options`), `Input`, `Badge`, `Modal` (Radix Dialog), `Tabs` (Radix Tabs), `ToastProvider` + `useToast`, `ProgressBar`, `MimiMascot` (`mood`: idle / happy / sad / cheer / sleep) và `MimiBubble`.
- **Chữ nội bộ** của component (aria-label "Đóng", chữ "Đúng"/"Sai" cho trình đọc màn hình) gom ở `components/mimi/labels.ts`; mọi component cho ghi đè bằng prop. Khi frontend có file ngôn ngữ thì chỉ đổi file này.
- **Font:** họ `Mimi Sans` = Nunito (tự host, có dấu tiếng Việt) + Noto Sans cho ký hiệu IPA mà Nunito thiếu (ʃ θ ɪ ʊ ɔ ː ...). Không gọi Google Fonts/bunny. Noto chỉ được tải khi trang có ký tự IPA.
- **Tương phản** (tính trong trang mẫu): `mimi-ink` trên `mimi-pink` = 5,37 : 1 (đạt AA). **Chữ trắng trên hồng chỉ 3,02 : 1, không đạt AA cho chữ thường** nên bị cấm; có test giữ quy tắc này.
- **Màu không phải dấu hiệu duy nhất:** `Tile` đúng có dấu ✓, sai có dấu ✕ và rung; trình đọc màn hình nghe "Đúng"/"Sai".
- **Chuyển động:** tôn trọng `prefers-reduced-motion` và công tắc `<html data-fx="off">`.
- **Test:** `npm test` (Vitest + Testing Library) cho Select, Tile, Button, Modal, Toast, ProgressBar, MimiMascot, hàm tương phản, token; `php artisan test tests/Feature/DesignSystemPageTest.php` cho route.
