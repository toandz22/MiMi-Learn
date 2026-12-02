# Prompt dán vào Claude Code

Thứ tự: **P0.01 → P0.06 → P0.02 → P1.01**. (P0.06 và P0.02 đều chỉ cần P0.01, làm cái nào trước cũng được; P1.01 cần P0.06.)
Mở Claude Code ở thư mục gốc dự án, bảo đảm `CLAUDE.md` đã nằm ở đó, rồi dán từng prompt. Mỗi mã việc một nhánh, một PR.

---

## P0.01 Dựng môi trường và dự án Laravel 12 + React

```
Làm mã việc P0.01 trong kế hoạch phase của Mimi Learn. Đọc CLAUDE.md trước.

Bối cảnh: máy tôi là Ubuntu, chạy Apache2 (user www-data), PHP 8.x (hãy kiểm bản chính xác bằng `php -v` và `apache2ctl -M`, Apache và CLI có thể khác bản), repo ở GitHub (dùng `gh` nếu đã cài).

Việc cần làm:
1. Kiểm tra máy có PHP 8.2 trở lên (8.3 càng tốt), Composer, Node 20+, MySQL 8; thiếu cái nào thì chỉ cách cài, đừng tự cài.
2. Tạo dự án Laravel 12 với React starter kit (Inertia) trong thư mục hiện tại (hoặc thư mục con nếu tôi nói). Dùng TypeScript. Đặt APP_NAME="Mimi Learn", locale vi, timezone Asia/Ho_Chi_Minh.
3. Cấu hình .env.example cho MySQL (DB mimi_learn, utf8mb4), queue và session dùng driver `database`. Tạo .gitignore đúng.
4. Viết vhost Apache2 cho Ubuntu (sites-available, a2ensite, a2enmod rewrite, hosts, quyền www-data cho storage và bootstrap/cache). Trong thư mục này đã có README.md mẫu của tôi, hãy đối chiếu và sửa cho khớp thực tế máy.
5. Cài Pest và Pint. Thêm script kiểm tra: lint, types, test.
6. Thêm CI GitHub Actions (`.github/workflows/ci.yml`, chạy trên push và pull_request): cài phụ thuộc, chạy Pint, lint, types, Pest, build frontend. Dùng dịch vụ MySQL 8 hoặc SQLite cho test, chọn cái đơn giản hơn và nói lý do.

Không làm: giao diện, bảng dữ liệu riêng, Filament, bất cứ tính năng nào của Phase 1.

Xong khi (tôi sẽ tự kiểm):
- mở http://localhost (hoặc tên miền ảo) thấy trang Laravel
- `npm run dev` chạy không lỗi
- `php artisan test` xanh
- pipeline CI xanh trên PR
Cuối cùng liệt kê lệnh tôi cần chạy để kiểm và những gì bạn chưa kiểm được trên máy tôi.
```

---

## P0.06 Schema DB v1 và seeder

```
Làm mã việc P0.06: schema DB v1 và seeder. Đọc CLAUDE.md, đặc biệt 3 nguyên tắc kiến trúc và phần bảo mật dữ liệu trẻ em. Nếu có PRD mục 8, tôi sẽ dán vào; nếu chưa có, đề xuất theo danh sách dưới và nêu giả định.

Tạo migration, Eloquent model, factory cho:
- Từ vựng: words (từ, nghĩa tiếng Việt, IPA, loại từ, nhóm tuổi 2–4/5–7/8–10, chủ đề, unit, trạng thái duyệt, người tạo hoặc null nếu là từ chung), topics, units
- Media và giấy phép: media_assets (ảnh/âm thanh, đường dẫn, kích thước, loại), asset_licenses (tác giả, nguồn, loại giấy phép, URL, bắt buộc ghi nguồn) — mọi media_asset phải có license
- Bài: activities (một bộ từ + chuỗi trò chơi + cài đặt giọng/style), activity_words, activity_snapshots (bản chụp JSON cố định khi publish)
- Lớp và bé: classrooms, students (CHỈ tên gọi/biệt danh, thuộc một lớp), assignments (bài giao cho lớp: hạn, giọng, token link, thời điểm thu hồi)
- Kết quả: attempts (trỏ tới activity_snapshot và student, không trỏ activity), attempt_answers (theo từng từ)
- Hạn mức: usage_counters
- Giữ bảng users của starter kit, thêm cột/bảng vai trò: teacher, admin

Yêu cầu:
- Khóa ngoại, index (token link phải unique + index), onDelete hợp lý (xóa student thì xóa attempts của bé).
- Mỗi migration có down().
- Seeder `DemoSeeder`: 1 admin, 1 cô giáo, 1 lớp, 10 bé biệt danh, và `WordSeeder` đổ 100 từ mẫu trong 5 chủ đề (animals, colors, family, food, school), có ảnh placeholder và license mẫu. Dùng dữ liệu giả, không dùng ảnh thật chưa rõ giấy phép.
- Test Pest: migration chạy sạch từ đầu (`migrate:fresh --seed`), xóa bé xóa kết quả, không tạo được media_asset thiếu license, attempt trỏ đúng snapshot.
- Viết `docs/schema.md` (tiếng Việt): sơ đồ bảng ngắn và lý do cho 3 nguyên tắc.

Không làm: controller, giao diện, API.

Xong khi: `php artisan migrate:fresh --seed` chạy sạch, đổ được 100 từ, test pass. Báo lại các giả định bạn tự đặt để tôi duyệt.
```

---

## P0.02 Design system bằng code (React + Tailwind)

```
Làm mã việc P0.02: design system bằng code. Đọc CLAUDE.md phần thương hiệu. Canvas thiết kế chuẩn: https://claude.ai/artifact/D3uAe1gULUHHkXu8bfxDGA (các trang A–E và J1). Nếu bạn không mở được canvas, hỏi tôi ảnh chụp thay vì đoán.

Việc cần làm:
1. Token Tailwind: mimi-pink #dc71a5, mimi-teal #64bbb8, mimi-ink #3D0F26 (chữ trên nền hồng), đỏ cho trạng thái sai, thang xám, bán kính bo góc lớn, bóng 3D. Dùng font hỗ trợ tiếng Việt và IPA.
2. Component React (TypeScript) trong `resources/js/components/mimi/`: Button (primary hồng, secondary xanh ngọc, nhấn xuống có hiệu ứng 3D), Card, Tile (ô đáp án, trạng thái: mặc định, chọn, đúng = xanh ngọc, sai = đỏ), Select (là thẻ `<select>` thật, đủ option, style đẹp), Input, Badge, Modal, Tabs, Toast, ProgressBar, MimiMascot (placeholder SVG mèo hồng, vài biểu cảm: vui, buồn, cổ vũ).
3. Trang mẫu `/design-system` (chỉ hiện khi môi trường local) hiển thị đủ component và trạng thái, chạy tốt ở 390px và 1440px.
4. Kiểm tra tương phản: chữ trên nền hồng phải dùng mimi-ink; ghi tỉ lệ tương phản vào trang mẫu.
5. Test: Pest hoặc Vitest cho vài component quan trọng (Select đủ option, Tile đổi trạng thái).

Không làm: màn nghiệp vụ nào (đăng nhập, lớp, bài…).

Xong khi: trang mẫu hiển thị đủ component, khớp canvas; lint và types sạch. Chụp ảnh trang mẫu ở 2 kích thước để tôi so với canvas, và liệt kê chỗ nào bạn đoán vì canvas không đủ thông tin.
```

---

## P1.01 Tài khoản cô giáo

Chỉ làm sau khi P0.06 đã merge (cần P0.06). Nên dùng thêm P0.02 nếu đã xong.

```
Làm mã việc P1.01: tài khoản cô giáo. Đọc CLAUDE.md. Màn tham chiếu trên canvas: A2 (đăng ký), A3 (đăng nhập), A4 (quên/đặt lại mật khẩu).

Việc cần làm:
1. Dùng phần xác thực có sẵn của React starter kit, không viết lại từ đầu: đăng ký, đăng nhập, quên mật khẩu, đặt lại mật khẩu, xác nhận email. Gắn vai trò `teacher` cho người đăng ký tại trang này.
2. Dựng lại giao diện 3 màn A2, A3, A4 bằng component design system (P0.02) và thương hiệu Mimi; toàn bộ chữ tiếng Việt (file ngôn ngữ). Chạy tốt ở 390px và 1440px.
3. Chặn tài khoản chưa xác nhận email vào khu vực của cô (middleware `verified`). Có nút gửi lại email xác nhận.
4. Rate limit đăng nhập và quên mật khẩu. Thông báo lỗi không lộ email có tồn tại hay không.
5. Email local gửi qua log hoặc Mailpit/MailHog; nói rõ cách xem email khi thử.
6. Admin (vai trò riêng) KHÔNG đăng ký ở trang này; tài khoản admin tạo bằng seeder/lệnh artisan.
7. Test Pest: đăng ký, xác nhận email, đăng nhập sai/đúng, đặt lại mật khẩu bằng email, rate limit, cô chưa xác nhận bị chặn.

Không làm: lớp học, trang giới thiệu (P1.02), tổng quan cô (P1.03).

Xong khi: cô đăng ký, vào được, đặt lại mật khẩu bằng email; test pass. Hướng dẫn tôi từng bước tự thử trên localhost.
```

---

## Cách dùng gọn
- Mỗi prompt xong, bảo Claude Code: "Tóm tắt thay đổi, liệt kê lệnh để tôi kiểm và đối chiếu từng dòng 'Xong khi'".
- Ra khỏi phiên: commit, đẩy nhánh lên GitHub, mở PR, chờ CI xanh rồi merge.
- Mã việc kế tiếp sau P1.01 theo kế hoạch: P1.02 (trang giới thiệu), P1.03 (lớp, cần P1.01), P1.04 (ngân hàng từ, cần P0.07 100 từ đầu), P1.07 (khung chạy game, cần P0.02).
