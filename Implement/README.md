# Implement: nhật ký công việc đã làm

Ghi lại các mã việc đã làm theo `docs/phases.md`. Mỗi mã việc một nhánh và một PR. Cập nhật lần cuối: 2026-12-04 (P1.11 đã merge).

| Mã việc | Nội dung | Nhánh | PR | Trạng thái |
|---|---|---|---|---|
| [P0.01](P0.01-environment.md) | Môi trường, Laravel 12 + React, Pest, Pint, CI | `feature/P0.01-environment` | #1 | Đã merge |
| [P0.06](P0.06-schema.md) | Schema DB v1 và seeder | `feature/P0.06-schema` | #2 | Đã merge |
| [P0.02](P0.02-design-system.md) | Design system bằng code | `feature/P0.02-design-system` | #3 | Đã merge |
| [P1.01](P1.01-teacher-auth.md) | Tài khoản cô giáo: đăng ký, đăng nhập, quên mật khẩu, xác nhận email | `feature/P1.01-teacher-auth` | #4 | Đã merge |
| [P1.03](P1.03-classrooms.md) | Lớp học tối thiểu (B2–B4), tổng quan của cô (B1), thanh bên cô | `feature/P1.03-classrooms` | #5 | Đã merge |
| [P1.14](P1.14-admin-filament.md) | Admin tối thiểu (Filament, `/admin`): tổng quan, duyệt và sửa từ, hình, giấy phép (I1–I3) | `feature/P1.14-admin-filament` | #6 | Đã merge |
| [P1.06](P1.06-speech.md) | Giọng đọc speechSynthesis: module `speech`, bộ chọn giọng, trang thử `/dev/speech` | `feature/P1.06-speech` | #7 | Đã merge |
| [P1.07](P1.07-game-shell.md) | Khung chạy trò chơi dùng chung (F3, F4 trò N1, F8), ghi attempt chấm ở máy chủ, gửi lại khi mất mạng | `feature/P1.07-game-shell` | #8 | Đã merge |
| [P1.04](P1.04-word-bank.md) | Ngân hàng từ vựng (C1, C2): lọc, tìm, chọn nhiều từ, chi tiết, nghe giọng, nguồn hình; chọn từ dùng lại cho P1.08 | `feature/P1.04-word-bank` | #10 | Đã merge |
| [P1.02](P1.02-landing-onboarding.md) | Trang giới thiệu A1 và làm quen 3 bước A5; chuyển cô chưa làm quen tới `/onboarding` | `feature/P1.02-landing-onboarding` | #11 | Đã merge |
| [P1.05](P1.05-add-word.md) | Cô thêm/sửa từ riêng (C6), tải ảnh (cắt vuông, WebP nhiều cỡ < 200 KB, xử lý trong queue), `Sửa từ này` nhân bản từ chung | `feature/P1.05-add-word` | #12 | Đã merge |
| [P1.09](P1.09-five-games.md) | Năm trò đầu: N1, N2, M1, M6, L1 (mỗi trò một chunk lười, chấm lại ở máy chủ) | `feature/P1.09-five-games` | #13 | Đã merge |
| [P1.08](P1.08-activity-builder.md) | Trình tạo bài không AI: Bài của tôi, D1, chọn từ, D6 (trò, style, cài đặt, giọng, tự lưu), D7 (xem thử bằng khung chạy của bé, xuất bản tạo bản chụp) | `feature/P1.08-activity-builder` | #14 | Đã merge |
| [P1.10](P1.10-visual-styles.md) | Hai visual style (Mimi, Rừng xanh) bằng bộ token + cảnh nền SVG; chip "Phong cách" ở F3, F3b bé chọn style, nhớ theo tên bé; D6 xem màn chơi mẫu | `feature/P1.10-visual-styles` | #15 | Đã merge |
| [P1.11](P1.11-assignments.md) | Giao bài và link lớp: E1 giao bài (lớp, hạn, giọng, tùy chọn), E2 link + tin nhắn Zalo + bé đã chơi, E3 danh sách (tab, thu hồi); token 48 ký tự, hết hạn cuối ngày, thu hồi, giới hạn tốc độ và chống dò token, mọi lỗi token cùng một trang F2, thẻ Open Graph | `feature/P1.11-assignments` | #16 | Đã merge |

## Việc còn mở và chưa kiểm được (tổng hợp)

- Toàn chưa so ảnh chụp `docs/screenshots/` với canvas A–E và J1.
- Chưa thử trên máy thật, Safari iOS, trình duyệt trong Zalo (P0.03 đã dời sang P1.17).
- `npm run dev` đang chạy từ trước báo 500 với trang `/design-system`; bản build chạy bình thường. Cần khởi động lại `npm run dev`.
- `npm audit` báo 25 lỗ hổng từ lockfile của starter kit; chưa sửa, để PR riêng.
- Màn cài đặt (settings/*), confirm-password của starter kit còn tiếng Anh (màn H); khung thanh bên của chúng đã tiếng Việt từ P1.03. Đăng nhập, đăng ký, quên/đặt lại mật khẩu, xác nhận email đã làm ở P1.01.
- P1.03: `Xem kết quả` còn trỏ trang "Sắp có" (E4, P1.13); `Giao bài mới` (E1) và tab "Link của lớp" đã nối ở P1.11; "Hạn mức tháng này" giữ chỗ (P3). Cần Toàn xem các chỗ `[Suy ra]` trong `P1.03-classrooms.md` (nhất là nút Sửa lớp, Xóa lớp).
- P1.14: chưa có nút Tạo giọng đọc ở I3 (chờ nhà cung cấp TTS, P2.04); admin chỉ quản lý từ chung; chưa so giao diện với canvas I1–I3; sau khi lấy code về cần `composer install` và `php artisan migrate`. Chi tiết `P1.14-admin-filament.md`.
- P1.06: chưa thử tiếng thật trên iPhone/Safari iOS, trình duyệt Zalo, Android (P1.17); cần nối bộ chọn giọng vào D6/E1/H1 ở các mã sau; thêm mức "Vừa" vào enum `SpeechRate`. Chi tiết `P1.06-speech.md`.
- P1.07: chưa kiểm tiếng thật/đo tải trên máy yếu và 4G thật, iPhone, Zalo (P1.17); `/play/{token}` chưa có chọn tên bé (F1) và link hết hạn (F2) nên chưa ghi attempt nếu chưa có bé trong session (P1.12); F8 chưa có sticker, `Về bản đồ`, cổng phụ huynh; N1 có tiếng buzz theo F4 nhưng `games.md` ghi "không có tiếng báo lỗi" (Toàn chốt). Cần `php artisan migrate`. Chi tiết `P1.07-game-shell.md`.
- P1.04: chưa nghe tiếng thật trên iPhone/Safari iOS, Zalo, Android (P1.17); `Soạn bài từ các từ đã chọn` đã nối D1 ở P1.08; `Thêm từ mới`, `Nhập từ file mẫu`, `Sửa từ này` là nút tắt "Sắp có"; chưa có `Báo hình` (I4) và `Ghi âm lại` (C9); `Giọng đọc` ở C1 là giọng nghe thử chứ không lọc dữ liệu (Toàn xem). Cần `php artisan db:seed --class=WordSeeder` để có unit mẫu. Chi tiết `P1.04-word-bank.md`.
- P1.02: cần `php artisan migrate` (2 cột mới ở `users`); `Tạo bài đầu tiên`, `Xem bé chơi thử` còn trỏ trang "Sắp có" (P1.08, P1.12); chân trang A1 là chữ giữ chỗ (H3); chưa có ảnh `og:image`; chưa thử Safari iOS/Zalo (P1.17). Chi tiết `P1.02-landing-onboarding.md`.
- P1.05: cần `php artisan migrate`, `php artisan db:seed --class=WordSeeder` (thêm 5 chủ đề) và **chạy queue worker bằng đúng user sở hữu `storage/`** (`sudo -u www-data php artisan queue:work`; khác user thì từ báo "Xử lý ảnh lỗi"); chỉnh `upload_max_filesize`/`post_max_size` của Apache nếu muốn nhận ảnh gốc lớn; giọng ở C6 chỉ để nghe thử, chưa lưu theo từ; `Báo hình`, gửi kho chung, tìm ảnh (C7), nhập file (C8), ghi âm (C9) chưa làm. Chi tiết `P1.05-add-word.md`.
- P1.09: Playwright chưa chạy qua (Toàn tự test trên trình duyệt theo nguyên tắc mới ở `CLAUDE.md`); chưa chụp ảnh `docs/screenshots/p1-09-*`; chưa đo tải 4G và chưa kiểm màu ô chọn của M1; L1 là suy đoán (EN → VI, chữ); N2 không chấm; một lượt e2e dừng ở màn F3, cần Toàn thử `Bắt đầu chơi` ở 390px; chưa thử máy thật, Zalo (P1.17). Chi tiết `P1.09-five-games.md`.
- P1.08: Playwright chưa chạy (Toàn tự thử D1 → D6 → D7 theo mục "Toàn cần tự kiểm" trong `P1.08-activity-builder.md`); đã chụp ảnh 390px/1440px (`docs/screenshots/p1-08-*`) và dựng lại D1, D6, D7 theo canvas, chưa so từng điểm ảnh; còn 6 chỗ lệch canvas chờ Toàn đồng ý (bảng "Đối chiếu canvas" trong nhật ký); chưa thử máy thật, Zalo (P1.17); `2. Chỉnh sửa` (D5), `Làm phiếu bài tập A4` (D8), `Giới hạn thời gian`, `Hiện lời giải`, 7 style còn lại là "Sắp có"; style Rừng xanh đã đổi giao diện màn chơi ở P1.10; `Giao bài cho lớp` đã nối E1 ở P1.11; chưa có xóa/nhân bản bài. Không cần migration mới.
- P1.10: Playwright chưa chạy (Toàn tự thử theo mục "Toàn cần tự kiểm" trong `P1.10-visual-styles.md`); đã chụp ảnh 390px/1440px (`docs/screenshots/p1-10-*`), chưa so từng điểm ảnh; Mimi giữ bo 28–32px của canvas F4 thay vì `12px` của bảng K (Toàn xác nhận); chưa thử máy yếu/Zalo (P1.17); K2–K8 ở P2.09; cờ chọn style ở lần giao (E1) đã làm ở P1.11. Không cần migration mới.
- P1.11: Playwright chưa chạy (Toàn tự kiểm theo mục "Toàn cần tự kiểm" trong `P1.11-assignments.md`); cần `php artisan migrate` (cột `assignments.kid_can_pick_style`); đã chụp ảnh 390px/1440px (`docs/screenshots/p1-11-*`), chưa so từng điểm ảnh; 7 chỗ lệch canvas chờ Toàn đồng ý (bảng "Đối chiếu canvas" trong nhật ký, nhất là khối Giọng đọc ở E1 và ô ngày thật); chưa thử dán vào Zalo thật và xem trước link (cần HTTPS công khai, P1.16/P1.17); `Kết quả` (E4) là trang "Sắp có" tới P1.13; F2 mới là bản chữ tối thiểu (P1.12 làm đủ); hạn mức link đang mở = 10 là hằng số tạm (H2 chưa có); `og/play.png` do mình vẽ, chờ ảnh thật.
- Chưa làm: P0.03 (dời), P0.04, P0.05, P0.07, P0.08, rồi Phase 1 (P1.12 trở đi).
