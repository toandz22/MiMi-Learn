# Prompt dán vào Claude Code

## Cách dùng nhanh (chỉ cần nhắn mã)

Mở Claude Code ở thư mục gốc dự án rồi gõ:

```
/task P1.03
```

Lệnh `/task <mã>` (file `.claude/commands/task.md`) bảo Claude Code tự đọc mục của mã đó trong file này, đọc spec trong `docs/`, làm đúng phần "Việc cần làm", không làm phần "Không làm", kiểm theo "Xong khi", ghi nhật ký vào `Implement/` rồi tóm tắt. Mã nào là việc của người (P0.04, P0.05, P0.07, P1.18, P1.19…) thì Claude nói rõ và dừng. Không cần dán prompt thủ công nữa; muốn dán tay thì copy khối trong mục tương ứng bên dưới.

Quy tắc: mỗi mã việc một nhánh, một PR. Sau khi xong, bảo Claude Code: "Tóm tắt thay đổi, liệt kê lệnh để tôi kiểm và đối chiếu từng dòng 'Xong khi'". Ra khỏi phiên: commit, đẩy nhánh, mở PR, chờ CI xanh rồi merge, rồi cập nhật cột Trạng thái dưới đây.

## Làm tiếp theo

**Mã kế tiếp: chưa có.** Phase 1 còn P1.16 và P1.17 nhưng Toàn tạm hoãn (2026-12-04: bỏ qua việc đưa lên HTTPS và test Zalo thật). Làm từ trên xuống; mã nào cần có trước thì chờ nó xong.

| Thứ tự | Mã | Việc | Cần có trước | Trạng thái |
|---|---|---|---|---|
| — | P0.01 | Môi trường, Laravel + React, CI | — | Đã merge |
| — | P0.06 | Schema DB v1 và seeder | — | Đã merge |
| — | P0.02 | Design system bằng code | — | Đã merge |
| — | P1.01 | Tài khoản cô giáo | — | Đã merge |
| 1 | P1.03 | Lớp học tối thiểu và tổng quan của cô | P1.01 | Đã merge |
| 2 | P1.14 | Admin tối thiểu (Filament) | P0.06 | Đã merge |
| 3 | P1.06 | Giọng đọc speechSynthesis | P0.01 | Đã merge |
| 4 | P1.07 | Khung chạy trò chơi dùng chung | P0.02 | Đã merge |
| 5 | P1.04 | Ngân hàng từ vựng | P0.06 (100 từ thật: xem lưu ý) | Đã merge |
| 6 | P1.02 | Trang giới thiệu và làm quen 3 bước | P0.02, nên sau P1.03 | Đã merge |
| 7 | P1.05 | Cô thêm từ thủ công và tải ảnh | P1.04 | Đã merge |
| 8 | P1.09 | Năm trò đầu | P1.07 | Đã merge |
| 9 | P1.08 | Trình tạo bài không AI | P1.04, P1.07 | Đã merge (#14) |
| 10 | P1.10 | Hai visual style | P1.07 (chốt hướng J) | Đã merge (#15) |
| 11 | P1.11 | Giao bài và link lớp | P1.03, P1.08 | Đã merge (#16) |
| 12 | P1.12 | Phụ huynh và bé chơi (responsive) | P1.07, P1.09, P1.11 | Đã merge (#17) |
| 13 | P1.13 | Kết quả cho cô | P1.12 | Đã merge |
| 14 | P1.15 | Đo lường và log lỗi âm thanh | P0.08 | Đã merge |
| 15 | P1.16 | HTTPS tunnel để thử điện thoại (Toàn cài) | P0.01 | Tạm hoãn (Toàn quyết định, 2026-12-04) |
| 16 | P1.17 | Kiểm thử (Toàn thử Zalo thật) | P1.12 | Tạm hoãn (Toàn quyết định, 2026-12-04) |

Trạng thái dùng: `Chưa làm`, `Đang làm`, `Chờ merge`, `Đã merge`, `Tạm hoãn`, `Bỏ qua`. Claude Code cập nhật cột này khi chạy `/task`; Toàn sửa tay nếu cần.


Phạm vi Phase 1: lớp tối thiểu, 5 trò (N1, N2, M1, M6, L1), 2 style (Mimi mặc định và Rừng xanh), giọng speechSynthesis, giao bài bằng link Zalo, kết quả, admin tối thiểu. **Không làm**: chế độ TV (G), phòng realtime, AI soạn bài, tìm ảnh ngoài (C7), nhập file (C8), ghi âm (C9), phiếu in A4, thư viện chung, 6 style còn lại.

**Việc KHÔNG dành cho Claude Code (không có prompt):**
- **P0.03 / test Zalo** (nay nằm trong P1.17): thử trên Android và iPhone thật; Claude chỉ viết trang thử.
- **P0.04** chọn nguồn ảnh miễn phí (Toàn chọn), **P0.05** rà soát pháp lý Nghị định 13 (người phụ trách pháp lý).
- **P0.07 và P1.18** chuẩn bị nội dung: 100 từ đầu rồi 300 từ, 12 chủ đề, ảnh có giấy phép, IPA, nghĩa (người làm nội dung). Claude Code chỉ nhập dữ liệu khi bạn đưa file.
- **P1.19** thử với 3–5 cô và ít nhất 10 bé thật: do Toàn tổ chức.

**Lưu ý trước khi bắt đầu:**
- P1.04 cần 100 từ thật (P0.07). Nếu chưa có, cứ làm P1.04 trên 100 từ mẫu của seeder P0.06; khi nội dung xong chỉ thay dữ liệu, không đổi code.
- P1.10: `docs/decisions-and-gaps.md` ghi việc “chọn phong cách giao diện cho bé (J1–J3)” còn mở. P1.10 chỉ làm 2 style nên chốt nhanh hướng cho “Mặc định Mimi” trước khi làm.
- Ở mọi prompt, nếu spec ghi “hỏi Toàn” thì Claude phải dừng và hỏi, không tự đoán.


Mọi prompt dưới đây giả định `CLAUDE.md` và `docs/` đã có ở gốc dự án.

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

## P1.03 Lớp học tối thiểu và tổng quan của cô

```
Làm mã việc P1.03: lớp học tối thiểu và tổng quan của cô. Đọc CLAUDE.md, docs/phases.md mục P1.03, docs/screens/b-tong-quan-va-lop.md (B1–B4), docs/data-model.md.

Bối cảnh: P1.01 đã xong (cô đăng nhập được). Bảng classrooms, students đã có từ P0.06. Quy tắc cứng: bé CHỈ có tên gọi hoặc mã nội bộ, không họ tên đầy đủ, ngày sinh, số điện thoại; bé không có tài khoản.

Việc cần làm:
1. Khung giao diện cô: thanh bên theo docs/screens/README.md (Tổng quan, Lớp học, Bài của tôi, Ngân hàng từ vựng, Giao bài và kết quả, Cài đặt; bỏ "Thư viện chung" vì là Phase 3). Mục chưa có thì trỏ trang "Sắp có". Khối "Hạn mức tháng này" để giữ chỗ.
2. B1 Tổng quan `/dashboard`: lời chào, nút `Tạo bài mới`, 4 thẻ số (đếm thật từ DB), bảng "Bài đang giao", thẻ "Từ các bé hay nhầm". KHÔNG có thẻ chơi bằng TV. Trạng thái trống cho cô mới.
3. B2 Danh sách lớp `/classes` (không có khối "bé tự nhập tên"), B4 Tạo lớp `/classes/create` (tên lớp, nhóm tuổi là select thật, danh sách bé mỗi dòng một bé, xem trước bên phải), B3 Chi tiết lớp `/classes/{id}` (tab Học sinh, Bài đã giao, Link của lớp; sửa và xóa bé).
4. Validate B4: tên lớp bắt buộc, nhóm tuổi chọn 1, dòng ≤ 30 ký tự, tối đa 60 bé/lớp, bỏ dòng trống, tên trùng thì tự thêm mã, CHẶN hoặc nhắc dòng giống số điện thoại hoặc ngày sinh. Mã bé tự sinh A01, A02…
5. Xóa bé phải xác nhận và xóa luôn kết quả của bé.
6. Policy: cô chỉ thấy và sửa lớp của mình.
7. Test Pest: tạo lớp với 10 bé, sửa, xóa; chặn dòng giống số điện thoại; cô A không xem được lớp của cô B; xóa bé xóa kết quả.

Không làm: nhập bé từ file (Phase 2), nhiều lớp nâng cao, lưu trữ lớp, giao bài (P1.11).

Xong khi: cô tạo lớp, thêm 10 bé, sửa và xóa được; bé chỉ có tên gọi, không nhập tự do. Hướng dẫn tôi tự thử.
```

---

## P1.14 Admin tối thiểu (Filament)

```
Làm mã việc P1.14: admin tối thiểu. Đọc CLAUDE.md, docs/phases.md mục P1.14, docs/screens/i-quan-tri.md (I1–I3), docs/data-model.md. Chỉ cần P0.06 (có thể làm sớm, song song với các việc khác).

Quyết định đã chốt: trang Admin dành cho người quản trị hệ thống; trang tạo bài dành cho cô giáo; hai trang khác nhau, cô KHÔNG vào được /admin. Chấp nhận giao diện không giống canvas từng điểm ảnh.

Việc cần làm:
1. Cài Filament 3, panel riêng `/admin`, tách khỏi React/Inertia, guard hoặc kiểm vai trò `admin`. Tài khoản admin tạo bằng seeder hoặc lệnh artisan, không đăng ký ở trang cô.
2. I1 Tổng quan: các thẻ số cần thiết (hình chờ duyệt, từ chưa có giọng Anh–Anh, giáo viên mới); bỏ các thẻ thuộc Phase 3 hoặc để 0 kèm nhãn.
3. I2 Từ vựng: bảng (hình, từ, phiên âm, nghĩa, nhóm tuổi, trạng thái), lọc, tìm, thêm từ chung.
4. I3 Sửa từ: từ, phiên âm, nghĩa, chủ đề (select), nhóm tuổi; thay ảnh; giấy phép là select (CC0, CC BY, …) kèm tác giả, nguồn, URL; `Duyệt và công khai` và `Từ chối hình` (ghi lý do). RÀNG BUỘC: không công khai ảnh thiếu giấy phép rõ ràng.
5. Cô giáo (vai trò teacher) vào /admin phải bị chặn (403 hoặc chuyển hướng).
6. Test Pest: cô không vào được /admin, admin sửa từ, thay ảnh, đổi giấy phép; không duyệt công khai được ảnh thiếu giấy phép.

Không làm: kiểm duyệt bài thư viện, quản lý giáo viên, hạn mức và AI (Phase 3–4).

Xong khi: quản trị viên sửa từ, thay ảnh, đổi giấy phép; cô không vào được trang này.
```

---

## P1.06 Giọng đọc bản đầu (speechSynthesis)

```
Làm mã việc P1.06: giọng đọc bản đầu. Đọc CLAUDE.md, docs/phases.md mục P1.06, docs/screens/d-soan-bai.md (khối giọng đọc ở D6) và f-be-va-phu-huynh-choi.md (F3).

Việc cần làm:
1. Một module TypeScript dùng chung `speech` bọc speechSynthesis: chọn Anh–Anh (en-GB) hoặc Anh–Mỹ (en-US), nam hoặc nữ, tốc độ (Chậm, Vừa, Thường); hàm `speak(text, options)` và `speakSlow`.
2. Phát hiện giọng có sẵn (giọng nạp chậm trên một số trình duyệt, lắng nghe `voiceschanged`); chọn giọng gần nhất khi không có đúng loại (ví dụ máy không có giọng nam); khi hoàn toàn không có giọng thì báo nhẹ bằng chữ tiếng Việt và KHÔNG treo hay ném lỗi.
3. Âm thanh chỉ phát sau thao tác chạm của người dùng; module có hàm mở khóa audio để dùng ở nút "Bắt đầu chơi" (F3).
4. Component chọn giọng (select thật) dùng ở D6 và ở nơi khác: Giọng, Kiểu giọng, Tốc độ, nút `Nghe thử`. Lưu cài đặt giọng vào bài (activity) và cho phép ghi đè khi giao bài.
5. Trang thử `/dev/speech` (chỉ môi trường local) liệt kê giọng tìm thấy và thử đọc "cat", "butterfly".
6. Test Vitest: chọn giọng đúng theo ngôn ngữ và giới tính, dự phòng khi không có giọng, hủy câu đang đọc khi gọi câu mới.

Không làm: ghi âm của cô, dịch vụ đọc chất lượng cao (TTS cloud), tệp âm thanh.

Xong khi: đổi giọng và tốc độ có hiệu lực khi bé chơi; máy không có giọng thì hiện thông báo, không treo. Ghi rõ những gì bạn chưa kiểm được (iPhone, trình duyệt Zalo) để tôi thử ở P1.17.
```

---

## P1.07 Khung chạy trò chơi dùng chung (React)

```
Làm mã việc P1.07: khung chạy trò chơi dùng chung. Đọc CLAUDE.md, docs/phases.md mục P1.07, docs/screens/f-be-va-phu-huynh-choi.md (phần "Khung chạy trò chơi dùng chung", F3, F4, F8), docs/design-system.md (Mimi, animation), docs/data-model.md (attempts). Cần P0.02 và module speech của P1.06.

Bối cảnh: đây là bundle React riêng cho `/play/{token}`, nhẹ, mỗi trò một chunk lazy, chỉ CSS, SVG và Web Audio, không thư viện nặng, không script bên thứ ba. Chạy tốt trên điện thoại yếu và trình duyệt trong Zalo, ở 390px và 1440px (một bản responsive, không hai bản code).

Việc cần làm:
1. Khung `GameShell`: nhận danh sách câu hỏi (từ snapshot), chạy lần lượt từng câu; thanh tiến độ trên cùng (đoạn xong màu xanh ngọc), sao tích lũy có hiệu ứng pop, Mimi và bong bóng thoại, confetti, công tắc Âm thanh và Hiệu ứng, tôn trọng prefers-reduced-motion.
2. Giao diện trò (interface) để mỗi trò chỉ cần hiện một câu và báo kết quả (đúng, sai, số lần thử); khung lo phần còn lại. Làm MỘT trò mẫu (Nghe và chạm, xem F4) để chứng minh khung chạy.
3. Ghi attempt: lưu từng đáp án (attempt_answers) về máy chủ; hàng đợi gửi lại khi mất mạng (lưu tạm trong máy, gửi lại khi có mạng, mất mạng 10 giây vẫn lưu được kết quả); chống gửi trùng. Việc chấm đúng hoặc sai làm ở máy chủ: gói gửi cho client không chứa đáp án đúng trước khi bé trả lời (nếu cần chấm cục bộ để phản hồi tức thì, hãy nêu rõ cách bạn xử lý và hỏi tôi).
4. Tải trước hình và âm thanh của bài; chế độ xem thử không ghi attempt (dùng cho D7).
5. Màn F3 (sẵn sàng chơi) và F8 (hoàn thành) cơ bản dùng khung này; nút "Bắt đầu chơi" mở khóa audio.
6. Test: Vitest cho tiến độ, sao, hàng đợi gửi lại khi offline; Pest cho endpoint ghi attempt (chấm ở server, chống trùng).

Không làm: bốn trò còn lại (P1.09), chọn tên bé và link (P1.12), visual style (P1.10).

Xong khi: một trò mẫu chạy mượt trên máy yếu; mất mạng 10 giây vẫn lưu được kết quả. Cho tôi cách giả lập mất mạng để thử.
```

---

## P1.04 Ngân hàng từ vựng: danh sách, lọc, chi tiết

```
Làm mã việc P1.04: ngân hàng từ vựng cho cô. Đọc CLAUDE.md, docs/phases.md mục P1.04, docs/screens/c-tu-vung-va-thu-vien.md (C1, C2), docs/data-model.md.

Bối cảnh: bảng words, media_assets, asset_licenses đã có từ P0.06; dữ liệu là 100 từ của WordSeeder (nội dung thật do người làm nội dung chuẩn bị ở P0.07, không phải việc của bạn). Từ nhập sẵn bằng seeder và admin; cô chỉ xem và chọn ở bước này.

Việc cần làm:
1. C1 `/words`: lưới thẻ từ (hình, từ, IPA, nghĩa); bộ lọc chủ đề, nhóm tuổi, unit, giọng đọc; ô tìm theo từ hoặc nghĩa; chọn nhiều từ (giữ trong phiên soạn bài); từ đã chọn nổi bật; trạng thái không có kết quả; nhãn khi thiếu hình hoặc giọng. Các bộ lọc là select thật, đủ lựa chọn.
2. C2 `/words/{id}`: hình lớn, từ, IPA, nghĩa, câu ví dụ, chủ đề, tuổi, nút `Nghe giọng Anh–Anh`, `Nghe giọng Anh–Mỹ`, `Nghe chậm` (speechSynthesis en-GB, en-US, rate thấp), khối nguồn hình với giấy phép và ghi nguồn khi cần (CC BY…). Từ chung chỉ xem; nút `Sửa từ này` bỏ qua hoặc để "Sắp có" (nhân bản về "Từ của cô" làm ở P1.05).
3. Chỉ hiện từ kho chung đã duyệt và từ riêng của cô; cô không thấy từ riêng của cô khác (policy).
4. Phân trang hoặc tải dần để 100–300 từ vẫn mượt trên điện thoại; ảnh dùng kích thước nhỏ, lazy load.
5. Nút `Thêm từ mới` trỏ tới C6 (P1.05); `Nhập từ file mẫu` ẩn hoặc "Sắp có" (Phase 2). Trong thanh bước soạn bài (D1), chọn từ từ ngân hàng là bước đầu: chuẩn bị sẵn component chọn từ dùng lại được cho P1.08.
6. Test Pest: lọc kết hợp, tìm kiếm, chọn nhiều, policy từ riêng, ảnh thiếu giấy phép không hiện cho cô.

Không làm: thêm từ thủ công (P1.05), tìm ảnh ngoài, nhập file, ghi âm, thư viện chung.

Xong khi: cô lọc và chọn 10 từ, xem chi tiết có ảnh, IPA, nghĩa, nghe giọng. Báo lại chỗ nào bạn đoán.
```

---

## P1.02 Trang giới thiệu bản gọn và làm quen 3 bước

```
Làm mã việc P1.02: trang giới thiệu bản gọn và làm quen lần đầu 3 bước. Đọc CLAUDE.md, docs/phases.md mục P1.02, docs/screens/a-vao-he-thong.md (A1 và A5).

Bối cảnh: P0.02 (design system) và P1.01 (đăng ký, đăng nhập) đã xong. Nếu P1.03 (lớp) đã merge thì bước 2 của A5 tạo lớp thật; nếu chưa, làm bước 2 để lưu tên lớp tạm và nói rõ chỗ cần nối.

Việc cần làm:
1. Trang `/` (A1): header với liên kết neo, hero, "Soạn một lần, dùng nhiều cách", "Từ bài soạn đến bé chơi" 4 bước, khối "Chơi ở nhà, bé chọn phong cách mình thích" (CHỈ 2 thẻ: Ở nhà và Phong cách; KHÔNG có thẻ "Trên lớp / TV"), CTA, chân trang. Chữ lấy nguyên văn từ spec. Dùng component Mimi.
2. Phần nhắc "AI soạn bài" phải ẩn hoặc ghi "Sắp có", vì AI là Phase 4 và tạo bài không bắt buộc dùng AI.
3. Nút `Xem bé chơi thử`: tạm trỏ tới một trang "Sắp có" (màn chơi demo làm ở P1.12).
4. Trang `/onboarding` (A5) 3 bước: chọn nhóm tuổi (chọn nhiều), tạo lớp đầu tiên (có `Bỏ qua`), xong (nút `Vào trang tổng quan` và `Tạo bài đầu tiên`). Lưu nhóm tuổi ưa thích của cô. Sau đăng ký và xác nhận email, cô chưa làm quen thì chuyển tới đây.
5. Chạy tốt ở 390px và 1440px. Trang công khai phải có tiêu đề, mô tả, thẻ Open Graph.
6. Test Pest: cô mới bị chuyển tới /onboarding, cô đã làm quen vào thẳng dashboard, bỏ qua bước 2 vẫn sang bước 3.

Không làm: tổng quan cô (B1), màn chơi demo, trang Điều khoản/Quyền riêng tư đầy đủ (chỉ để liên kết giữ chỗ).

Xong khi: trang giới thiệu chạy trên điện thoại và laptop; cô mới đi hết 3 bước. Hướng dẫn tôi cách tự thử.
```

---

## P1.05 Cô thêm từ thủ công và tải ảnh lên

```
Làm mã việc P1.05: cô thêm từ thủ công và tải ảnh lên. Đọc CLAUDE.md, docs/phases.md mục P1.05, docs/screens/c-tu-vung-va-thu-vien.md (C6), docs/data-model.md. Cần P1.04 đã xong.

Việc cần làm:
1. C6 `/words/create`: nhóm Từ vựng (từ tiếng Anh, phiên âm, nghĩa, câu ví dụ, chủ đề là select thật đủ lựa chọn, nhóm tuổi, unit); nhóm Hình (khung "Chưa có hình", nút `Tải ảnh lên`, hộp kiểm "Tôi được phép dùng ảnh tải lên này" BẮT BUỘC để lưu; nút `Tìm ảnh miễn phí` ẩn hoặc "Sắp có" vì là Phase 2); nhóm Giọng đọc chỉ phần giọng máy (Anh–Anh hoặc Anh–Mỹ, Nữ hoặc Nam, tốc độ Chậm/Vừa/Thường, `Nghe thử` bằng speechSynthesis; KHÔNG làm ghi âm). Hộp kiểm gửi lên kho chung có thể giữ chỗ.
2. Phase 1: IPA và nghĩa cô tự gõ tay (chưa có nguồn tự điền). Ô `Tự điền` ẩn hoặc báo "Sắp có".
3. Xử lý ảnh trên máy chủ (queue): cắt tỉ lệ vuông, nén, tạo WebP nhiều cỡ, mỗi ảnh dưới 200KB; kiểm loại và dung lượng file tải lên; không tin tên file.
4. Tạo words (owner là cô, riêng tư), media_assets và asset_licenses (giấy phép "cô xác nhận"); thiếu license thì không lưu.
5. Trạng thái: chưa có hình, đã có hình, chưa xác nhận bản quyền (chặn lưu), đang xử lý ảnh. Nghe thử không treo khi máy không có giọng.
6. Nút `Sửa từ này` ở C2 với từ chung: nhân bản về "Từ của cô".
7. Test Pest: lưu thiếu xác nhận bị chặn, ảnh quá lớn được nén dưới 200KB, file không phải ảnh bị từ chối, từ mới xuất hiện trong ngân hàng của cô và không hiện cho cô khác.

Không làm: tìm ảnh ngoài (C7), nhập file (C8), ghi âm (C9), gửi lên kho chung để duyệt.

Xong khi: từ mới có ảnh xuất hiện trong ngân hàng của cô, ảnh dưới 200KB. Hướng dẫn tôi cách thử và cách chạy queue trên máy.
```

---

## P1.09 Năm trò đầu

```
Làm mã việc P1.09: năm trò đầu trên khung P1.07. Đọc CLAUDE.md, docs/phases.md mục P1.09, docs/screens/f-be-va-phu-huynh-choi.md (F4–F7 và bản laptop), docs/games.md (N1, N2, M1, M6, L1). Cần P1.07 đã xong.

Năm trò: Nghe và chạm (N1, F4), Thẻ học từ (N2, F6), Ghép cặp từ và hình (M1, F5), Đúng hay sai (M6, F7), Trắc nghiệm chữ (L1). Luật từng trò lấy nguyên từ spec (đọc từ tự động sau ~0,7s, chạm sai đọc lại từ, gợi ý khi sai ≥ 2 lần, sao theo số lần sai, ghép cặp bằng chạm chứ không kéo thả, Đúng hay sai có thử lại một lần…). Chữ hiển thị lấy nguyên văn spec.

Việc cần làm:
1. Mỗi trò một component lazy trong thư mục games, cắm vào GameShell; dữ liệu câu hỏi sinh từ bộ từ của snapshot (đáp án nhiễu lấy từ cùng bộ từ hoặc cùng chủ đề).
2. Đúng = xanh ngọc, sai = đỏ, chữ trên nền hồng dùng #3D0F26; ô đáp án đạt đích chạm tối thiểu 44px; mọi thứ chạy ở 390px và 1440px.
3. L1 Trắc nghiệm chữ: spec trong canvas chưa có màn riêng, hãy dựng theo khung Nghe và chạm nhưng đáp án là chữ, và NÊU RÕ phần bạn đoán để tôi duyệt.
4. Phản hồi theo tuổi (nhóm 2–4 không có điểm thua) là Phase 2: ở đây chỉ làm luật như spec, ghi chú chỗ sẽ đổi.
5. Mỗi trò hoàn thành trọn một bài rồi ghi attempt qua khung.
6. Test: Vitest cho logic từng trò (đúng/sai/gợi ý/sao), Playwright chạy thử một bài mỗi trò ở khung 390px và 1440px.

Không làm: 11 trò còn lại, style, chọn tên bé hoặc link.

Xong khi: mỗi trò chơi trọn một bài, tải dưới 60 giây trên 4G (đo bằng giả lập 4G), đúng và sai hiển thị như canvas. Liệt kê chỗ khác canvas nếu có.
```

---

## P1.08 Trình tạo bài không AI

```
Làm mã việc P1.08: trình tạo bài không AI. Đọc CLAUDE.md, docs/phases.md mục P1.08, docs/screens/d-soan-bai.md (D1, D6, D7), docs/data-model.md (activities, activity_snapshots). Cần P1.04 và P1.07.

Quyết định đã chốt: tạo bài KHÔNG bắt buộc dùng AI; một bộ từ có nhiều trò (kiểu Wordwall); giọng đọc chọn được.

Việc cần làm:
1. Thanh bước soạn bài (Thoát, tiêu đề, 1. Nội dung, 2. Chỉnh sửa, 3. Đầu ra, 4. Xem thử và giao, trạng thái lưu). Phase 1 rút gọn: chọn từ → chọn trò và cài đặt → xem thử.
2. D1 `/activities/new`: thẻ "Tự chọn từ" là đường chính, đặt đầu, không có nhãn "Gợi ý"; thẻ AI và Thư viện hiện "Sắp có" (không hứa tính năng chưa có). Bước đầu của tự soạn là chọn từ từ ngân hàng (dùng lại component chọn từ ở P1.04).
3. D6 `/activities/{id}/games`: thẻ trò chơi (chọn nhiều, đổi bằng một chạm) cho 5 trò Phase 1: Nghe và chạm, Đúng hay sai, Ghép cặp, Thẻ học từ, Trắc nghiệm chữ; trò không hợp bài thì mờ kèm lý do tiếng Việt (ví dụ Ghép cặp cần từ 3 từ trở lên, Nghe và chạm cần hình và giọng đọc). Khối visual style: select "Style mặc định" và công tắc `Cho bé tự chọn style` (Phase 1 chỉ 2 style). Hộp kiểm cài đặt (trộn thứ tự, giới hạn thời gian, âm thanh, hiện lời giải). Khối giọng đọc dùng component ở P1.06. Mọi dropdown là select thật, đủ lựa chọn.
4. D7 `/activities/{id}/preview`: xem thử bằng CHÍNH khung chạy game của P1.07 ở chế độ không ghi attempt; danh sách kiểm trước khi giao (có hình, có giọng cho cả bộ từ); thiếu thì cảnh báo và liên kết tới từ thiếu; nút `Giao bài cho lớp` (→E1, nối ở P1.11), `Quay lại chỉnh`.
5. Lưu nháp tự động. Khi xuất bản, tạo activity_snapshot (JSON cố định); sửa bài sau đó không đổi snapshot đã giao. Danh sách "Bài của tôi" cơ bản (tab Nháp, Đã xuất bản) vì cô cần tìm lại bài.
6. Policy: cô chỉ thấy bài của mình. Bài cần ít nhất 1 trò và 3 từ (hoặc theo spec) mới xuất bản được.
7. Test Pest: tạo từ 10 từ, đổi trò, xuất bản tạo snapshot, sửa bài không đổi snapshot, chặn xuất bản khi thiếu điều kiện.

Không làm: AI soạn, thư viện, sửa câu chi tiết (D5), phiếu in A4 (D8), 6 style còn lại.

Xong khi: cô tạo bài từ 10 từ, chuyển trò bằng một chạm, xem thử đúng như bé thấy. Hướng dẫn tôi tự thử.
```

---

## P1.10 Hai visual style đầu (Mimi mặc định và Rừng xanh)

```
Làm mã việc P1.10: hai visual style. Đọc CLAUDE.md, docs/phases.md mục P1.10, docs/screens/k-visual-style-tro-choi.md, docs/design-system.md mục 7 (token style). Cần P1.07 (và nên sau P1.09).

LƯU Ý: việc "chọn phong cách giao diện cho bé J1–J3" còn mở. Hãy dùng "Mặc định Mimi" (hồng và xanh ngọc) và "Rừng xanh" (K1); nếu thấy mâu thuẫn với J trong docs thì DỪNG và hỏi tôi.

Việc cần làm:
1. Mỗi style là một bộ token (CSS variables) cộng vài SVG nhỏ cho nền và trang trí, không phải code riêng cho từng style. Ô đáp án nhận border-radius hoặc clip-path từ token (Mimi bo 12px, Rừng xanh hình lá).
2. Đổi style bằng cài đặt của bài (D6), không đổi logic. Mimi vẫn đồng hành ở mọi style. Ảnh và SVG mỗi style tải dưới 1,5MB.
3. Cô chọn tập style cho bé và style mặc định ở D6. Chip "Phong cách: <tên> Đổi" ở F3 CHỈ hiện khi cô bật từ 2 style trở lên; nếu chỉ 1 style hoặc tắt `Cho bé tự chọn style` thì ẩn. Màn bé chọn style (F3b) với xem trước nhỏ; nhớ lựa chọn theo tên bé (students.preferred_style, chỉ là khóa style).
4. Cấu trúc token để Phase 2 thêm 6 style chỉ cần thêm một bộ token.
5. Test: Vitest cho áp token theo style, Playwright cho cùng một bài đổi được 2 style và hình dạng ô đáp án đổi theo; không chọn được style cô chưa bật.

Không làm: 6 style còn lại (K2–K8), phong cách J.

Xong khi: cùng một bài đổi được 2 style, hình dạng ô đáp án đổi theo style. Chụp ảnh hai style ở 390px và 1440px để tôi duyệt.
```

---

## P1.11 Giao bài và link lớp

```
Làm mã việc P1.11: giao bài và link lớp. Đọc CLAUDE.md, docs/phases.md mục P1.11, docs/screens/e-giao-bai-va-ket-qua.md (E1–E3), docs/data-model.md (assignments, activity_snapshots). Cần P1.03 và P1.08.

Quy tắc cứng: bé không có tài khoản; link mang token ngẫu nhiên, có hạn, thu hồi được, có giới hạn tốc độ; bé luôn chọn tên trong danh sách lớp (không nhập tự do); hình thức giao CHỈ là "Link cho phụ huynh" (không có TV).

Việc cần làm:
1. E1 `/assignments/create`: lớp (select thật), hạn làm bài, giọng đọc của lần giao (ghi đè giọng bài), hộp kiểm cho phụ huynh xem kết quả sau khi bé chơi; "Bé chọn tên trong danh sách lớp" luôn bật, không tắt được. Kiểm hạn mức "link đang mở" (nếu H2 chưa có thì dùng hằng số cấu hình).
2. Giao bài = tạo activity_snapshot cố định (nếu chưa có) + assignments với token ngẫu nhiên đủ dài (mã hóa an toàn), unique + index, `due_at`, `revoked_at`.
3. E2 `/assignments/{id}/share`: hộp link + nút `Sao chép` (có dự phòng khi clipboard bị chặn), "Tin nhắn mẫu cho nhóm Zalo" tiếng Việt (tên bài, thời lượng, hạn, link), liên kết `Xem phụ huynh sẽ thấy gì`. Link có thẻ Open Graph (tiêu đề, hình) để xem trước đẹp trong Zalo. KHÔNG làm mã QR (Phase 2).
4. E3 `/assignments`: tab Tất cả, Đang mở, Hết hạn, Đã thu hồi; bảng bài đã giao với số bé đã chơi; `Gửi link`, `Thu hồi` (có xác nhận, đặt revoked_at).
5. Nối nút `Giao bài cho lớp` ở D7 và `Giao bài mới` ở B3.
6. Giới hạn tốc độ cho route `/play/{token}`; mọi lỗi token (sai, hết hạn, thu hồi) trả CÙNG một phản hồi, không lộ nguyên nhân. Token không xuất hiện trong log.
7. Test Pest: tạo link, hết hạn, thu hồi thì link báo hết hạn, token không đoán được, giới hạn tốc độ, cô không giao được lớp của cô khác, sửa bài sau khi giao không đổi snapshot.

Không làm: mã QR, xem trước Zalo nâng cao (Phase 2), TV.

Xong khi: cô tạo link, dán vào Zalo; thu hồi thì link báo hết hạn. Hướng dẫn tôi cách thử.
```

---

## P1.12 Phụ huynh và bé: mở link, chọn tên, chơi, cổng phụ huynh

```
Làm mã việc P1.12: màn phụ huynh và bé. Đọc CLAUDE.md, docs/phases.md mục P1.12, docs/screens/f-be-va-phu-huynh-choi.md (F1, F2, F3, F8, F9 và bản laptop), docs/design-system.md. Cần P1.07, P1.09 và P1.11.

Quy tắc cứng: bé không cần tài khoản; không tên bé trong URL; không nhập tên tự do (chọn từ danh sách lớp); không quảng cáo, không link ra ngoài, không script theo dõi bên thứ ba; một bản responsive cho điện thoại 390px và laptop 1440px (bố cục laptop hai cột như spec, không hai bản code).

Việc cần làm:
1. `/play/{token}`: F1 (bài, Mimi, lưới tên bé, nút `Đưa cho con`), thông báo quyền riêng tư ngắn lần đầu có đồng ý, F2 (link hết hạn, một thông báo chung cho mọi lỗi token), F3 (sẵn sàng, nhắc bật tiếng, mở khóa audio, chip phong cách từ P1.10), chạy trò đầu của bài, F8 (hoàn thành, sticker, `Chơi lại`), F9 (cổng phụ huynh).
2. F9: phép tính ngẫu nhiên mỗi lần, ba lựa chọn, sai báo "Chưa đúng, bố mẹ thử lại nhé."; chỉ hiện nếu cô bật cho phụ huynh xem; hiện số từ đúng, thời gian, từ cần ôn.
3. Chuỗi trò theo bài: chơi lần lượt các trò cô đã chọn; nhớ bé nào đã chọn để mở link lần sau vẫn đúng tên.
4. Màn chơi demo cho nút `Xem bé chơi thử` ở trang giới thiệu (bản không cần link thật, không ghi attempt).
5. Viền focus 4px #3D0F26 trên laptop; đích chạm tối thiểu 44px; không phụ thuộc chữ cho bé chưa đọc (dùng hình).
6. Test Playwright ở 390px và 1440px: mở link → chọn tên → chơi hết bài → F8 → qua cổng F9; link hết hạn và thu hồi hiện F2; kết quả được ghi.

Không làm: bản đồ chặng F10 (Phase 2), 6 style còn lại, phản hồi theo tuổi.

Xong khi: cùng một giao diện chạy tốt trên điện thoại 390px và laptop 1440px; bé chơi không cần tài khoản. Chụp ảnh các màn ở hai khung để tôi so với canvas.
```

---

## P1.13 Kết quả cho cô

```
Làm mã việc P1.13: kết quả cho cô. Đọc CLAUDE.md, docs/phases.md mục P1.13, docs/screens/e-giao-bai-va-ket-qua.md (E4, E5), docs/data-model.md mục 4. Cần P1.12 đã xong.

Việc cần làm:
1. E4 `/assignments/{id}/results`: 4 thẻ số (lượt làm, bé đã hoàn thành n/N, điểm trung bình, thời gian trung bình), "Tỷ lệ đúng theo từ" với từ nhiều bé sai tô đỏ, bảng từng bé (đã chơi, chưa mở). Bản gọn: chưa cần kết quả chi tiết theo từng từ ở mức Phase 2.
2. E5 `/assignments/{id}/results/{student}`: điểm, thời gian, từng câu của một bé (bé chọn gì, đúng hay sai); chọn lượt làm khi bé chơi lại.
3. Chống trùng lượt chơi (nộp hai lần cùng lượt chỉ tính một).
4. Nút `Tải kết quả` xuất CSV; `Nhắc nhóm Zalo` tạo tin nhắn nhắc (sao chép) cho các bé chưa chơi.
5. Nối thẻ "Từ các bé hay nhầm" và "Bé đã chơi tuần này" ở B1 với dữ liệu thật.
6. Đáp án đúng chỉ hiện cho cô. Policy: cô chỉ xem kết quả bài của mình; CSV không chứa dữ liệu cá nhân ngoài tên gọi.
7. Test Pest: số liệu tổng hợp đúng với dữ liệu mẫu, chống trùng, policy, bé chưa mở hiển thị đúng.

Không làm: kết quả theo từng từ nâng cao, QR (Phase 2).

Xong khi: cô thấy ai đã làm, đúng bao nhiêu, bé nào chưa mở.
```

---

## P1.15 Đo lường sự kiện và log lỗi âm thanh

```
Làm mã việc P1.15: đo lường sự kiện và log lỗi âm thanh. Đọc CLAUDE.md, docs/phases.md mục P1.15 và P0.08, docs/data-model.md mục 5 (sự kiện đo lường). Cần danh sách sự kiện của P0.08: nếu tài liệu 1 trang đó chưa có, hãy soạn nó trước (mở link, chọn bé, bắt đầu, hoàn thành, lỗi âm thanh) và để tôi duyệt rồi mới làm tiếp.

Việc cần làm:
1. Bảng events ghi sự kiện phía máy chủ và endpoint nhẹ để màn bé gửi sự kiện (giới hạn tốc độ, không chứa tên bé hay dữ liệu cá nhân, chỉ id nội bộ).
2. Gửi sự kiện: mở link, chọn bé, bắt đầu, hoàn thành, và lỗi âm thanh kèm loại máy/trình duyệt (user agent rút gọn) và loại lỗi (không có giọng, bị chặn tự phát, lỗi phát).
3. Ghi log lỗi vào DB; cấu hình Sentry sẵn nhưng chỉ bật khi có biến môi trường (chưa có server thì tắt).
4. Một trang nội bộ trong Filament hoặc lệnh artisan thống kê: số mở link, hoàn thành, lỗi theo máy.
5. Test Pest: sự kiện được ghi, không lưu tên bé, giới hạn tốc độ.

Không làm: dịch vụ phân tích bên thứ ba trên màn bé (cấm script theo dõi bên thứ ba).

Xong khi: bảng điều khiển thấy số mở link, hoàn thành, lỗi theo máy.
```

---

## P1.16 Chạy qua HTTPS tunnel để thử điện thoại

```
Làm mã việc P1.16: chạy qua HTTPS tunnel. Đọc CLAUDE.md và docs/phases.md mục P1.16. Việc này phần lớn là hướng dẫn; Toàn tự cài trên máy.

Việc cần làm:
1. Viết hướng dẫn tiếng Việt cho Ubuntu: chạy Cloudflare Tunnel (hoặc ngrok) trỏ vào Apache localhost, đặt APP_URL và trusted proxies/host của Laravel cho đúng khi qua tunnel, cookie secure.
2. Seeder dữ liệu demo cho buổi thử (lớp, bé, một bài đã giao, link mẫu).
3. Hướng dẫn chạy queue worker và scheduler ở máy (kèm cách giữ chạy: systemd hoặc supervisor), vì queue xử lý ảnh.
4. Danh sách kiểm: mở link lớp bằng điện thoại qua HTTPS, âm thanh phát được, queue xử lý được ảnh tải lên.
5. Nhắc rủi ro: không để dữ liệu thật của trẻ khi dùng tunnel công khai; đóng tunnel khi không thử.

Không làm: triển khai production.

Xong khi: điện thoại mở được link lớp qua HTTPS; queue xử lý được ảnh. Liệt kê chỗ bạn không tự kiểm được trên máy tôi.
```

---

## P1.17 Kiểm thử luồng chính (và test Zalo thật)

```
Làm mã việc P1.17, phần Claude Code làm được: kế hoạch test và e2e. Đọc CLAUDE.md và docs/phases.md mục P1.17 (nay gồm cả spike trình duyệt Zalo của P0.03). Cần P1.12.

Việc cần làm:
1. Viết `docs/test-plan.md` (tiếng Việt): luồng chính, ma trận thiết bị (điện thoại 390px, laptop 1440px, máy yếu, Android, iPhone, trình duyệt trong Zalo), danh sách kiểm âm thanh, rung, lật thẻ.
2. Playwright e2e luồng chính: cô đăng ký → tạo lớp → chọn từ → tạo bài → giao → mở link bằng khung điện thoại → bé chơi → cô xem kết quả. Chạy trong CI.
3. Trang thử `/dev/zalo-spike` (chỉ local): thử speechSynthesis, tự phát âm thanh, rung, lật thẻ, và hiển thị kết quả để chụp màn hình; mẫu biên bản ghi máy nào chạy, máy nào lỗi, cách xử lý.
4. Chạy thử trên máy yếu bằng giả lập CPU chậm và 4G; ghi số đo.

Phần này KHÔNG phải việc của Claude Code: test trên Zalo thật và máy thật (Android, iPhone) là việc của Toàn và người test thiết bị; Claude chỉ chuẩn bị tài liệu và trang thử.

Xong khi (phần máy): e2e pass trong CI. Phần máy thật: luồng pass trên 4 máy thật do Toàn xác nhận.
```

---

## P1.19 Sửa lỗi sau khi thử với cô và bé thật

```
Phần P1.19 do Toàn tổ chức: thử với 3–5 cô và ít nhất 10 bé thật. Claude Code chỉ tham gia sửa lỗi.

Khi có danh sách lỗi, dán từng lỗi vào Claude Code theo mẫu:

Sửa lỗi sau trong Mimi Learn. Đọc CLAUDE.md và spec màn liên quan trong docs/screens/.
- Hiện tượng:
- Các bước tái hiện:
- Máy và trình duyệt (kể cả trình duyệt trong Zalo):
- Kết quả mong đợi theo spec:
Việc cần làm: tìm nguyên nhân, sửa nhỏ nhất có thể, thêm test tái hiện, nêu rõ nguyên nhân. Không mở rộng sang việc khác. Nếu hành vi mong đợi trái với docs thì dừng và hỏi tôi.

Cổng 1 (Toàn xác nhận): 3–5 cô thật tạo bài, 10 bé thật hoàn thành, cô xem được kết quả.
```
