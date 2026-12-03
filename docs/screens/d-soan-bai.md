# D. Soạn bài (cô giáo)

Phase: **D1, D6, D7 ở Phase 1** (P1.08: trình tạo bài không AI); D5 sửa câu ở Phase 1 (cần để tự soạn; kế hoạch xếp D4/D5 vào P4.03 cho phần duyệt nháp AI) `[Suy ra: bản sửa câu cơ bản phải có ở Phase 1 vì “tự chọn từ” cần sửa câu]`; **D8 ở Phase 2** (P2.06); **D2, D3, D4 ở Phase 4** (AI, tùy chọn).

**Tạo bài KHÔNG bắt buộc AI.** Ba cách ra cùng một bài (chơi như game và in được thành phiếu). Khi chưa có AI (Phase 4), ẩn hoặc vô hiệu hóa thẻ “Nhờ AI soạn”.

**Khung chung (thanh bước):** `Thoát` · tên bài · `1. Nội dung` → `2. Chỉnh sửa` → `3. Đầu ra` → `4. Xem thử và giao` · trạng thái lưu. Tự lưu nháp. Thanh bước dùng cho D1–D8, E1, E2.

> Việc còn lại theo hướng dẫn dự án: **D1 đưa bước “chọn từ từ ngân hàng từ vựng” lên đầu** (hiện canvas D1 chỉ có ba thẻ chọn cách; kế hoạch P4 ghi “D1 đã đưa bước chọn từ ngân hàng lên đầu ở Phase 1”). Xem thêm các cải tiến tùy chọn cuối file.

## D1. Chọn cách tạo bài — `D1-ChonCach` · 1280×800 · Phase 1

- **Mục đích:** điểm bắt đầu của soạn bài.
- **Thành phần:** thanh bước (đang ở “1. Nội dung”, “Đã lưu nháp”); H1 “Cô muốn bắt đầu thế nào?” + “Cả ba cách đều cho ra cùng một bài, chơi được như game và in được thành phiếu.” Ba thẻ lớn: **Nhờ AI soạn** (nhãn `Gợi ý`; “Cô nói chủ đề và độ tuổi. AI ghép từ trong ngân hàng thành bản nháp để cô duyệt.”; “Nhanh nhất, phù hợp khi cần bài mới”) → D2; **Lấy từ thư viện** (“Chọn bài đã kiểm duyệt, sao chép về rồi chỉnh theo lớp của cô.”; “Phù hợp khi muốn bài có sẵn”) → C3; **Tự chọn từ** (“Cô chọn từng từ trong ngân hàng từ vựng và tự sắp xếp câu hỏi.”; “Phù hợp khi bám sát giáo trình”) → C1.
- **Hành vi / thay đổi cần làm:** thẻ **“Tự chọn từ” là đường chính ở Phase 1** (đặt đầu, không gắn nhãn “Gợi ý”; “Gợi ý” cho AI chỉ khi AI sẵn sàng). Bước chọn từ ngân hàng là **bước đầu** của luồng tự soạn.
- **Dữ liệu:** tạo `activities` nháp khi bắt đầu `[Suy ra]`.

## D2. Tạo bài bằng AI: nhập yêu cầu — `Builder` · 1280×1000 · Phase 4

- **Mục đích:** nhập yêu cầu cho AI.
- **Thành phần:** “Tạo bài bằng AI” (bước 1, “Chưa lưu”); “Cô muốn dạy gì?” + “AI chọn từ có sẵn hình và giọng đọc trong ngân hàng từ vựng.” Trường: `Chủ đề` (mẫu “Con vật quanh em”); `Nhóm tuổi` (2–4, 5–7, 8–10); `Số từ` (8); `Độ khó` (**select thật**: Dễ, Vừa, Khó); `Giọng đọc` (`Anh–Anh (mặc định)`, `Anh–Mỹ`); `Dạng câu hỏi` (hộp kiểm: Nghe và chạm, Ghép từ với hình, Đúng hay sai); `Ghi chú thêm cho AI (không bắt buộc)` (mẫu “Ưu tiên con vật nuôi trong nhà.”). Nút `Tạo bản nháp` (→D3). Panel phải “AI sẽ làm gì?”: 1 Chọn từ phù hợp tuổi trong ngân hàng; 2 Soạn câu hỏi, đáp án và lời giải; 3 Kiểm tra cấu trúc rồi lưu thành bản nháp. Khối “**AI chỉ tạo bản nháp** — Cô duyệt và sửa trước khi giao. Bài do AI soạn không tự gửi cho bé.” Và “Lần tạo bằng AI tháng này 7/20” (“Con số minh họa. Hạn mức thật sẽ chốt sau.”).
- **Hành vi:** kiểm hạn mức AI (H2); chặn khi hết, thông báo tiếng Việt (P3.04/P4.04). **Không gửi dữ liệu nhận diện của bé vào AI.**
- **Dữ liệu:** yêu cầu → hàng đợi; `usage_counters.ai_runs`.

## D3. AI đang tạo (chờ xử lý) — `D3-AIDangTao` · 1280×800 · Phase 4

- **Mục đích:** trạng thái chờ.
- **Thành phần:** “Đang xử lý”; “AI đang soạn bài” + “Chủ đề: Con vật quanh em · 8 từ · 5–7 tuổi”; danh sách 4 bước có trạng thái (Chọn từ phù hợp trong ngân hàng; Soạn câu hỏi và đáp án; Kiểm tra cấu trúc bài; Chuẩn bị hình và giọng đọc); “Thường chỉ mất ít phút. Cô có thể rời trang, bài sẽ nằm trong Bài của tôi khi xong.”; nút `Hủy`, `Xem bản nháp` (→D4, bật khi xong).
- **Hành vi:** chạy ở **hàng đợi**; rời trang vẫn chạy; hủy được; lỗi → thông báo và không trừ hạn mức `[Suy ra]`. Kết quả JSON phải qua kiểm tra cấu trúc (≥ 90% đạt).

## D4. Duyệt bản nháp AI — `D4-DuyetNhap` · 1280×1000 · Phase 4

- **Mục đích:** cô duyệt từng câu AI soạn.
- **Thành phần:** tiêu đề “Duyệt bản nháp: Con vật quanh em” + “8 câu · hình và giọng Anh–Anh đã sẵn sàng.” Danh sách câu: “Câu n · Nghe và chạm”, từ, “Đáp án: cat (con mèo)”, nút `Sửa` (→D5), `Tạo lại`, `Xóa`; “+ 3 câu nữa”. Khối “AI soạn, cần cô duyệt”: “Cô xem từng câu, sửa nếu cần. Chưa xuất bản thì bé chưa thấy.” Khối `Nhờ AI chỉnh`: `Dễ hơn`, `Khó hơn`, `Thêm 2 câu`, `Viết lại câu 3`. Nút `Tiếp: chọn đầu ra` (→D6), `Lưu nháp`.
- **Hành vi:** chỉ xuất bản sau khi cô duyệt (cờ “Cô đã duyệt nội dung AI” ở D7 phải đạt). Mỗi “nhờ AI chỉnh” tính vào hạn mức.

## D5. Sửa câu hỏi và đáp án — `D5-SoanCau` · 1280×1000 · Phase 1 (bản gọn), đủ ở 4

- **Mục đích:** soạn/sửa từng câu (chung cho tự soạn, thư viện, AI).
- **Thành phần:** danh sách câu bên trái (1 cat, 2 dog, 3 apple, 4 fish, 5 bird, 6 rabbit, `Thêm câu`); soạn “Câu 3”: `Dạng câu hỏi` (**select thật** 7 lựa chọn: Nghe và chạm vào hình đúng; Nhìn hình chọn từ đúng; Đúng hay sai; Ghép cặp từ với hình; Chọn nghĩa tiếng Việt; Điền chữ cái còn thiếu; Sắp xếp chữ cái); `Từ bé sẽ nghe` (apple) + `Nghe Anh–Anh`; `Các hình để bé chọn` (cat, apple, fish, dog; đánh dấu **Đáp án đúng**); `Đổi hình từ ngân hàng từ vựng`; `Lời giải hiện sau khi bé trả lời` (“apple nghĩa là quả táo.”); nút `Lưu câu này`, `Tiếp: chọn đầu ra` (→D6). Cột phải “Bé sẽ thấy” — **xem trước trực tiếp** (Nghe và chạm, hình apple).
- **Hành vi:** đổi dạng câu → form đổi theo schema của dạng; đáp án đúng bắt buộc đúng 1 (trừ dạng khác); hình lấy từ ngân hàng; thêm/xóa/đổi thứ tự câu. Đáp án lưu ở máy chủ, không gửi xuống player.
- **Dữ liệu:** `questions` (type, schema_version, content).

## D6. Chọn trò chơi và cài đặt — `D6-ChonTroChoi` · 1280×1600 · Phase 1 (2 style), 2 (đủ 8 style, TTS), 3 (đủ 16 trò)

- **Mục đích:** chọn **trò chơi** (đổi bằng một chạm), **visual style**, cài đặt chơi, **giọng đọc** cho bài.
- **Thành phần:**
  - “Chọn trò chơi cho bé” + “Không phải câu hỏi nào cũng hợp mọi trò. Mình chỉ hiện trò hợp với bài này.” Thẻ trò (chọn nhiều): `Nghe và chạm` (Cần hình + giọng đọc), `Đúng hay sai` (Cần hình), `Ghép cặp` (Từ 3 từ trở lên), `Thẻ học từ` (Không chấm điểm), `Trắc nghiệm chữ` (Cho bé đã đọc được). Trò không hợp bị **mờ kèm lý do tiếng Việt**.
  - **Visual style cho bé** (cập nhật 2026-12-02: cô chọn **tập style cho bé lựa chọn** và **style mặc định**): mô tả “Cô bật những style bé được chọn. Trước khi chơi, bé chọn một style trong số đó, máy nhớ theo tên bé. Câu hỏi và đáp án không đổi. Mimi vẫn đồng hành ở mọi style.” Công tắc `Cho bé tự chọn style` (Bật/Tắt; tắt = mọi bé chơi style mặc định). `<select>` “Style mặc định (bé thấy style này đầu tiên)” 9 lựa chọn: `Mặc định Mimi (hồng và xanh ngọc)`, `Rừng xanh`, `Đại dương`, `Vũ trụ`, `Công chúa kẹo ngọt`, `Nông trại`, `Khủng long`, `Thành phố xe cộ`, `Tranh bút chì` (xem `design-system.md` mục 7). Dòng “Style bé được chọn: n trên 9”. Lưới 9 ô style: chạm để **bật/tắt** style cho bé; mỗi ô có nhãn `Mặc định` / `Bé được chọn` / `Không bật`. Ô mặc định **không tắt được** (đổi mặc định thì ô mới tự được bật). Mặc định mẫu: Mimi, Rừng xanh, Đại dương, Nông trại, Khủng long bật; mặc định là Rừng xanh. Liên kết `Xem màn chơi mẫu của bé` (→K1–K8); khối “Bé sẽ thấy: <style>” (xem trước, ô đáp án đổi hình dạng); gợi ý tuổi: “bé 2–4 tuổi hợp Rừng xanh, Nông trại, Đại dương; bé 8–10 hợp Vũ trụ, Khủng long, Tranh bút chì” (đoán). Màn bé chọn: **F3b** (xem `f-be-va-phu-huynh-choi.md`).
  - **Cài đặt:** hộp kiểm `Trộn thứ tự câu hỏi`, `Trộn thứ tự đáp án`, `Giới hạn thời gian mỗi câu`, `Bật âm thanh`, `Hiện lời giải sau mỗi câu`.
  - **Giọng đọc của bài:** “Mặc định lấy từ Cài đặt tài khoản. Cô đổi riêng cho bài này nếu cần.” `Giọng` (Anh–Anh/Anh–Mỹ), `Kiểu giọng` (Nữ/Nam), `Tốc độ đọc` (Chậm/Vừa/Thường), `Nghe thử`.
  - Nút `Xem thử trò chơi` (→D7), `Làm phiếu bài tập A4` (→D8).
- **Hành vi:** mờ trò theo khai báo “cần gì” (`games.md` mục 5); đổi style **không đổi logic**; cô luôn có ít nhất 1 style bật (chính là mặc định); lưu `allowed_styles` + `visual_style` (mặc định) + cờ `kid_can_pick_style`; lần giao (E1) có thể tắt quyền chọn; ưu tiên giọng: lần giao > bài > tài khoản. Phase 1: **2 style** (Mimi/Kawaii J1 và Rừng xanh K1) nên select chỉ có các style đã làm, hoặc các style chưa làm bị khóa `[Suy ra]`. **Dropdown phải là `<select>` thật, đủ lựa chọn.**
- **Dữ liệu:** `activities` (`game_settings`, `visual_style` = mặc định, `allowed_styles`, `kid_can_pick_style`, giọng).
- **Việc còn mở:** “Mở rộng panel ‘Đổi trò chơi’ với danh sách game đầy đủ hơn” (hiện canvas chỉ có 5 trò trong tổng 16).

## D7. Xem thử trò chơi — `D7-XemThu` · 1280×900 · Phase 1

- **Mục đích:** xem đúng như bé sẽ thấy rồi giao.
- **Thành phần:** “Xem thử trước khi giao” + “Đây là màn bé sẽ thấy trên điện thoại.” Khung điện thoại (“Nghe và chạm”, từ cat); chuyển `Điện thoại` / `Máy tính bảng`; thẻ “Kiểm tra trước khi giao”: “Có hình cho 8/8 từ”, “Có giọng Anh–Anh cho 8/8 từ”, “Cô đã duyệt nội dung AI”; “Trò chơi: Nghe và chạm”; nút `Giao bài cho lớp` (→E1), `Chơi thử đầy đủ` (→màn chơi), `Quay lại chỉnh` (→D6).
- **Hành vi:** danh sách kiểm là **cổng**: thiếu hình/giọng hiển thị cảnh báo và liên kết tới từ thiếu; bài AI chưa duyệt không cho giao. Xem thử dùng **chính trình chạy game** của bé (P1.07) ở chế độ không ghi attempt `[Suy ra]`. Mục tiêu: xem thử **đúng như bé thấy**.

## D8. Phiếu bài tập A4 và tải PDF — `D8-PhieuBaiTap` · 1280×980 · Phase 2

- **Mục đích:** cấu hình phiếu in và tải PDF.
- **Thành phần/hành vi:** xem `games.md` mục 8 (khổ giấy, kiểu bài, thông tin trên phiếu, màu/trắng đen, xem trước trang n/N, tải `Phiếu của bé (PDF)` và `Bản đáp án (PDF)`, `Giao bài cho lớp`). “Phiếu dùng font tiếng Việt chuẩn và in được cả màu lẫn trắng đen. PDF được tạo sau vài giây.”
- **Hành vi kỹ thuật:** tạo PDF ở queue (Browsershot); thanh tiến độ/“đang tạo”; kiểm hạn mức PDF/tháng (H2); cache.
- **Dữ liệu:** `activities` + câu hỏi; `usage_counters.pdf_exports`.

## Cải tiến tùy chọn (từ danh sách việc còn lại, chưa chốt)

- **D2:** dán/chụp ảnh để nhập nội dung. (Tên màn là D2 theo yêu cầu; trên canvas D2 là `Builder` — AI.)
- **D5/D6:** xem trước trực tiếp (D5 đã có khung “Bé sẽ thấy”; D6 có “Bé sẽ thấy: <style>”).
- **D7/D8:** nút `In` trực tiếp.

## Đã làm ở P1.08 (trình tạo bài không AI)

Route: `/activities` (Bài của tôi: tab Nháp, Đã xuất bản), `/activities/new` (D1), `/activities/new/words` (bước chọn từ, dùng lại bộ chọn từ C1; `?activity=id` để đổi bộ từ của bài có sẵn), `/activities/{id}/games` (D6), `/activities/{id}/preview` (D7), `/activities/{id}/preview/play` (màn chơi xem thử), `POST /activities/{id}/publish`.

- **Thanh bước:** có `Thoát`, tên bài (sửa được ở D6), `1. Nội dung`, `2. Chỉnh sửa`, `3. Đầu ra`, `4. Xem thử và giao`, trạng thái lưu. `2. Chỉnh sửa` (D5) chưa có nên không bấm được (canvas không ghi nhãn, chỉ báo cho trình đọc màn hình); D6 là bước `3. Đầu ra` `[Suy ra]`. Hình theo canvas: thanh trắng toàn trang KHÔNG có thanh bên (layout `BuilderLayout`); viên bước đang ở hồng đặc, đã qua hồng nhạt, chưa tới xám nhạt; tên bài trông như chữ nhưng sửa được ngay trên thanh (D6). Bước chọn từ dùng khung C1 (có thanh bên, không thanh bước), có nút `Quay lại chỉnh` khi đang đổi bộ từ của bài.
- **D1:** ba thẻ theo thứ tự canvas (Nhờ AI soạn, Lấy từ thư viện, Tự chọn từ), cao bằng nhau; "Nhờ AI soạn" và "Lấy từ thư viện" hiện nhãn "Sắp có" (thay cho "Gợi ý" của canvas) và không bấm được. Chữ của thẻ "Tự chọn từ" sửa thành "Cô chọn từng từ trong ngân hàng từ vựng rồi chọn trò chơi cho bé." vì "tự sắp xếp câu hỏi" (D5) chưa có `[Suy ra]`. Cô đã chọn từ ở C1 thì D1 nhắc và bước chọn từ giữ nguyên các từ đó.
- **D6:** chuỗi trò luôn theo thứ tự học (N2 → N1 → M1 → M6 → L1), không theo thứ tự bấm. Trò mờ kèm lý do: thiếu từ ("Cần từ 3 từ trở lên, bài đang có 2 từ."), thiếu hình, thiếu giọng. Chuỗi gợi ý của bài mới: Thẻ học từ, Nghe và chạm, Ghép cặp (lọc theo trò hợp bài) `[Suy ra]`. Bố cục hai cột như canvas: trái là lưới thẻ trò (thứ tự hiển thị Nghe và chạm, Đúng hay sai, Ghép cặp, Thẻ học từ, Trắc nghiệm chữ; icon + mô tả như canvas) và khối Visual style; phải là Cài đặt, Giọng đọc (nhóm nút Anh–Anh/Anh–Mỹ, Nữ/Nam, Chậm/Vừa/Thường, không phải `<select>` vì canvas vẽ nút chọn một), hai nút. Style: `<select>` và lưới ô đủ 9 style của canvas, 7 style chưa làm hiện "Sắp có" và không chọn được (Phase 1 chỉ Mimi và Rừng xanh); khối điện thoại nhỏ "Bé sẽ thấy: <style>" đổi theo ô vừa chạm; liên kết `Xem màn chơi mẫu của bé` (từ P1.10) mở màn chơi thật của bài với style đang xem ở tab mới (`/activities/{id}/preview/play?style=<mã>`: hiện đúng style đó, không qua bước bé chọn). Tiêu đề Cài đặt là "Cài đặt: <trò>" khi chọn một trò, "Cài đặt: cả n trò" khi chọn nhiều `[Suy ra]`. `Giới hạn thời gian mỗi câu` và `Hiện lời giải sau mỗi câu` khóa kèm "Sắp có" (màn chơi chưa có hẹn giờ và lời giải); `Trộn thứ tự câu hỏi`, `Trộn thứ tự đáp án`, `Bật âm thanh` có tác dụng thật. `Làm phiếu bài tập A4` mờ "Sắp có" (D8, Phase 2). Mọi thay đổi tự lưu sau 0,7 giây; chuyển trang thì gửi nốt.
- **D7:** khung điện thoại (390px) hoặc máy tính bảng (768px) là một `<iframe>` chạy CHÍNH khung chạy game của bé ở chế độ xem thử (không bé, không ghi attempt). Danh sách kiểm: số từ (cổng cứng, ít nhất 3), hình, giọng, có trò hợp bài (cổng cứng). Thiếu hình hoặc giọng chỉ cảnh báo kèm liên kết tới từ thiếu: trò cần hình đã tự mờ ở D6. Giọng Phase 1 là `speechSynthesis` nên mọi từ có chữ đều "có giọng"; P2.05 đổi sang kiểm file âm thanh thật. `Xuất bản bài` tạo bản chụp; `Giao bài cho lớp` mở sau khi xuất bản và tạm trỏ trang "Sắp có" (E1 ở P1.11). Sửa bài sau khi xuất bản không đổi bản đã chụp; D7 báo "có thay đổi chưa xuất bản" và cho `Xuất bản bản mới`.
- **Chưa làm:** D5 sửa câu, D8 phiếu in, xóa/lưu trữ bài, nhân bản bài, AI và thư viện.

