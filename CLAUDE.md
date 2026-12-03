# Mimi Learn

Web SaaS cho **cô giáo** tự tạo trò chơi và phiếu bài tập in tiếng Anh cho bé **2–10 tuổi** (3 nhóm: 2–4, 5–7, 8–10). Người làm: Toàn (PHP Team Lead). **Trả lời, comment giải thích, tài liệu và nội dung giao diện bằng TIẾNG VIỆT.** Tên biến, bảng, class, commit message dùng tiếng Anh.

## Stack
- Laravel 12, PHP 8.2+ (khuyên 8.3), Pest để test
- Inertia.js + React (Laravel React starter kit) + Tailwind, TypeScript
- MySQL 8; Redis khi cần queue/cache (Phase 1 có thể dùng `database` driver)
- Admin: Filament 3 ở `/admin` (làm ở P1.14), tách hẳn khỏi trang cô giáo
- Chạy local: Apache trỏ DocumentRoot vào `public/`, Vite dev server cho frontend (`npm run dev`)
- Repo ở GitHub. CI (GitHub Actions) chạy lint + test trên mỗi PR.

## Quyết định ĐÃ CHỐT (không đề xuất lại trừ khi Toàn yêu cầu)
1. **Cách dùng:** phụ huynh mở link lớp cô gửi trong nhóm Zalo → chọn tên bé → đưa điện thoại/laptop cho bé. Màn của bé và phụ huynh phải chạy tốt trên cả điện thoại (390px) và laptop (1440px), một bản responsive.
2. **Một nội dung, nhiều trò chơi** (kiểu Wordwall): mỗi bộ từ có một chuỗi trò chơi, đổi trò bằng một chạm.
3. **Ngân hàng từ vựng chung:** mỗi từ có ảnh, âm thanh, IPA, nghĩa tiếng Việt, loại từ. Cô tự thêm từ: thủ công, nhập từ file mẫu, tìm ảnh realtime từ thư viện ảnh bên thứ ba (hai cách sau thuộc Phase 2).
4. **Giọng đọc:** Anh–Anh hoặc Anh–Mỹ, nam hoặc nữ, tốc độ đọc, cô tự ghi âm. Phase 1 dùng `speechSynthesis` của trình duyệt, có dự phòng khi máy không có giọng (báo nhẹ, không treo). Ghi âm là phần sau.
5. **Tạo bài KHÔNG bắt buộc dùng AI.** AI là tùy chọn ở Phase 4.
6. **Miễn phí giai đoạn đầu, có hạn mức.**
7. **Trang Admin (quản trị hệ thống) và trang tạo bài (cô giáo) là hai trang khác nhau**, vai trò khác nhau.
8. **HOÃN sang phiên bản sau:** chế độ lớp học trên TV và phòng realtime. Không viết code, route hay bảng cho hai thứ này.

## Tài liệu và spec (đọc trước khi làm)

Mọi tài liệu và spec nằm trong thư mục `docs/` (Markdown, tiếng Việt) là nguồn sự thật về chữ và hành vi. Riêng HÌNH ẢNH thì canvas thiết kế là chuẩn (xem mục "Bám sát design" bên dưới). Nếu phiên có công cụ artifact (`mcp__claude-artifacts__*`) thì đọc được link claude.ai; không có công cụ đó thì mới dùng `docs/` thay và phải nói rõ là chưa đối chiếu canvas.

- `docs/README.md` — mục lục và cách dùng
- `docs/decisions-and-gaps.md` — chỗ các nguồn lệch nhau và việc còn mở. Nếu vướng chỗ ghi “hỏi Toàn”: DỪNG và hỏi
- `docs/prd.md` — sản phẩm, luồng, nội dung, âm thanh, ảnh, chi phí, rủi ro
- `docs/phases.md` — mã việc P0.xx…P5.xx, công, “Xong khi”, phụ thuộc. Làm đúng mã việc, không mở rộng
- `docs/games.md` — 16 trò chơi theo nhóm tuổi, phiếu in, giọng đọc
- `docs/data-model.md` — bảng DB và 3 nguyên tắc kiến trúc (`docs/schema.md` do P0.06 tạo là bản thật)
- `docs/design-system.md` — màu, chữ, nút 3D, Mimi, animation, 8 visual style
- `docs/screens/README.md` + `docs/screens/<trang>.md` — spec từng màn A–K
- `PROMPTS.md` (ở gốc repo) — prompt mẫu cho từng mã việc đầu tiên (P0.01, P0.06, P0.02, P1.01)

Quy trình mỗi mã việc: (1) đọc mã việc trong `docs/phases.md`; (2) đọc spec các màn nó nêu trong `docs/screens/`; (3) đọc `games.md`, `data-model.md`, `design-system.md` phần liên quan; (4) nêu ngắn kế hoạch rồi làm.

**Cách nhanh: gõ `/task <mã>` (ví dụ `/task P1.03`).** Lệnh `.claude/commands/task.md` tự đọc mục mã đó trong `PROMPTS.md`, spec trong `docs/`, làm đúng phần "Việc cần làm", kiểm theo "Xong khi" và ghi nhật ký vào `Implement/`. Mã là việc của người (nội dung, pháp lý, test thiết bị thật) thì dừng và nói rõ. Mã kế tiếp xem bảng "Làm tiếp theo" ở đầu `PROMPTS.md`.

Quy ước: `[Suy ra]` trong docs = đề xuất tự suy ra, được đổi. Chữ hiển thị lấy nguyên văn từ spec. Chế độ TV (nhóm G, `docs/screens/g-…`) và phòng realtime đã HOÃN: không viết code, route, bảng. Khi sửa hành vi một màn, sửa file spec tương ứng trong cùng PR.

## Thương hiệu / giao diện
- Hồng `#dc71a5`, xanh ngọc `#64bbb8`. Chữ đặt trên nền hồng dùng tím đậm `#3D0F26` (đủ tương phản).
- Đúng = xanh ngọc, sai = đỏ. Bo góc lớn; nút và ô có bóng 3D cho đáng yêu.
- Linh vật **Mimi** (mèo hồng) xuất hiện ở phản hồi đúng/sai, tiến độ, màn hoàn thành.
- Dropdown phải là `<select>` thật, đủ các lựa chọn.
- Khai báo màu thành token Tailwind (`mimi-pink`, `mimi-teal`, `mimi-ink`), không gõ mã hex rải rác.
- Canvas thiết kế là chuẩn: https://claude.ai/artifact/D3uAe1gULUHHkXu8bfxDGA (trang A–J). Kế hoạch phase: https://claude.ai/artifact/9EFmZhEYGUNZGZ7JVfVfB6. Làm đúng mã việc (P0.xx, P1.xx) và tiêu chí "Xong khi" trong kế hoạch. Đọc canvas bằng công cụ artifact (xem "Bám sát design"); chỉ khi không có công cụ đó mới đọc `docs/` thay.

## Bám sát design (BẮT BUỘC)

Canvas thiết kế (https://claude.ai/artifact/D3uAe1gULUHHkXu8bfxDGA, slug `61954ccd-4735-4483-898a-3fbc2c4ac917`) là chuẩn về giao diện. Spec trong `docs/screens/` mô tả chữ và hành vi, nhưng KHÔNG thay được canvas: bố cục, thứ tự, icon, kích thước, màu, bóng 3D, độ bo góc, thẻ nào có dòng mô tả nào đều lấy từ canvas.

1. **Trước khi làm một màn, ĐỌC artboard của màn đó trong canvas** (`list_files` rồi `read_file` file `project/<mã>-<tên>.dc.html`, ví dụ `project/D6-ChonTroChoi.dc.html`; tên file xem `docs/screens/README.md` hoặc `canvas.json`). Đọc cả các artboard khác mà màn đó dẫn tới nếu cần (ví dụ K1–K8 cho style). Không đọc được canvas thì DỪNG và hỏi Toàn, không tự đoán.
2. **Làm giống canvas.** Cùng bố cục (số cột, cột nào chứa khối nào), cùng thứ tự thẻ và nút, cùng icon, cùng chữ nguyên văn, cùng thứ bậc cỡ chữ, màu, viền, bo góc, bóng. Dùng token Tailwind và component `components/mimi` khi chúng cho ra đúng hình của canvas; nếu component chưa đủ thì mở rộng component, không bỏ chi tiết của canvas.
3. **Mọi chỗ lệch canvas phải được nêu rõ và được Toàn đồng ý TRƯỚC khi làm.** Lệch do spec dặn khác canvas, do tính năng chưa có (ghi "Sắp có"), hay do mâu thuẫn với "Quyết định đã chốt" (ví dụ dropdown phải là `<select>` thật) đều phải liệt kê: canvas vẽ gì, mình làm gì, vì sao. Không tự cho là "spec cho phép" rồi lặng lẽ làm khác.
4. **Báo cáo xong một màn phải có bảng đối chiếu canvas** (từng khối: giống / lệch kèm lý do) và ảnh chụp ở 390px và 1440px vào `docs/screenshots/` để Toàn so. Không viết "bám design" khi chưa đọc artboard và chưa chụp ảnh. Nếu chưa chụp được ảnh thì ghi rõ "chưa đối chiếu bằng mắt".
5. **Canvas chỉ vẽ cỡ 1280px** (một số màn có bản điện thoại, ví dụ F*L). Với cỡ không có trong canvas (390px), giữ nguyên các khối và thứ tự, chỉ xếp lại cột; ghi chú đó là suy ra.
6. **Khi sửa hành vi một màn thì cập nhật cả spec trong `docs/`; khi canvas và spec mâu thuẫn nhau thì hỏi Toàn**, đừng chọn một bên.

## Kiến trúc: 3 nguyên tắc giữ từ đầu (sửa sau rất tốn)
1. **Bé không có tài khoản.** Link lớp mang token ngẫu nhiên, có hạn, thu hồi được, có giới hạn tốc độ. Bé chỉ chọn tên trong danh sách, không nhập tự do.
2. **Khi publish bài, lưu bản chụp cố định** (`activity_snapshots`). Kết quả của bé (`attempts`) trỏ vào bản chụp, không trỏ vào bài đang sửa.
3. **Mọi ảnh và âm thanh gắn giấy phép** (`asset_licenses`) ngay khi vào kho: tác giả, nguồn, loại giấy phép, URL.

Cấu trúc gợi ý: trang cô giáo là Inertia pages; game của bé ở route `/play/{token}`, bundle React riêng, mỗi trò một chunk (lazy), chỉ dùng CSS/SVG/Web Audio, chưa dùng engine game nặng (máy yếu, trình duyệt trong Zalo).

## Bảo mật dữ liệu trẻ em (bắt buộc)
- Chỉ lưu **tên gọi/biệt danh** của bé. KHÔNG lưu họ tên đầy đủ, ngày sinh, ảnh bé, địa chỉ, SĐT, vị trí.
- Không đưa tên bé vào URL, log, Sentry, sự kiện đo lường; dùng id nội bộ.
- Xóa bé phải xóa kết quả của bé (kể cả bản sao lưu theo chính sách ở P0.05).
- Không script quảng cáo/theo dõi bên thứ ba trên màn của bé.
- Mọi route của cô phải có policy: cô chỉ thấy lớp, bài, bé của mình. Admin dùng guard/vai trò riêng.
- Không commit `.env`, khóa API, dữ liệu thật. Seeder chỉ dùng dữ liệu demo.

## Quy ước code
- PHP: PSR-12, `declare(strict_types=1)`, chạy `vendor/bin/pint` trước khi commit. Controller mỏng, logic vào Action/Service class; validate bằng FormRequest; phân quyền bằng Policy.
- DB: migration có `down()`; khóa ngoại và index rõ ràng; bảng số nhiều snake_case; không sửa migration đã merge, thêm migration mới.
- React/TS: component hàm, không `any`; lint bằng `npm run lint`, kiểu bằng `npm run types` (hoặc script tương đương của starter kit).
- Văn bản hiển thị cho người dùng nằm trong file ngôn ngữ (mặc định tiếng Việt), không rải chuỗi cứng khắp component.
- Test: Pest cho backend, Playwright cho luồng chính (P1.17). Việc nào có "Xong khi" thì viết test chứng minh.
- Git: nhánh `feature/P1.01-teacher-auth`; commit nhỏ, thông điệp dạng `P1.01: thêm đăng ký cô giáo`; mỗi mã việc một PR.
- Ảnh vào kho: xử lý ra WebP nhiều cỡ, mỗi ảnh dưới 200KB.

## Cách làm việc với Toàn
- Trước khi làm, đọc mã việc và tiêu chí "Xong khi"; nêu ngắn kế hoạch rồi làm. Không mở rộng phạm vi sang mã việc khác.
- Nếu thay đổi mâu thuẫn mục "Quyết định đã chốt", dừng lại và hỏi.
- Sau khi xong, báo: đã làm gì, chạy lệnh nào để kiểm, test nào pass, còn thiếu gì. Không nói "xong" khi chưa chạy test.
- **Tạm thời KHÔNG tự chạy hoặc sửa test Playwright (e2e).** Toàn tự test trên trình duyệt. Claude vẫn viết và chạy Pest, Vitest, `composer check`, `npm run lint`, `npm run types`, `npm run build`. Khi báo cáo, ghi rõ "Playwright: chưa chạy, Toàn tự kiểm" và liệt kê phần "Xong khi" nào cần đo bằng trình duyệt (kích thước 390px/1440px, 4G, ảnh chụp) vào mục "Toàn cần tự kiểm". Không dùng việc chờ Playwright để kéo dài một mã việc. (Nguyên tắc tạm thời, Toàn sẽ báo khi bỏ.)
- Máy Toàn: Ubuntu, Apache2 (user www-data), PHP 8.x. Nhớ Apache và CLI có thể dùng hai bản PHP khác nhau; chú ý quyền ghi `storage/` và `bootstrap/cache/`.
