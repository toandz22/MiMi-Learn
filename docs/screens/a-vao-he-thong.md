# A. Vào hệ thống: giới thiệu, đăng ký, đăng nhập

Phase 1: P1.01 (A2, A3, A4, xác nhận email), P1.02 (A1, A5). Layout 1280px; **cũng phải dùng được ở điện thoại** `[Suy ra]` (trang giới thiệu có kiểu `flex-wrap`).

## A1. Trang giới thiệu (cho cô giáo) — `Main` · 1280×2200 · Phase 1 (bản gọn)

- **Mục đích:** thuyết phục cô giáo dùng thử; dẫn tới đăng ký hoặc xem bé chơi thử.
- **Thành phần (từ trên xuống):**
  - Header: logo “[Tên sản phẩm]”, liên kết neo `Tính năng`, `Cách hoạt động`, `Chơi ở nhà và trên lớp`, `Đăng nhập`, nút `Dùng thử miễn phí`.
  - Hero: nhãn “Dành cho cô giáo dạy tiếng Anh, bé 2–10 tuổi”; H1 “Tạo trò chơi và phiếu bài tập tiếng Anh cho bé trong *vài phút*”; mô tả; nút `Bắt đầu miễn phí` (hồng) và `Xem bé chơi thử` (xanh ngọc → màn F4); dòng “Miễn phí cho cô giáo trong giai đoạn đầu. Bé không cần tài khoản.”; khung điện thoại minh họa “Nghe và chạm”.
  - “Soạn một lần, dùng nhiều cách”: 3 thẻ — Ngân hàng từ vựng; AI soạn bài, cô duyệt; Game và phiếu bài tập.
  - “Từ bài soạn đến bé chơi”: 4 bước — Cô soạn bài; Gửi vào nhóm Zalo; Phụ huynh mở link; Cô xem kết quả.
  - “Chơi ở nhà, bé chọn phong cách mình thích”: hai thẻ — *Ở nhà* (link phụ huynh) và *Phong cách* (“Bé tự chọn phong cách yêu thích”: cô bật vài style, bé chọn trước khi chơi). **Đã bỏ thẻ “Trên lớp / TV”** (chế độ TV tạm hoãn). Liên kết menu đổi từ “Chơi ở nhà và trên lớp” thành “Chơi ở nhà”.
  - Khối CTA “Thử tạo bài đầu tiên của cô” + nút `Bắt đầu miễn phí`.
  - Chân trang: “Điều khoản · Quyền riêng tư · Nguồn hình ảnh”.
- **Trạng thái:** tĩnh. Liên kết neo cuộn tới mục.
- **Hành vi:** `Đăng nhập`→A2; `Bắt đầu miễn phí`/`Dùng thử`→A3; `Xem bé chơi thử`→màn chơi demo (F4, bản không cần link thật `[Suy ra]`).
- **Nội dung cần chú ý:** mô tả nhắc “AI soạn bài” — **AI là tùy chọn (Phase 4)**; khi chưa có AI phải ẩn/ghi “sắp có”, không hứa tính năng chưa có `[Suy ra]`. Thẻ TV đã gắn “Phiên bản sau”, giữ nhãn đó.
- **Dữ liệu cần:** không (tĩnh).
- **Đã làm ở P1.02:** `/` (`pages/welcome.tsx`) đủ các khối trên, có thẻ `title`, `description`, Open Graph. Chỉ 2 thẻ ở "Chơi ở nhà" (không có thẻ TV). Thẻ "AI soạn bài, cô duyệt" gắn nhãn `Sắp có` và nói rõ tạo bài không bắt buộc dùng AI; thẻ "Game và phiếu bài tập" ghi phiếu in "sẽ có sau" (Phase 2). Menu: `Tính năng`, `Cách hoạt động`, `Chơi ở nhà`. `Xem bé chơi thử` → `/demo` (P1.12: màn chơi mẫu công khai, xem `f-be-va-phu-huynh-choi.md`; trước đó là trang "Sắp có"). Cô đã đăng nhập thấy nút `Vào trang tổng quan` thay cho `Đăng nhập`/`Dùng thử`. `Điều khoản · Quyền riêng tư · Nguồn hình ảnh` ở chân trang tạm là chữ giữ chỗ, chưa là liên kết (trang H3 chưa có). Điện thoại: dải liên kết neo xuống hàng riêng, không sticky.

## A2. Đăng nhập — `A2-DangNhap` · 1280×800 · Phase 1

- **Mục đích:** cô vào hệ thống.
- **Thành phần:** nửa trái (nền xanh ngọc nhạt): logo, “Soạn bài tiếng Anh cho bé trong vài phút”, mô tả, 4 ô hình minh họa (mèo, chó, táo, cá), “Miễn phí cho cô giáo trong giai đoạn đầu.” Nửa phải: H1 “Đăng nhập”, “Chào cô, mời cô vào soạn bài.”; ô `Email`; ô `Mật khẩu`; hộp kiểm `Ghi nhớ đăng nhập`; liên kết `Quên mật khẩu?`; nút `Đăng nhập`; “Chưa có tài khoản? `Đăng ký miễn phí`”; liên kết `Về trang giới thiệu`.
- **Trạng thái:** mặc định; `[Suy ra]` lỗi sai email/mật khẩu (thông báo chung, không tiết lộ email có tồn tại), đang gửi, tài khoản bị khóa (I5), email chưa xác nhận.
- **Đã làm ở P1.01:** mọi lý do thất bại (sai email, sai mật khẩu, tài khoản admin) cùng một thông báo; sai quá 5 lần/email (hoặc 20 lần/IP) trong 5 phút thì khóa tạm, báo số giây chờ. Cô bị khóa chỉ được báo "bị khóa" khi nhập đúng mật khẩu. Email chưa xác nhận: vẫn đăng nhập được nhưng bị chuyển tới màn "Cô kiểm tra email nhé" (xem mục cuối).
- **Hành vi:** thành công → B1 (nếu chưa làm quen → A5 `[Suy ra]`, đã làm ở P1.02). Admin có luồng đăng nhập riêng vào `/admin` (không dùng trang này).
- **Dữ liệu:** `users` (email, mật khẩu, `role=teacher`, `locked_at`, `email_verified_at`).

## A3. Đăng ký giáo viên — `A3-DangKy` · 1280×900 · Phase 1

- **Mục đích:** tạo tài khoản cô (vai trò `teacher`).
- **Thành phần:** nửa trái như A2 (“Một bài soạn, dùng được nhiều cách”); nửa phải: H1 “Tạo tài khoản cho cô”, “Chỉ mất một phút. Bé không cần tài khoản.”; ô `Tên hiển thị của cô`; `Email`; `Mật khẩu` (gợi ý “Ít nhất 8 ký tự.”); `Trường hoặc trung tâm (không bắt buộc)`; hộp kiểm “Tôi đồng ý với `Điều khoản` và `Chính sách dữ liệu của trẻ`” (→ H3); nút `Tạo tài khoản`; “Đã có tài khoản? `Đăng nhập`”.
- **Hành vi:** thành công → gửi email xác nhận → màn "Cô kiểm tra email nhé" (A5 thuộc P1.02, chưa có; khi có thì sau xác nhận email chuyển tới A5). Chặn vào khu cô nếu chưa xác nhận email (middleware `verified`), có nút gửi lại (P1.01). Mô tả "Điều khoản" và "Chính sách dữ liệu của trẻ" tạm là chữ đậm, chưa là liên kết vì trang H3 chưa có. Phải tích đồng ý mới tạo `[Suy ra]`.
- **Validate `[Suy ra]`:** tên bắt buộc; email hợp lệ và duy nhất; mật khẩu ≥ 8 ký tự; đồng ý bắt buộc.
- **Dữ liệu:** `users` (name, email, password, school).

## A4. Quên mật khẩu — `A4-QuenMatKhau` · 1280×800 · Phase 1

- **Mục đích:** gửi link đặt lại mật khẩu.
- **Trạng thái:** (1) *chưa gửi*: H1 “Quên mật khẩu?”, “Cô nhập email đã đăng ký. Hệ thống sẽ gửi link đặt lại mật khẩu.”, ô `Email`, nút `Gửi link đặt lại`; (2) *đã gửi*: biểu tượng thư, “Cô kiểm tra email nhé”, “Mình đã gửi link đặt lại mật khẩu tới <email>. Link có hiệu lực trong thời gian ngắn. Nếu không thấy, cô xem trong thư rác.”, nút `Về trang đăng nhập`. Luôn có liên kết `Quay lại đăng nhập`.
- **Hành vi:** bấm gửi → chuyển trạng thái (2). **Luôn hiện (2) dù email có tồn tại hay không** `[Suy ra, tránh lộ email]`. Màn đặt lại mật khẩu (nhập mật khẩu mới từ link email) **không có trên canvas**; dùng luồng của starter kit và giao diện cùng phong cách. **Đã làm ở P1.01:** quên mật khẩu giới hạn 3 lần/email và 10 lần/IP trong 10 phút; link sai và email không tồn tại cùng một câu lỗi; đặt lại thành công thì coi như đã xác nhận email.

### Màn xác nhận email (thêm ở P1.01, không có trên canvas)

H1 "Cô kiểm tra email nhé", biểu tượng thư, "Mình đã gửi link xác nhận tới <email>. Cô bấm vào link trong email để tiếp tục. Nếu không thấy, cô xem trong thư rác.", nút `Gửi lại email xác nhận` (báo "Mình đã gửi lại link xác nhận…"), nút `Đăng xuất`. Cô chưa xác nhận email vào bất kỳ trang nào của cô (`dashboard`, `settings/*`) đều bị chuyển về đây. Khu vực của cô dùng middleware `auth`, `verified`, `teacher`; admin vào bị 403, cô bị khóa bị đăng xuất.
- **Dữ liệu:** `password_reset_tokens` (starter kit).

## A5. Làm quen lần đầu (3 bước) — `A5-LamQuen` · 1280×800 · Phase 1

- **Mục đích:** sau đăng ký, đặt nhóm tuổi và lớp đầu tiên để gợi ý nội dung.
- **Thành phần:** logo, “Bước n/3”, thanh 3 đoạn (hồng khi đã tới bước).
  1. *Cô dạy bé nhóm tuổi nào?* “Cô chọn nhiều nhóm cũng được. Mình sẽ gợi ý từ vựng và trò chơi hợp tuổi.” Ba nút bật/tắt `2–4 tuổi` `5–7 tuổi` `8–10 tuổi` (mặc định minh họa: 5–7 đã bật). Nút `Tiếp tục`.
  2. *Tạo lớp đầu tiên*: “Cô nhập tên lớp. Danh sách bé thêm sau cũng được.” Ô `Tên lớp` (mẫu “Lớp 5–7 tuổi A”); ghi chú “Với bé, cô chỉ nhập tên gọi hoặc mã. Không nhập họ tên đầy đủ, ngày sinh hay số điện thoại.” Nút `Tạo lớp` và `Bỏ qua`.
  3. *Xong rồi, mời cô vào soạn bài*: “Cô có thể tạo bài đầu tiên bằng AI, từ thư viện hoặc tự chọn từ trong ngân hàng từ vựng.” Nút `Vào trang tổng quan` (→B1), `Tạo bài đầu tiên` (→D1).
- **Hành vi:** bước 1 cho phép nhiều nhóm; `Bỏ qua` ở bước 2 vẫn sang bước 3. Có thể thoát giữa chừng `[Suy ra]`.
- **Dữ liệu:** lưu nhóm tuổi ưa thích của cô (`users.preferred_age_bands` `[Suy ra]`); tạo `classrooms` đầu tiên.
- **Lưu ý:** văn bản bước 3 nhắc AI — như A1, ẩn khi AI chưa có (Phase 4).
- **Đã làm ở P1.02:** `/onboarding` (`pages/onboarding.tsx`). Máy chủ giữ bước: chưa lưu nhóm tuổi → bước 1 (bật sẵn 5–7); đã lưu → bước 2 (tải lại không mất chỗ); xong bước 2 → bước 3 ở `/onboarding/done`. Bước 1 lưu `users.preferred_age_bands` (bắt buộc ≥ 1 nhóm). Bước 2 tạo lớp thật (P1.03) với nhóm tuổi đầu tiên cô chọn, danh sách bé để trống; `Bỏ qua` không tạo lớp; cả hai đều đặt `users.onboarded_at`. Bước 3 đổi câu: bỏ "bằng AI, từ thư viện" (AI Phase 4, thư viện chung Phase 3), `Tạo bài đầu tiên` tạm trỏ trang "Sắp có" (`/activities`). Middleware `onboarded` chuyển cô chưa làm quen từ mọi trang của cô (tổng quan, lớp, từ, bài…) về `/onboarding`; trang Cài đặt không bị chuyển. Cô đã làm quen vào `/onboarding` và các thao tác ghi của nó thì về tổng quan. Chưa có nút "thoát giữa chừng" (cô cần `Tiếp tục` rồi `Bỏ qua`, hoặc đăng xuất).
