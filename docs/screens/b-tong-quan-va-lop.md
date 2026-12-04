# B. Tổng quan và lớp học (cô giáo)

Phase 1 (P1.03): B1–B4 bản tối thiểu (tạo lớp, thêm bé bằng tên gọi/mã, sửa, xóa). Phase 2 (P2.11): lớp đầy đủ (nhiều lớp, nhập hàng loạt, chuyển lớp, lưu trữ lớp cũ). Layout: thanh bên cô (xem `README.md`), nội dung 1280px.

**Quy tắc dữ liệu bé (áp dụng B3, B4, mọi nơi):** chỉ lưu **tên gọi hoặc mã nội bộ**; không họ tên đầy đủ, ngày sinh, SĐT, ảnh, vị trí. Bé không có tài khoản.

## B1. Tổng quan của cô giáo — `Dashboard` · 1280×960 · Phase 1

- **Mục đích:** trang đầu sau đăng nhập; thấy việc đang giao, mở soạn bài nhanh.
- **Thành phần:** lời chào “Chào cô, hôm nay dạy gì ạ?” + “Tạo bài mới hoặc xem các bé đã chơi bài cô giao.”; nút `Tạo bài mới` (→D1). 4 thẻ số: `Lớp đang dạy` (3), `Bài đang giao` (4), `Bé đã chơi tuần này` (27), `Bài nháp chưa xuất bản` (2). Bảng “Bài đang giao” (`Xem tất cả`→E3): cột `Bài`, `Lớp`, `Hạn`, `Bé đã chơi` (13/18), nút `Xem kết quả` (→E4). Thẻ “Từ các bé hay nhầm” (fish, green, milk, rabbit) “Gợi ý để cô ôn lại trên lớp.” **Đã bỏ** thẻ “Chơi trên lớp bằng TV” (chế độ TV tạm hoãn); hàng cuối chỉ còn thẻ “Từ các bé hay nhầm”.
- **Trạng thái:** có dữ liệu; `[Suy ra]` trống (cô mới, chưa có bài → gợi ý `Tạo bài mới`).
- **Hành vi / lưu ý:** Toàn đã chốt (2026-12-02) **tạm bỏ chế độ TV**: thẻ TV được ẩn khỏi B1; không tạo route G.
- **Dữ liệu:** đếm `classrooms`, assignments đang mở (`revoked_at` null, `due_at` chưa qua), attempts tuần này (khác bé theo `student_id`), `activities.status=draft`; “từ hay nhầm” từ `attempt_answers` (xem `data-model.md` mục 4).
- **Đã làm ở P1.03** (`app/Actions/Dashboard/TeacherOverview.php`, `resources/js/pages/dashboard.tsx`): 4 thẻ số đếm thật (lớp chưa lưu trữ; bài đang giao = chưa thu hồi và chưa quá hạn, bài không có hạn vẫn tính là đang giao; bé đã chơi = số bé khác nhau có lượt chơi từ thứ Hai tuần này; bài nháp của cô). Bảng “Bài đang giao” tối đa 5 dòng, sắp theo hạn gần nhất; “Bé đã chơi” = số bé đã chơi xong / số bé của lớp. “Từ hay nhầm” = 4 từ bị trả lời sai nhiều nhất trong các bài của cô. Trạng thái trống `[Suy ra]`: bảng có Mimi và nút `Tạo bài mới`; thẻ từ hay nhầm có một câu giải thích. `Xem kết quả` ở mỗi dòng bài đang giao mở E4 (P1.13). `Từ hay nhầm` nay chỉ tính lượt **đã nộp** của bé còn trong lớp (khớp E4).

## B2. Danh sách lớp — `B2-Lop` · 1280×900 · Phase 1 (đủ ở 2)

- **Mục đích:** xem các lớp; mỗi lớp có danh sách bé và link để gửi vào nhóm Zalo.
- **Thành phần:** tiêu đề “Lớp học” + “Mỗi lớp có danh sách bé và link để cô gửi vào nhóm Zalo.”; nút `Tạo lớp mới` (→B4). Thẻ lớp: tên (“Lớp 2–4 tuổi”, “Lớp 5–7 tuổi A”, “Lớp 8–10 tuổi”), nhãn nhóm tuổi, “n bé”, “Bài gần nhất: …”, nút `Mở lớp` (→B3). **Đã bỏ** khối “Chưa muốn lập danh sách lớp? … link công khai, bé tự nhập tên” (2026-12-02): bé luôn chọn tên từ danh sách lớp.
- **Trạng thái:** có lớp; `[Suy ra]` chưa có lớp; lớp lưu trữ (P2.11).
- **Đã giải quyết (2026-12-02):** Toàn chốt bỏ khối “bé tự nhập tên” ở B2. Không có nhánh “link công khai, bé tự gõ tên”; mọi bài giao đều gắn với một lớp. Xem `../decisions-and-gaps.md` dòng 2.
- **Dữ liệu:** `classrooms` của cô + số `students`, activity gần nhất.
- **Đã làm ở P1.03** (`/classes`): thẻ lớp sắp theo tên; chưa có bài thì ghi “Chưa giao bài” `[Suy ra]`; chưa có lớp thì hiện trạng thái trống có nút `Tạo lớp mới` `[Suy ra]`.

## B3. Chi tiết lớp — `B3-ChiTietLop` · 1280×900 · Phase 1

- **Mục đích:** xem một lớp: học sinh, bài đã giao, link.
- **Thành phần:** “Lớp 5–7 tuổi A” + “18 bé · 2 bài đang giao”; nút `Thêm bé` (→B4), `Giao bài mới` (→E1). Ba tab: `Học sinh`, `Bài đã giao`, `Link của lớp`. Bảng học sinh: avatar chữ cái, `Tên gọi`, `Mã` (A01…), `Bài đã chơi` (2/2), `Điểm trung bình` (88%), `Lần chơi cuối`. Hàng chưa chơi: “–” và “Chưa chơi”. Ghi chú: “Về dữ liệu của bé: hệ thống chỉ lưu tên gọi hoặc mã nội bộ để cô theo dõi. Không lưu họ tên đầy đủ, ngày sinh hay số điện thoại.”
- **Hành vi:** tab `Link của lớp` mở/hiển thị link đang mở và `Gửi link` (→E2) `[Suy ra]`. Sửa/xóa bé; xóa bé xóa mọi kết quả của bé (xác nhận trước).
- **Dữ liệu:** `students` + tổng hợp từ `attempts` (số bài đã chơi / số bài đã giao, điểm TB, lần cuối).
- **Đã làm ở P1.03** (`/classes/{id}`): bảng học sinh trên laptop, danh sách thẻ trên điện thoại. “Bài đã chơi” = số bài khác nhau bé đã chơi xong / số bài đang giao cho lớp (bài đã thu hồi không tính); “Điểm trung bình” = trung bình `score/total` của các lượt đã xong; lượt chưa xong không tính. Mỗi bé có nút sửa tên gọi và xóa; xóa có hộp xác nhận, nói rõ kết quả cũng bị xóa. `[Suy ra]` thêm `Sửa lớp` (đổi tên lớp, nhóm tuổi) và `Xóa lớp` (xóa cả bé, bài giao, kết quả; có xác nhận) ở đầu trang. Tab `Bài đã giao` liệt kê bài giao cho lớp (tên bài, hạn, số bé đã chơi, đang mở/đã đóng). Tab `Link của lớp` hiện lời giải thích: link chỉ có khi cô giao bài (P1.11). `Thêm bé` mở `/classes/{id}/students/create` (B4 ở chế độ thêm bé: bỏ tên lớp và nhóm tuổi, giữ ô danh sách và xem trước; mã nối tiếp mã đã có).

## B4. Tạo lớp và thêm bé — `B4-TaoLop` · 1280×900 · Phase 1 (nhập hàng loạt ở 2)

- **Mục đích:** tạo lớp mới và nhập danh sách bé.
- **Thành phần:** H1 “Tạo lớp và thêm bé”; `Tên lớp` (mẫu “Lớp 5–7 tuổi A”); `Nhóm tuổi` (3 lựa chọn: `2–4 tuổi`, `5–7 tuổi`, `8–10 tuổi`); `Danh sách bé (mỗi dòng một bé)` (vùng nhiều dòng: Bảo An, Minh Khoa, …) kèm “Chỉ nhập tên gọi hoặc mã. Không nhập họ tên đầy đủ, ngày sinh, số điện thoại.”; nút `Lưu lớp`, `Hủy`. Cột phải “Xem trước danh sách”: “6 bé sẽ được thêm vào lớp.” + danh sách avatar chữ cái đầu + tên.
- **Hành vi:** xem trước cập nhật khi gõ; dòng trống bỏ qua; `[Suy ra]` cảnh báo tên trùng trong lớp (tự thêm mã), dòng quá dài, dòng có vẻ SĐT/ngày sinh (chặn hoặc nhắc). Lưu → B3.
- **Validate `[Suy ra]`:** tên lớp bắt buộc; nhóm tuổi chọn 1; mỗi dòng ≤ ~30 ký tự; tối đa ~60 bé/lớp.
- **Dữ liệu:** tạo `classrooms`, `students` (display_name, code tự sinh A01…).
- **Phase 2 (P2.11):** nhập 30 bé từ file trong 1 phút.
- **Đã làm ở P1.03** (`app/Actions/Classrooms/`, `app/Rules/StudentRoster.php`; bản xem trước phía trình duyệt: `resources/js/lib/roster.ts`): dòng trống bị bỏ, khoảng trắng thừa được dọn; mỗi dòng tối đa 30 ký tự; **chặn** dòng giống số điện thoại (từ 7 chữ số trở lên) hoặc ngày sinh (5/3/2019, 2019-03-05…) và báo rõ số dòng; tối đa 60 bé/lớp (tính cả bé đã có khi thêm); mã tự sinh A01, A02… theo số lớn nhất đã có + 1; tên trùng trong lớp (không phân biệt hoa thường) thì tự thêm mã vào tên: “Bin”, “Bin (A02)”. Cô được tạo lớp với danh sách rỗng rồi thêm bé sau. Xem trước cập nhật khi gõ, đánh dấu dòng lỗi bằng chữ và biểu tượng (không chỉ bằng màu). Server luôn là nơi quyết định.
