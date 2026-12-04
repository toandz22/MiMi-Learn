# E. Giao bài, gửi link Zalo, xem kết quả (cô giáo)

Phase 1: E1–E5 **bản gọn** (P1.11 giao bài và link; P1.13 kết quả). Phase 2 (P2.10): mã QR, bản xem trước trong Zalo, kết quả theo từng từ.

**Nguyên tắc:** khi giao bài hệ thống **chụp bản sao** (snapshot) của bài. Nếu cô sửa bài sau đó, bài đã giao **không đổi**. Kết quả của bé trỏ vào snapshot. Chấm điểm ở máy chủ.

## E1. Giao bài cho lớp — `E1-GiaoBai` · 1280×900 · Phase 1

- **Mục đích:** chọn lớp, hạn và tùy chọn, tạo link.
- **Thành phần:** thanh bước (4. Xem thử và giao); “Giao bài: Con vật quanh em”; H1 “Giao cho ai, theo cách nào?” `Lớp` (**select**: “Lớp 5–7 tuổi A (18 bé)”, “Lớp 2–4 tuổi B (12 bé)”, “Lớp 8–10 tuổi C (20 bé)”); `Hình thức`: chỉ còn **“Link cho phụ huynh”** (“Cô gửi link vào nhóm Zalo. Phụ huynh mở link, đưa máy cho con chơi.”); `Hạn làm bài` (ngày); hộp kiểm `Bé chọn tên trong danh sách lớp`, `Cho phụ huynh xem kết quả sau khi bé chơi`, `Cho bé chơi lại nhiều lần`, **`Cho bé chọn phong cách (trong các style cô đã bật ở bước chọn trò chơi)`** (mới, mặc định bật; tắt thì mọi bé chơi style mặc định); nút `Tạo link giao bài` (→E2). Thẻ “Bài sẽ giao”: tên, “Nghe và chạm · 8 từ · 5–7 tuổi”, ghi chú snapshot: “Hệ thống chụp lại nội dung bài tại lúc giao. Nếu cô sửa bài sau đó, bài đã giao không bị đổi.”
- **Đã xử lý (2026-12-02):** tùy chọn “Cô chiếu lên TV” và nút `Mở chế độ lớp học` đã **bỏ khỏi E1** (TV tạm hoãn). Hộp kiểm `Bé chọn tên trong danh sách lớp` **luôn bật và không tắt được** (quyết định “bé không nhập tên tự do”) `[Suy ra]`.
- **Hành vi:** tạo `assignments` có **token ngẫu nhiên, hết hạn theo hạn làm bài, thu hồi được, giới hạn tốc độ**; giọng đọc của lần giao ghi đè bài/tài khoản (P2.05); kiểm hạn mức “link đang mở” (H2).
- **Validate `[Suy ra]`:** lớp bắt buộc; hạn ≥ hôm nay (ngày, giờ Việt Nam); bài phải đã xuất bản và của cô.
- **Đã làm ở P1.11 (2026-12-04), lệch canvas có chủ ý:** thêm khối `Giọng đọc của lần giao này` (3 ô `<select>` + Nghe thử; spec ghi giọng của lần giao ghi đè giọng bài); `Hạn làm bài` là ô ngày thật (canvas là ô chữ giữ chỗ `[ngày hết hạn]`), mặc định +7 ngày, link hết hiệu lực **cuối ngày đó** (giờ Việt Nam); thẻ "Bài sẽ giao" có `<select>` Bài giao khi cô có từ 2 bài xuất bản trở lên (canvas chỉ vào từ D7); dòng "Cô đang mở n/10 link" (hạn mức tạm trong `config/mimi.php`, H2 chưa có). Khi giao, `PublishActivity` chụp bản mới nếu bài đã sửa sau lần xuất bản gần nhất, chưa đổi gì thì dùng lại bản cũ.
- **Cờ lần giao:** `Cho bé chọn phong cách` lưu ở `assignments.kid_can_pick_style` (đè cờ của bài). `Cho bé chơi lại nhiều lần` mặc định tắt như canvas.
- **Dữ liệu:** `activity_snapshots` (tạo), `assignments`.

## E2. Gửi link vào nhóm Zalo — `Share` · 1280×900 · Phase 1 (QR ở Phase 2)

- **Mục đích:** lấy link và tin nhắn mẫu để dán vào nhóm Zalo.
- **Thành phần:** thanh bước; “Link của lớp 5–7 tuổi A”; hộp link (`[tên-miền]/b/x7Kq-2mPa`) + nút `Sao chép` (đổi nhãn khi đã chép); “Link hết hiệu lực sau hạn. Cô có thể thu hồi bất cứ lúc nào ở mục Giao bài và kết quả.”; liên kết `Xem phụ huynh sẽ thấy gì` (→F1); **“Tin nhắn mẫu cho nhóm Zalo”** (tiếng Việt, có tên bài, thời lượng, hạn, link): *“Chào các bố mẹ ạ. Cô gửi bài tiếng Anh tuần này cho các bé: Con vật quanh em. Bố mẹ bấm vào link, chọn tên con, rồi đưa điện thoại cho con chơi khoảng 5 phút nhé. Bài làm xong trước [ngày hết hạn]. Link: …”* + nút sao chép; “Link mở được trong trình duyệt của Zalo, bố mẹ không cần cài ứng dụng.” Cột phải “Bé nào đã chơi” — “13/18 bé”, danh sách bé (xanh: đã chơi, xám: chưa chơi); nút `Xem kết quả` (→E4), `Về danh sách bài đã giao` (→E3).
- **Hành vi:** sao chép vào clipboard (có dự phòng: `execCommand`, rồi bôi đen nội dung kèm câu "Cô bấm giữ vào ô link để chép nhé"); link thật là `/play/{token}` (canvas vẽ `/b/…` rút gọn; rút gọn là việc sau); `Xem phụ huynh sẽ thấy gì` mở chính link đó ở tab mới (F1 làm ở P1.12); xem trước link trong Zalo (tiêu đề, hình) cần **thẻ Open Graph** cho link; **mã QR** ở P2.10 `[ghi trong kế hoạch]`.
- **Dữ liệu:** `assignments.token`, `zalo_message`; tổng hợp attempts theo bé.

## E3. Danh sách bài đã giao — `E3-BaiDaGiao` · 1280×900 · Phase 1

- **Mục đích:** theo dõi các bài đã giao và trạng thái link.
- **Thành phần:** “Các bài cô đã giao, trạng thái link và số bé đã chơi.”; nút `Giao bài mới`; tab `Tất cả`, `Đang mở`, `Hết hạn`, `Đã thu hồi`; bảng: `Bài`, `Lớp`, `Hình thức` (“Link phụ huynh”), `Hạn`, `Đã chơi` (13/18), `Link` (trạng thái `Đang mở`/`Hết hạn`/`Đã thu hồi`), nút `Kết quả` (→E4), `Gửi link` (→E2), `Thu hồi` (hiển thị xác nhận).
- **Hành vi:** `Thu hồi` (hộp xác nhận) đặt `revoked_at`; link thu hồi/hết hạn → F2. `Gửi link` và `Thu hồi` chỉ hiện ở link `Đang mở` (canvas hiện cả ba nút ở mọi hàng; gửi/thu hồi link đã chết vô nghĩa `[Suy ra]`). Trạng thái: thu hồi thắng hết hạn. `Đã chơi` = số bé còn trong lớp có ít nhất một lượt chơi đã xong. Không còn hình thức “Chiếu lên TV” (dòng mẫu “Gia đình em” đã đổi thành “Link phụ huynh”).
- **Dữ liệu:** `assignments` + đếm attempts.

## E4. Kết quả của một bài — `E4-KetQua` · 1280×960 · Phase 1 (theo từng từ ở Phase 2)

- **Mục đích:** xem kết quả cả lớp.
- **Thành phần:** “Kết quả: Con vật quanh em” + “Lớp 5–7 tuổi A · hạn [ngày]”; nút `Tải kết quả`, `Nhắc nhóm Zalo`; 4 thẻ số: `Lượt làm` (31), `Bé đã hoàn thành` (13/18), `Điểm trung bình` (82%), `Thời gian trung bình` (4 phút); **“Tỷ lệ đúng theo từ”** (“Từ màu đỏ là từ nhiều bé làm sai, cô nên ôn lại.”): thanh % từng từ (cat 95%, dog 90%, apple 88%, bird 80%, rabbit 68%, fish 52%); bảng bé: `Bé`, `Trạng thái` (`Đã nộp` / `Đang làm` / `Chưa chơi`), `Điểm` (7/8), `Thời gian` (3:40), nút `Chi tiết` (→E5).
- **Hành vi:** `Nhắc nhóm Zalo` tạo tin nhắn nhắc (sao chép) cho các bé chưa chơi `[Suy ra]`; `Tải kết quả` xuất CSV/Excel `[Suy ra]`; **chống trùng lượt chơi**.
- **Dữ liệu:** `attempts`, `attempt_answers`; xem `data-model.md` mục 4.

## E5. Kết quả của từng bé — `E5-KetQuaBe` · 1280×900 · Phase 1

- **Mục đích:** xem từng câu của một bé.
- **Thành phần:** “Bảo An · lượt làm 1” + “Lớp 5–7 tuổi A · Con vật quanh em”; `← Về kết quả`; `Điểm` 7/8, `Thời gian` 3:40, `Chơi bằng` (“Link phụ huynh”); danh sách từng từ: “Bé chọn: cat — Đúng”; sai: “Bé chọn: bird — Sai, đáp án là fish”; ghi chú: “Đáp án đúng chỉ hiển thị cho cô. Bé chỉ thấy kết quả sau khi nộp bài. Hệ thống chấm điểm ở máy chủ.”
- **Hành vi:** chọn lượt làm khi bé chơi lại nhiều lần `[Suy ra]` (“lượt làm 1”).
- **Dữ liệu:** `attempts`, `attempt_answers`.

## Cải tiến tùy chọn

- **E2 mã QR** (P2.10). **E4 kết quả theo từng từ** (P2.10).
