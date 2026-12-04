# I. Quản trị viên: nội dung và hệ thống

**Trang Admin dành cho người quản trị hệ thống; trang tạo bài dành cho cô giáo. Hai trang khác nhau.** Cô không vào được `/admin`.

Triển khai: **Filament 3**, panel riêng `/admin`, vai trò/guard riêng (`role=admin`), tách khỏi React. Kế hoạch chấp nhận **giao diện không giống canvas từng điểm ảnh** để tiết kiệm 30–40% công. Do đó spec dưới đây là **chức năng và nội dung**, không buộc dựng lại pixel.

Phase: I1–I3 ở **Phase 1** (P1.14 admin tối thiểu: tổng quan, duyệt và sửa từ, hình, giấy phép); I4–I6 ở **Phase 3** (P3.02 kiểm duyệt, P3.03 admin đầy đủ); I6 cấu hình AI ở Phase 4 (P4.04).

**Trạng thái (P1.14, đã làm):** I1–I3 chạy ở `/admin` bằng Filament 3, giao diện bám canvas (thanh trên ngang, thẻ 3D, I3 hai cột; CSS ở `resources/css/admin.css`). Khác spec: I1 hai thẻ Phase 3 hiện 0 kèm "Có ở bản sau"; chỉ quản lý từ chung (`owner_id` null); thay hình trên từ đã duyệt thì từ về `Chờ duyệt ảnh`; `Duyệt và công khai` bắt buộc có hình và giấy phép rõ ràng (xem `AssetLicense::clarityProblems()`); I2 có thêm hộp lọc ở nút phễu (`Trạng thái`, `Giấy phép hình`, `Chủ đề`, `Chưa có giọng Anh–Anh`; số trên phễu chỉ đếm các mục này, không đếm chip tuổi và ô tìm; ẩn khi bằng 0) `[Suy ra]`; chưa có `Tạo/Tạo lại giọng đọc` (chờ nhà cung cấp TTS, P2.04). Chi tiết ở `Implement/P1.14-admin-filament.md`.

**Thanh bên admin:** `Quản trị` · `Tổng quan` · `Từ vựng` · `Duyệt nội dung` · `Giáo viên` · `Hạn mức và AI` `[Suy ra: thanh bên trong canvas chỉ liệt kê Từ vựng, Duyệt nội dung, Hạn mức và AI; I1 và I5 có liên kết qua “Tổng quan”/“Giáo viên”]`.

## I1. Admin: tổng quan — `I1-AdminTongQuan` · 1280×800

- **Mục đích:** việc cần xử lý để thư viện sạch và đúng giấy phép.
- **Thành phần:** “Tổng quan quản trị” + “Những việc cần xử lý để thư viện luôn sạch và đúng giấy phép.”; 5 thẻ số: `Hình chờ duyệt` (12), `Bài thư viện chờ duyệt` (3), `Báo cáo nội dung` (2), `Từ chưa có giọng Anh–Anh` (9), `Giáo viên mới tuần này` (5); bảng “Việc cần làm” (việc, `Loại`, nút `Mở`): “Duyệt 12 hình mới thêm” (Hình), “Tạo giọng đọc cho 9 từ” (Âm thanh), “Xem 2 báo cáo hình không phù hợp” (Báo cáo), “Kiểm tra hạn mức AI của 1 cô sắp hết” (Hạn mức).
- **Dữ liệu:** đếm `words.status=chờ duyệt ảnh`, bài thư viện chờ duyệt, `moderation_reports` mở, từ thiếu audio en-GB, `users` mới.

## I2. Admin: ngân hàng từ vựng — `Admin` · 1280×900

- **Mục đích:** quản lý toàn bộ kho từ chung.
- **Thành phần:** “Mỗi từ có hình, phiên âm, nghĩa, giọng đọc và giấy phép hình.”; nút `Thêm từ mới`; lọc chip `Tất cả`, `2–4 tuổi`, `5–7 tuổi`, `8–10 tuổi`, `Chờ duyệt ảnh`; ô `Tìm từ`; bảng: `Hình`, `Từ`, `Phiên âm`, `Nghĩa`, `Giọng Anh–Anh` (`Đã có`/`Chưa có`), `Giấy phép hình` (`Tự tạo`, `CC BY, cần ghi nguồn`, `CC0`), `Trạng thái` (`Đã duyệt`, `Chờ duyệt ảnh`), nút `Sửa` (→I3). Dòng cuối: “Hình chưa rõ giấy phép không được dùng trong bài của cô giáo.”
- **Hành vi:** lọc, tìm, thêm từ chung. (Bản đầu: từ nhập sẵn bằng **seeder và admin**.)

## I3. Admin: sửa từ, hình, giấy phép, giọng đọc — `I3-SuaTu` · 1280×1000

- **Mục đích:** sửa một từ và duyệt/từ chối hình.
- **Thành phần:** “Sửa từ: rabbit”; `← Về ngân hàng từ vựng`. *Thông tin từ:* `Từ`, `Phiên âm (Anh–Anh)`, `Nghĩa tiếng Việt`, `Chủ đề` (select), `Nhóm tuổi` (2–4, 5–7, 8–10). *Hình minh họa* với: `Giấy phép` (**select**: `CC0`, `CC BY`, `CC BY-SA`, `Pexels License`, `Pixabay License`, `Tự tạo trong hệ thống`), `Đường dẫn nguồn`, `Tác giả`, hộp kiểm `Bắt buộc ghi nguồn khi hiển thị`. *Giọng đọc:* `Anh–Anh` (nút `Tạo lại giọng đọc`), `Anh–Mỹ` (“Chưa có” → `Tạo giọng đọc`). *Trạng thái* (**select**: `Chờ duyệt ảnh`, `Đã duyệt`, `Cần sửa`, `Đã ẩn`). Nút `Duyệt và công khai`, `Lưu`, `Từ chối hình`.
- **Hành vi:** **không công khai ảnh thiếu giấy phép rõ ràng** (ràng buộc); `Duyệt và công khai` → `status=đã duyệt`; `Từ chối hình` → ghi lý do và trả về “cần sửa”. Tạo lại giọng đọc: gọi TTS (cache theo từ, giọng, voice; tính vào chi phí). Ở Phase 3 (P3.07) rà soát giấy phép toàn kho và trang ghi nguồn.
- **Dữ liệu:** `words`, `word_media`, `asset_licenses`.

## I-Đo lường. Admin: đo lường — `/admin/measurement` · không có artboard · P1.15

- **Mục đích:** Toàn (admin) xem phụ huynh và bé có dùng không, và giọng đọc lỗi ở loại máy nào. Canvas **chưa vẽ** màn này: bố cục do P1.15 tự đặt theo kiểu I1 (thẻ số + bảng `mimi-todo`), chờ Toàn duyệt.
- **Thành phần:** 5 thẻ số (`Mở link`, `Chọn bé`, `Bắt đầu chơi`, `Hoàn thành` trong 7 ngày kèm số 30 ngày; `Tỷ lệ hoàn thành`); bảng 7 ngày gần nhất; bảng `Lỗi âm thanh theo máy` (hệ điều hành, trình duyệt, loại lỗi, số lỗi, lượt mở link của máy đó).
- **Hành vi:** chỉ đọc. Chỉ có số đếm, không có tên bé. Cùng số liệu in bằng `php artisan events:report`. Định nghĩa sự kiện: `docs/events.md`.
- **Dữ liệu:** `events` (bảng P1.15).

## I4. Admin: duyệt hình và nội dung — `I4-DuyetNoiDung` · 1280×900 · Phase 3

- **Mục đích:** hàng đợi kiểm duyệt.
- **Thành phần:** “Duyệt nội dung” + “Chỉ công khai hình có giấy phép rõ ràng.” Ba tab: `Hình chờ duyệt (12)`, `Bài thư viện chờ duyệt (3)`, `Báo cáo (2)`. Bảng hình: `Hình`, `Từ`, `Giấy phép` (`CC BY · cần ghi nguồn`, `CC0`, `Chưa rõ giấy phép`), `Nguồn`, nút `Duyệt`, `Từ chối`. Khối “Quy tắc duyệt hình”: “Hình CC BY phải hiển thị ghi nguồn. Không dùng hình lấy từ kết quả tìm kiếm ảnh. Hình không rõ giấy phép thì từ chối.”
- **Hành vi:** từ chối cần lý do; bài bị báo cáo/gỡ **biến khỏi thư viện trong vài phút**; tab Báo cáo hiển thị `moderation_reports` (từ nút “Báo hình không phù hợp” ở C2).
- **Dữ liệu:** `media_assets`, `asset_licenses`, `activities` công khai chờ duyệt, `moderation_reports`.

## I5. Admin: quản lý giáo viên — `I5-GiaoVien` · 1280×800 · Phase 3

- **Thành phần:** “Danh sách tài khoản giáo viên và mức dùng AI.” Bảng: `Tên`, `Email`, `Trường`, `Số bài`, `Số lớp`, `AI đã dùng` (7/20), `Trạng thái` (`Hoạt động`, `Sắp hết hạn mức AI`, `Bị khóa`), nút `Xem`, `Hạn mức`, `Khóa`.
- **Hành vi:** **khóa** cô thì cô đó **không đăng nhập được** (cờ `locked_at`); `Hạn mức` chỉnh giới hạn riêng của cô.

## I6. Admin: hạn mức và cấu hình AI — `I6-HanMucAI` · 1280×800 · Phase 3–4

- **Mục đích:** hạn mức mặc định, cấu hình AI và giọng đọc.
- **Thành phần:** “Hạn mức và cấu hình AI” + “Chọn nhà cung cấp AI và giọng đọc sau khi nghe thử.”; nút `Lưu cấu hình`. *Hạn mức mặc định cho mỗi cô:* `Lần tạo bằng AI mỗi tháng` (20), `Lần xuất PDF mỗi tháng` (50), `Số link đang mở` (10). *AI soạn bài:* `Nhà cung cấp` (select: “[chọn sau khi thử nghiệm]”), hộp kiểm **`Bắt buộc cô duyệt trước khi xuất bản`** và **`Không gửi dữ liệu nhận diện của bé vào AI`** (“Hai mục này luôn bật để bảo vệ trẻ và chất lượng bài.” — **luôn bật, không tắt được**). *Giọng đọc:* nhà cung cấp TTS (select: “[chờ nghe thử]”, Google Cloud Text-to-Speech, Amazon Polly, Microsoft Azure Speech), giọng (select: Giọng nữ Anh 1/2, Giọng nam Anh 1), `Giọng Anh–Anh mặc định`, `Bật giọng Anh–Mỹ`, `Lưu đệm âm thanh đã tạo`.
- **Hành vi:** trần chi phí tháng, cảnh báo khi đạt 80% (P4.04); khi chạm trần AI/TTS chỉ dùng tài nguyên có sẵn. **Nhà cung cấp AI/TTS chưa chọn** (chọn sau khi thử nghiệm/nghe thử: P2.04 chọn TTS, P4.01 adapter LLM). Các con số là minh họa.
