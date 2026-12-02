# H. Tài khoản, hạn mức, quyền riêng tư, đăng xuất (cô giáo)

Phase 3: P3.04 (hạn mức), P3.05 (xuất/xóa dữ liệu, đăng xuất, tài khoản); giọng mặc định ở H1 cần ở Phase 1 (P1.06) và TTS ở Phase 2; H3 hoàn chỉnh chính sách ở Phase 5 (P5.03). H1–H3 chia sẻ **thanh tab** `Hồ sơ` · `Hạn mức` · `Quyền riêng tư và dữ liệu`.

## H1. Cài đặt tài khoản — `H1-TaiKhoan` · 1280×1000

- **Mục đích:** hồ sơ, giọng đọc mặc định, đổi mật khẩu.
- **Thành phần:** “Cài đặt tài khoản”. *Thông tin của cô:* `Tên hiển thị`, `Email`, `Trường hoặc trung tâm`. *Giọng đọc mặc định* (“Dùng cho mọi từ và bài mới. Cô đổi riêng được cho từng bài.”): `Giọng` (Anh–Anh/Anh–Mỹ), `Kiểu giọng` (Nữ/Nam), `Tốc độ đọc` (Chậm/Vừa/Thường), `Nghe thử` (“Bản thử: nghe bằng giọng có sẵn trên máy của cô. Bản chính thức dùng dịch vụ đọc chất lượng cao hơn.”). `Ngôn ngữ giao diện` (**select**: Tiếng Việt, English). Nút `Lưu thay đổi`. *Đổi mật khẩu:* `Mật khẩu hiện tại`, `Mật khẩu mới` (“Ít nhất 8 ký tự.”), nút `Đổi mật khẩu`.
- **Hành vi:** đổi giọng mặc định có hiệu lực cho **từ và bài mới** (ưu tiên: lần giao > bài > tài khoản). Đổi email cần xác nhận lại `[Suy ra]`. Bản đầu chỉ cần tiếng Việt (English có thể là lựa chọn bị khóa `[Suy ra]`).
- **Dữ liệu:** `users` (name, email, school, `default_accent`, `default_gender`, `default_rate`, `locale`).

## H2. Hạn mức sử dụng — `H2-HanMuc` · 1280×900

- **Mục đích:** cô thấy mình đã dùng bao nhiêu, tránh bất ngờ khi chạm trần.
- **Thành phần:** nhãn “Giai đoạn miễn phí”; “Trong giai đoạn miễn phí, mỗi cô có hạn mức để hệ thống chạy ổn định.” Các thanh: `Lần tạo bài bằng AI tháng này` (7/20, “Làm mới vào đầu tháng sau.”), `Lần xuất phiếu PDF tháng này` (12/50), `Link đang mở` (4/10, “Thu hồi link cũ để có thêm chỗ.”), `Hình và âm thanh cô tự tải lên (MB)` (120/500). Chú thích: “Các con số trên chỉ để minh họa. Hạn mức thật sẽ chốt theo chi phí AI và lưu trữ.” Khối “Cần thêm hạn mức? Cô gửi góp ý, đội ngũ sẽ xem xét.” + nút `Gửi góp ý`.
- **Hành vi:** thông báo **trước khi hết**; vượt hạn mức hiện thông báo tiếng Việt, **không lỗi trắng trang**; làm mới đầu tháng. Hiển thị nhỏ ở thanh bên (“Hạn mức tháng này” + `Xem chi tiết`).
- **Dữ liệu:** `usage_counters` + giới hạn mặc định/riêng từng cô (I5, I6). Các con số hiện tại là **minh họa**.

## H3. Quyền riêng tư và dữ liệu của bé — `H3-QuyenRiengTu` · 1280×900

- **Mục đích:** minh bạch dữ liệu của bé; xuất và xóa.
- **Thành phần:** “Hệ thống lưu gì về bé?”: “Chỉ lưu tên gọi hoặc mã nội bộ do cô nhập.”; “Không lưu họ tên đầy đủ, ngày sinh, số điện thoại hay vị trí.”; “Kết quả của bé chỉ cô giáo và phụ huynh của bé xem được.”; “Link phụ huynh có hạn và cô thu hồi được bất cứ lúc nào.”; chỗ giữ “[Nội dung chính sách chi tiết do bộ phận pháp lý chốt]”. *Quản lý dữ liệu:* `Tải kết quả của một lớp` (“Lưu về máy để cô giữ riêng.” → `Tải kết quả`), `Xóa kết quả của một lớp` (“Không thể khôi phục. Hệ thống sẽ hỏi lại trước khi xóa.” → `Xóa kết quả`), `Xóa tài khoản` (“Xóa bài, lớp và kết quả của cô.” → `Xóa tài khoản`).
- **Hành vi:** xóa luôn **hỏi lại** (modal xác nhận; xóa tài khoản nên yêu cầu nhập lại mật khẩu `[Suy ra]`); xóa bé thì kết quả bị xóa khỏi hệ thống **và** bản sao lưu theo chính sách (P0.05, P3.05); chính sách lưu trữ tự động. Nội dung pháp lý do bộ phận pháp lý chốt (P5.03); chỗ giữ phải thay trước ra mắt. Link Chính sách ở A3 trỏ về đây.
- **Dữ liệu:** `attempts`, `students`, `classrooms`; log xóa không chứa tên bé.

## H4. Xác nhận đăng xuất — `H4-DangXuat` · 1280×800

- **Thành phần:** hộp thoại “Cô muốn đăng xuất?” — “Bài đang soạn đã được lưu nháp. Các link đã giao vẫn hoạt động bình thường.”; nút `Đăng xuất` (→A2) và `Ở lại`.
- **Hành vi:** hủy phiên; bài đang soạn đã tự lưu nháp; link đã giao không bị ảnh hưởng.
