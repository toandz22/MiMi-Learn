# G. Chế độ lớp học trên TV — **HOÃN SANG PHIÊN BẢN SAU**

> **Không làm ở bản đầu.** Quyết định đã chốt: chế độ lớp học trên TV (nhóm G) và phòng realtime **hoãn**. **Không viết code, route, bảng hay migration** cho G1–G4, `teacher_led`, hay realtime. Kế hoạch: ước sơ bộ sau Phase 5 (FE 10–14, BE 4–6 ngày-người, ±50%, chưa tính vào tổng).
>
> Tài liệu này chỉ **lưu lại thiết kế trên canvas** để làm sau. Đã chốt (2026-12-02): **tạm bỏ**, ẩn mọi lối vào G, giữ lại 4 màn G trên canvas để khôi phục. Trước đó mặc định đề xuất là: **ẩn mọi lối vào G** (nút ở B1, E1; thẻ ở A1 giữ nhãn “Phiên bản sau”); không tạo route.

## Lối vào trên các màn khác cần xử lý khi làm bản đầu

| Màn | Phần tử | Xử lý (Toàn chốt 2026-12-02: tạm bỏ chế độ TV) |
|---|---|---|
| A1 | Thẻ “Trên lớp — Phiên bản sau — Cô chiếu lên TV hoặc bảng” | **Đã bỏ**; thẻ thay bằng “Bé tự chọn phong cách yêu thích”; menu “Chơi ở nhà” |
| B1 | Thẻ “Chơi trên lớp bằng TV” + `Mở chế độ lớp học` | **Đã bỏ** |
| E1 | Hình thức “Cô chiếu lên TV hoặc bảng” + nút `Mở chế độ lớp học` | **Đã bỏ**; chỉ còn “Link cho phụ huynh” |
| E3 | Hình thức “Chiếu lên TV” (dòng “Gia đình em”) | Đổi thành “Link phụ huynh” |
| Bản đồ (Map) | Nhóm “G. Chế độ lớp học (TV)” và khối “Luồng chiếu TV trên lớp” | **Đã bỏ** khỏi bản đồ |
| Canvas, trang G | G1–G4 | **Giữ nguyên để khôi phục**, đổi tên trang thành “G. Hoãn sang phiên bản sau…”, tiêu đề G1–G4 có tiền tố “(Hoãn)”, có ghi chú cam; không còn liên kết từ màn khác |
| Dữ liệu | `attempts.play_mode = teacher_led` | Không tạo |

Cách **khôi phục** khi làm phiên bản sau: thêm lại thẻ ở A1/B1, tùy chọn ở E1, dòng ở E3 và nhóm G trên bản đồ (nội dung cũ có trong `mimi-learn-docs/docs/screens/g-…` và các bản docs trước ngày 2026-12-02).

## G1. Cô chuẩn bị chơi trên lớp — `G1-BatDauLop` · 1280×800

Chế độ lớp học: “Cả lớp chơi cùng nhau, cô điều khiển từng câu.” `Chuẩn bị chơi trên lớp`: `Bài` (select: Con vật quanh em, …), `Lớp` (select: “Lớp 5–7 tuổi A (18 bé)”…), hộp kiểm `Hiện đáp án sau mỗi câu`, `Gọi tên bé ngẫu nhiên từ danh sách lớp`, `Phát âm thanh trên TV`; nút `Bắt đầu`. “Cách chơi”: 1 Mở màn hình này trên TV hoặc bảng tương tác. 2 Cô nghe từ, bé lên chạm vào hình đúng. 3 Cô bấm Hiện đáp án rồi sang câu tiếp.

## G2. Màn TV: câu hỏi — `G2-TVCauHoi` · 1280×720

Nền xanh ngọc nhạt. Đầu: logo, “Con vật quanh em · Câu 3/8”, “Bé đang chơi: <tên>”. Giữa: nút loa lớn + từ cỡ **96px** (apple) + IPA 30px; 4 ô hình 230×230. Thanh dưới (nền tối): `Nghe lại`, `Gọi bé khác` | `Hiện đáp án`, `Thoát`.

## G3. Màn TV: hiện đáp án — `G3-TVDapAn` · 1280×720

Như G2 nhưng hiện đáp án (apple · quả táo) và nút `Câu tiếp`, `Kết thúc bài`, `Nghe lại`, `Gọi bé khác`.

## G4. Màn TV: tổng kết lớp — `G4-TVTongKet` · 1280×720

“Cả lớp đã học 8 từ!”; lưới các từ (cat, dog, fish, bird, rabbit, apple); khung đỏ = từ nhiều bé còn nhầm, nên ôn lại; nút `Chơi lại`, `Về trang của cô`.

## Ghi chú thiết kế cho lần làm sau `[Suy ra]`

- Chủ yếu chạy ở **frontend** (PRD): nút chạm lớn; cô có thanh công cụ (từ tiếp theo, phát lại âm thanh, hiện đáp án). “Không cần thiết bị cho bé. Không cần danh tính trẻ; có thể ghi điểm cả lớp.” (PRD bảng chế độ chơi, mục (b)).
- **Phòng chơi realtime** (mục (c) PRD: vào bằng mã, bảng xếp hạng realtime, biệt danh/avatar) chưa có màn trên canvas.
