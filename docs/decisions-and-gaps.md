# Quyết định đã chốt, chỗ không khớp, và chỗ tự suy ra

Tài liệu này dành cho người (và Claude Code) khi thấy hai nguồn nói khác nhau. **Quyết định đã chốt thắng mọi tài liệu cũ.** Nếu vướng chỗ nào dưới đây, **dừng lại và hỏi Toàn**, đừng tự chọn.

## 1. Quyết định đã chốt (nhắc lại ngắn)

Xem `prd.md` mục 1 và `CLAUDE.md`. Tóm tắt: link lớp qua Zalo, bé chọn tên từ danh sách (không gõ); một nội dung nhiều trò; ngân hàng từ chung có ảnh/âm thanh/IPA/nghĩa; giọng đọc chọn được, demo dùng speechSynthesis; **không bắt buộc AI**; miễn phí có hạn mức; Admin ≠ trang cô giáo; **TV (G) và realtime hoãn**; (2026-12-02) **bé chọn style trong tập cô bật**.

## 2. Chỗ không khớp giữa các nguồn (cần Toàn quyết hoặc xác nhận)

| # | Chỗ lệch | Nguồn A | Nguồn B | Đề xuất tạm (không tự làm khi chưa được duyệt) |
|---|---|---|---|---|
| 1 | **Số trò chơi** | Danh sách **22 kiểu trò** (gửi Toàn ngày 2026-12-01) | Tài liệu danh sách trò và kế hoạch phase: **16 trò** (N1–N5, M1–M6, L1–L5) | Đã đối chiếu trong `games.md` mục 0: 11 kiểu trong 22 ánh xạ được vào 16 trò; **11 kiểu chưa có phase/công** (Bong bóng, Chuột chũi, Tô màu, Lật thẻ hình–từ, Mê cung, Bánh xe, Bingo, Treo cổ, Ô che dần, Đua xe, Ô chữ). Chỉ làm trò có mã việc; **hỏi Toàn** có thêm phase cho 11 kiểu này không |
| 2 | **Bé tự nhập tên** | B2 canvas: “link công khai có kiểm soát, bé tự nhập tên gọi khi chơi” | Quyết định đã chốt + PRD: bé chọn tên từ danh sách | **ĐÃ GIẢI QUYẾT 2026-12-02:** Toàn chốt bỏ khối đó; đã xóa khỏi B2 canvas |
| 3 | **Lối vào TV còn trên canvas** | Canvas: B1, E1, E3 còn thẻ/nút TV; A1 có nhãn | Quyết định: TV hoãn | **ĐÃ GIẢI QUYẾT 2026-12-02:** tạm bỏ; đã gỡ khỏi A1, B1, E1, E3, bản đồ; trang G giữ để khôi phục |
| 4 | **Phase của danh sách lớp** | PRD mục 10: lớp học và giao bài ở Đợt 3 (sau link Zalo ở Đợt 2) | Kế hoạch phase: danh sách lớp tối thiểu + giao bài ở **Phase 1**; lớp đầy đủ Phase 2 | Theo kế hoạch phase (kế hoạch đã chốt chỗ này; **chưa sửa lại PRD** và chưa được Toàn đồng ý) |
| 5 | Phase của AI, PDF | PRD: AI Đợt 3, worksheet Đợt 4 | Kế hoạch: AI **Phase 4 tùy chọn**, phiếu A4 **Phase 2** | Theo kế hoạch |
| 6 | Số trò ở đợt đầu | Tài liệu danh sách trò: 7 trò đợt 1 (N1, N2, N3, M1, M3, M6, L1) | Kế hoạch: **5 trò Phase 1**; N3 và M3 sang Phase 2 | Theo kế hoạch (5 trò); cột “Đợt” của tài liệu trò chưa sửa |
| 7 | Chế độ chơi trong PRD | PRD bảng chế độ chơi liệt kê (b) “Cô điều khiển” Đợt 3, (c) phòng trực tiếp Đợt 5 | Đã hoãn cả hai | Bỏ khỏi phạm vi; `play_mode` chỉ `parent_link` |
| 8 | Vị trí chữ “bước chọn từ” ở D1 | Hướng dẫn dự án: “D1: đưa bước chọn từ ngân hàng lên đầu” là việc **còn lại** | Kế hoạch P4: “D1 đã đưa bước chọn từ lên đầu ở Phase 1” | Canvas D1 hiện **chưa** có bước đó; coi là việc còn lại; thẻ “Tự chọn từ” là đường chính |
| 9 | Nhắc “AI” ở trang chưa có AI | A1, A2, A5 quảng cáo “nhờ AI soạn bài” | AI là Phase 4 (tùy chọn) | Ẩn/ghi “sắp có” tới khi AI xong |
| 10 | Tên bảng | PRD: `vocabulary_items`, `class_students` | Prompt P0.06: `words`, `students`, `classrooms` | **ĐÃ CHỐT ở P0.06** theo prompt: `words`, `students`, `classrooms` (thêm `word_media`). Xem `docs/schema.md` mục 4 (cần Toàn duyệt) |
| 11 | Nơi repo | Bộ khởi động trước nói GitLab | CLAUDE.md/README: GitHub + GitHub Actions | Dùng GitHub (theo hướng dẫn mới nhất của Toàn) |
| 12 | Quyết định đã chốt về giọng | PRD: “mặc định Anh–Anh; hỗ trợ thêm giọng khác” | Dự án: chọn Anh–Anh/Anh–Mỹ, nam/nữ, tốc độ, tự ghi âm | Dùng bản dự án; Anh–Anh là mặc định; Anh–Mỹ ở Phase 2 (TTS) |

## 3. Việc còn mở (chưa được Toàn chốt)

1. ~~Cách đánh dấu chế độ TV (G)~~ — đã chốt 2026-12-02: tạm bỏ (xem mục 2 dòng 3).
2. Chọn **hướng giao diện nền** cho bé trong J1/J2/J3 rồi áp cho F1–F10 (hiện vẫn bảng màu cũ). **Khác với visual style K**: việc bé chọn style (F3b) đã làm xong trên canvas; J chỉ quyết định bộ da “Mặc định Mimi”. *(P1.10, 2026-12-04: chưa chờ J. “Mặc định Mimi” = diện mạo F4 hiện có của canvas, không phải J1; khi Toàn chọn J thì đổi bộ da đó, không đụng Rừng xanh.)*
3. Mở rộng panel “Đổi trò chơi” (D6) với danh sách game đầy đủ hơn (canvas mới có 5/16).
4. D1: đưa bước “chọn từ từ ngân hàng từ vựng” lên đầu.
5. Bản laptop F1–F9: canvas đã có F1L–F10L; còn dựng code responsive.
6. Cập nhật Figma và nối prototype section C–I (file Figma `NIbGOh3ObvaFNYC9kW0VX7` đã cũ so với canvas: thiếu C6–C9, màu mới, dropdown). Kế hoạch gọi là P5.08, chạy song song.
7. Sửa chỗ không khớp “danh sách lớp” trong hai tài liệu PRD (xem mục 2 dòng 4–6).
8. Cải tiến tùy chọn: D2 dán/chụp ảnh để nhập; D5/D6 xem trước trực tiếp; D7/D8 nút in; E2 mã QR; E4 kết quả theo từng từ; F4–F8 sao, tim, thử lại một lần.
9. Câu hỏi của kế hoạch phase mục 2 (đội mấy người, giáo trình, nhà cung cấp, ngân sách, hạ tầng trong/ngoài nước, người pháp lý).

## 3b. Đã chốt ngày 2026-12-02

- **Số trò chơi:** giữ nguyên (16 trò theo kế hoạch phase).
- **B2:** bỏ khối “bé tự nhập tên”; bé chỉ chọn tên từ danh sách lớp.
- **TV (G):** tạm bỏ; gỡ lối vào ở A1, B1, E1, E3, bản đồ; giữ màn G để khôi phục.
- **Bé chọn style:** được. Cô bật tập style + style mặc định ở D6; bé chọn ở F3b; nhớ theo tên bé. Giữ hồng `#dc71a5` và xanh ngọc `#64bbb8`.

## 4. Điều tôi tự suy ra vì nguồn không có

Mọi chỗ gắn `[Suy ra]` trong `docs/` là suy ra. Các nhóm lớn:

- **Phần “Hành vi”, validate, route, trạng thái lỗi** của hầu hết màn cô giáo: canvas là bản vẽ tĩnh nên chỉ cho thấy giao diện và một số tương tác mô phỏng. Tôi đọc mã canvas để lấy luật chơi F4–F10 (chính xác) nhưng validate form, thông báo lỗi, phân trang, trạng thái rỗng là suy ra.
- **Mô tả nhóm 5–7 và 8–10 và phiếu in** trong `games.md`: tài liệu gốc để trống các mục này (chỉ có bảng tổng hợp); tôi viết từ bảng và đã gắn `[Suy ra]`.
- **Bảng nền của data-model** (users, activities, questions, assignments…): PRD gốc không có; PRD bổ sung chỉ nói “thay đổi”. Cột chi tiết là đề xuất để P0.06 xuất phát.
- **Lệnh `queue:work`/`schedule:work`** ở `phases.md` mục 9 (chỗ gốc trống). Phần còn lại của `phases.md` là bản xuất nguyên văn.
- **Phép ánh xạ trò → dạng phiếu in** (`games.md` mục 8) từ cột “Phiếu in”.
- **Quan hệ “dạng câu hỏi” (7, D5) và “trò chơi” (16)** (`games.md` mục 6).
- **Phản hồi theo tuổi 5–7 (sao, tim) và 8–10 (điểm, hẹn giờ)** chi tiết: nguồn chỉ nói ngắn.
- **Font ngoài:** canvas gọi Nunito từ Google Fonts. Trên `/play/{token}` quy tắc là **không có tài nguyên bên thứ ba**, nên **tự host** Nunito (kèm subset tiếng Việt + IPA) `[Suy ra]`.
- **Số liệu minh họa** (20 AI, 50 PDF, 10 link, 500MB; “13/18”; tên bé) không phải yêu cầu.

## 5. Không có trong nguồn tôi đọc được

- PRD gốc (bản đầu). (Danh sách 22 trò đã được bổ sung vào `games.md` mục 0.)
- File Figma (đã cũ; không dùng làm nguồn).
- Quy định pháp lý chi tiết (do bộ phận pháp lý chốt, P0.05, P5.03).
- Nhà cung cấp ảnh/TTS/AI cụ thể (chọn ở P0.04, P2.04, P4.01).
