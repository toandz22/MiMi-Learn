# Kế hoạch phase và ước lượng – Nền tảng game và phiếu bài tập tiếng Anh cho trẻ

> Nguồn: tài liệu Docs "Kế hoạch phase và ước lượng" (https://claude.ai/artifact/9EFmZhEYGUNZGZ7JVfVfB6), xuất ngày 2026-12-02. Mã việc `Px.yy` là mã dùng trong `PROMPTS.md` và tên nhánh/commit. Bản gốc trên claude.ai có thể mới hơn; khi lệch, hỏi Toàn.

## 1. Tóm tắt

Làm theo 6 phase, mỗi phase kết thúc ở một cổng có cô giáo và bé thật dùng thử. Với đội 3 người, bản thử cho cô giáo thật (hết Phase 1) sau khoảng 4,5–7 tháng, ra mắt miễn phí có hạn mức sau khoảng 11–16 tháng. Tổng công khoảng 461–621 ngày-người cho mọi vai trò khi chưa có AI, 500–671 khi có AI.

| Phase | Kết quả cô và bé nhận được | Ngày-người | Cổng để qua phase |
|---|---|---|---|
| 0. Chuẩn bị | Nền kỹ thuật, nguồn ảnh, rà soát pháp lý, 100 từ đầu | 25–39 | Chạy được CI; biên bản test Zalo thật |
| 1. MVP lát dọc | Cô tạo bài, gửi link Zalo, bé chơi 5 trò, cô xem kết quả | 159–215 | 3–5 cô và ít nhất 10 bé hoàn thành một vòng thật |
| 2. Nội dung đầy đủ và phiếu in | Tìm ảnh, nhập file, ghi âm, giọng Anh–Mỹ, phiếu A4 PDF, 11 trò, 8 style | 139–183 | Cô in phiếu thật và cho bé chơi thật |
| 3. Thư viện, kiểm duyệt, hạn mức, quyền riêng tư | Thư viện chung, admin đủ, xóa dữ liệu bé, đủ 16 trò | 86–115 | Qua rà soát giấy phép; xóa bé xóa hết dữ liệu |
| 4. AI tạo bài (tùy chọn) | Cô nhập yêu cầu, duyệt bản nháp AI | 39–50 | 50 bài thử đạt ≥ 90% đúng cấu trúc |
| 5. Ra mắt có hạn mức | Beta kín 10–20 cô rồi mở đăng ký | 52–69 | ≥ 70% cô tạo được bài đầu; không sự cố chặn 2 tuần |

Cách đọc: số là ngày làm việc tập trung của một người, chưa tính họp và sửa lỗi; mục 6 đã cộng dự phòng khi đổi ra tuần lịch. Mỗi việc có ô tick, mã việc, màn trên canvas, ước lượng, việc cần có trước và tiêu chí xong. Chế độ TV (nhóm G) và phòng realtime đã hoãn theo quyết định, chỉ ước sơ bộ ở cuối mục 4. Đây là bản nháp dựa trên giả định ở mục 2; mục 2 có 8 câu cần Toàn xác nhận.

## 2. Giả định và câu hỏi cần Toàn xác nhận

Kế hoạch chạy được ngay với các giả định dưới đây; câu nào trả lời khác thì số tuần ở mục 6 đổi theo.

| Giả định | Nếu khác thì |
|---|---|
| Canvas hiện tại là bản thiết kế chuẩn; không thiết kế lại từ đầu | Thêm công thiết kế ở mỗi phase |
| F1–F9 làm một bản responsive cho điện thoại và laptop, không làm hai bản riêng | Thêm khoảng 15–20 ngày FE ở Phase 1 |
| Đội dev gồm người PHP làm cả backend lẫn frontend; thiết kế và nội dung (từ, ảnh, âm thanh) do người ngoài đội làm, có công riêng ở bảng mục 5 | Nếu dev tự làm nội dung, cộng 49–69 ngày |
| Một ngày-người là ngày làm việc tập trung; mỗi người có khoảng 3,75 ngày hiệu quả mỗi tuần sau họp, review, sửa lỗi nhỏ | Năng suất khác thì nhân lại số tuần |
| Dự phòng 20% (thấp) đến 30% (cao) công dev cho lỗi và thay đổi yêu cầu | Chắc chắn hơn thì giảm; scope còn đổi thì tăng |
| Cô giáo và nhóm thử có sẵn: 3–5 cô ở Phase 1, 10–20 cô ở beta | Không có nhóm thử thì Phase 1 và 5 không đo được cổng |
| Mỗi cổng cần 1–2 tuần lịch để các cô thử và đội sửa | Cô bận hơn thì kéo dài |
| Tạo bài không bắt buộc AI, AI để Phase 4 | Muốn AI sớm thì kéo Phase 4 lên trước Phase 3, thêm 39–50 ngày vào mốc ra mắt |

Câu hỏi cần Toàn trả lời (làm tiếp không cần chờ):

- Đội có bao nhiêu người, vai trò nào (BE, FE, QA, thiết kế)? Kế hoạch đang tính 2, 3 và 5 người.
- Ngày mong muốn cho bản thử với cô giáo và ngày ra mắt? Hiện chưa có nên mục 6 chỉ ghi số tháng từ lúc bắt đầu.
- Chốt stack Laravel + Inertia/React + MySQL + Filament cho admin như mục 3, hay muốn đổi?
- Ai làm nội dung (300 từ đầu, ảnh, âm thanh) và ai duyệt giấy phép?
- Gắn unit theo giáo trình nào trước (Global Success, Family and Friends, Cambridge Young Learners)?
- Ngân sách mỗi tháng cho hạ tầng, TTS cloud, kho ảnh và AI khoảng bao nhiêu? Quyết định chọn nhà cung cấp và hạn mức ở Phase 2, 3, 4.
- Hạ tầng đặt ở trong nước hay nước ngoài? Ảnh hưởng yêu cầu lưu dữ liệu trẻ em và rà soát pháp lý ở Phase 0.
- Ai chịu trách nhiệm rà soát pháp lý dữ liệu trẻ em và giấy phép hình ảnh?

## 3. Công nghệ đề xuất

Chọn Laravel làm lõi vì đội PHP đã quen, có sẵn hàng đợi, giới hạn tốc độ, phân quyền, và phần lớn sản phẩm là CRUD cộng một trình chạy game ở phía trình duyệt. Đây là đề xuất, Toàn đổi được ở câu hỏi mục 2.

| Lớp | Chọn | Lý do |
|---|---|---|
| Backend | Laravel 12, PHP 8.3, Pest để test | Đội quen PHP; queue, rate limit, policy có sẵn |
| CSDL và cache | MySQL 8, Redis (cache, queue, giới hạn tốc độ) | Đội quen MySQL; Redis cho hàng đợi PDF, TTS, ffmpeg |
| Trang cô giáo | Inertia.js + React (Laravel React starter kit) + Tailwind trong cùng repo | Không cần API riêng; CRUD nhanh; dùng chung React với game |
| Trò chơi của bé | React tách bundle riêng (đường /play/{token}), mỗi trò một chunk; CSS, SVG và Web Audio, chưa dùng engine game nặng | Máy yếu và trình duyệt Zalo cần gói nhẹ; không cần Phaser cho trò chạm và chọn |
| Trang Admin | Filament 3, panel riêng /admin, vai trò riêng | Tiết kiệm khoảng 30–40% công so với tự dựng; chấp nhận giao diện không giống canvas I từng điểm ảnh |
| Lưu trữ | Kho tương thích S3 (R2 hoặc S3) và CDN; ảnh xử lý ra WebP nhiều cỡ | Ảnh và âm thanh nhiều, cần rẻ và nhanh |
| Âm thanh | Phase 1 speechSynthesis; Phase 2 TTS cloud có cache theo từ và giọng, ghi âm bằng MediaRecorder và ffmpeg | Khớp quyết định đã chốt; có dự phòng khi máy không có giọng |
| Phiếu in | Browsershot (Chromium không giao diện) chạy ở queue riêng | Font, IPA và CSS in A4 đẹp hơn Dompdf |
| Ảnh bên thứ ba | Bộ chuyển đổi nguồn ảnh, chọn nguồn ở Phase 0 | Đổi nguồn không đụng giao diện; lưu giấy phép theo từng ảnh |
| AI (Phase 4) | Bộ chuyển đổi nhà cung cấp LLM, trả JSON có kiểm tra cấu trúc | Không khóa một nhà cung cấp; chạy ở queue |
| Vận hành | Apache localhost trước, Docker và GitHub Actions khi lên server, Sentry, đo sự kiện (PostHog hoặc bảng riêng), sao lưu hằng ngày | Đủ cho giai đoạn miễn phí có hạn mức |

Ba nguyên tắc kỹ thuật cần giữ từ đầu, vì sửa sau rất tốn:

- Bé không có tài khoản; link lớp mang token, có hạn, thu hồi được, giới hạn tốc độ, và bé chỉ chọn tên trong danh sách.
- Khi publish, lưu bản chụp cố định của bài (activity_snapshots); kết quả của bé trỏ vào bản chụp, không trỏ vào bài đang sửa.
- Mọi ảnh và âm thanh đều gắn giấy phép (asset_licenses) ngay từ khi vào kho.

## 4. Các phase và việc theo thứ tự

Làm từ trên xuống dưới; việc nào ghi "Cần có trước" thì chờ việc đó xong. Công ghi theo vai trò: BE backend, FE frontend, TK thiết kế, ND nội dung, QA kiểm thử, HT hạ tầng.

### Phase 0. Chuẩn bị (2 tuần)

**Mục tiêu.** Chốt công nghệ, dựng nền, loại bỏ rủi ro lớn trước khi viết tính năng.

**Phạm vi.** Repo, CI, design system, schema DB, spike Zalo, nguồn ảnh, rà soát pháp lý, 100 từ đầu.

**Màn trên canvas.** Không có màn mới; dùng canvas làm chuẩn.

**Rủi ro.** Trình duyệt Zalo lỗi âm thanh trên một số máy; giấy phép ảnh chưa rõ.

**Việc theo thứ tự làm** (tick khi xong; số là ngày-người, nhỏ nhất–lớn nhất):

- **P0.01** Cài và chốt môi trường: PHP 8.3, Composer, Node 20+, MySQL 8, Apache localhost trỏ vào thư mục public; tạo dự án Laravel 12 với React starter kit (Inertia); CI chạy lint và test. Màn: —. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1–1,5 ngày. Cần có trước: —. Xong khi: mở http://localhost thấy trang Laravel; npm run dev chạy; CI xanh trên mỗi PR.
- **P0.02** Design system bằng code (React + Tailwind): token màu #dc71a5 và #64bbb8, nút và ô bóng 3D, select thật, thẻ, modal. Màn: A–E, J1. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1,5–3 ngày. Công khác: thiết kế 1–2 ngày. Cần có trước: P0.01. Xong khi: trang mẫu hiển thị đủ component, khớp canvas.
- **P0.03** [Dời sang bước test P1.17; chưa làm khi còn hoàn thiện trên localhost] Spike trình duyệt trong Zalo (Android và iPhone thật): speechSynthesis, tự phát âm thanh, rung, lật thẻ. Màn: F3, F4. Ai làm: Claude viết trang thử; Toàn thử trên máy thật. Công code của Toàn: 1–1,5 ngày. Công khác: test 1–2 ngày. Cần có trước: P0.01. Xong khi: biên bản ghi rõ máy nào chạy được, máy nào lỗi, cách xử lý.
- **P0.04** Chọn nguồn ảnh miễn phí (giấy phép, giới hạn gọi API, điều kiện ghi nguồn) và gọi thử. Màn: C7. Ai làm: Claude gọi thử; Toàn chọn nguồn. Công code của Toàn: 0,5–1 ngày. Công khác: nội dung 1 ngày. Cần có trước: —. Xong khi: có danh sách giấy phép được phép dùng; gọi thử trả ảnh kèm tác giả và giấy phép.
- **P0.05** Rà soát pháp lý dữ liệu trẻ em (Nghị định 13) và giấy phép ảnh, âm thanh: bản yêu cầu và chính sách lưu, xóa. Màn: H3. Ai làm: người phụ trách pháp lý. Công khác: 2–3 ngày. Cần có trước: —. Xong khi: có checklist pháp lý để làm theo; có người chịu trách nhiệm ký duyệt.
- **P0.06** Schema DB v1 theo PRD mục 8 (từ vựng, media, giấy phép, activity, snapshot, lớp, bé, assignment, attempt, usage) và seeder. Màn: —. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1,5–2 ngày. Cần có trước: P0.01. Xong khi: migration chạy sạch, seeder đổ được 100 từ.
- **P0.07** Chuẩn bị 100 từ đầu tiên (5 chủ đề): ảnh, IPA, nghĩa, loại từ, giấy phép. Màn: C1. Ai làm: người làm nội dung. Công khác: 5–8 ngày. Cần có trước: P0.04. Xong khi: 100 từ đủ ảnh, nghĩa, IPA, giấy phép, đã người thứ hai duyệt.
- **P0.08** Chốt danh sách sự kiện đo lường (mở link, chọn bé, bắt đầu, hoàn thành, lỗi âm thanh). Màn: —. Ai làm: Claude viết, Toàn duyệt. Công code của Toàn: 0,5–1 ngày. Cần có trước: P0.06. Xong khi: tài liệu 1 trang dùng khi làm Phase 1.

**Tổng phase 0:** code của Toàn 6–10 ngày; test 1–2, thiết kế 1–2, nội dung (kể cả pháp lý) 8–12 ngày.

**Cổng 0:** chạy được ứng dụng mẫu có CI, có biên bản Zalo thật, đã chọn nguồn ảnh.

### Phase 1. MVP lát dọc

**Mục tiêu.** Một vòng trọn vẹn: cô tạo bộ từ, chọn trò, gửi link lớp, bé chơi, cô xem kết quả.

**Phạm vi.** Tài khoản cô, lớp tối thiểu, ngân hàng từ (nhập sẵn), thêm từ thủ công, 5 trò, 2 style, giọng speechSynthesis, giao bài và link Zalo, kết quả, admin tối thiểu. Tìm ảnh ngoài, nhập file, ghi âm và phiếu in để Phase 2.

**Màn trên canvas.** A1–A5, B1–B4, C1, C2, C6, D1, D6, D7, E1–E5 (bản gọn), F1–F9 và F1L–F9L, I1–I3, J1, K1.

**Rủi ro.** Hiệu năng máy yếu, lỗi trình duyệt Zalo, ảnh không đồng đều, phình scope (cô xin thêm trò, thêm style).

**Việc theo thứ tự làm:**

- **P1.01** Tài khoản cô giáo: đăng ký, đăng nhập, quên mật khẩu, xác nhận email. Màn: A2, A3, A4. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2,5–4 ngày. Cần có trước: P0.06. Xong khi: cô đăng ký, vào được, đặt lại mật khẩu bằng email.
- **P1.02** Trang giới thiệu bản gọn và làm quen lần đầu 3 bước. Màn: A1, A5. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1,5–3 ngày. Cần có trước: P0.02. Xong khi: trang giới thiệu chạy trên điện thoại và laptop; cô mới đi hết 3 bước.
- **P1.03** Lớp học tối thiểu: tạo lớp, thêm bé bằng tên gọi hoặc mã, sửa, xóa; tổng quan của cô. Màn: B1–B4. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 4,5–8 ngày. Cần có trước: P1.01. Xong khi: cô tạo lớp, thêm 10 bé, sửa và xóa được; bé chỉ có tên gọi, không nhập tự do.
- **P1.04** Ngân hàng từ vựng: danh sách, lọc theo chủ đề, tuổi, unit; chọn từ; chi tiết từ (từ nhập sẵn bằng seeder và admin). Màn: C1, C2. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3,5–5,5 ngày. Cần có trước: P0.06, P0.07. Xong khi: cô lọc và chọn 10 từ, xem chi tiết có ảnh, IPA, nghĩa, nghe giọng.
- **P1.05** Cô thêm từ thủ công và tải ảnh lên (cắt, nén, WebP nhiều cỡ). Màn: C6. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3,5–6,5 ngày. Cần có trước: P1.04. Xong khi: từ mới có ảnh xuất hiện trong ngân hàng của cô, ảnh dưới 200KB.
- **P1.06** Giọng đọc bản đầu: chọn Anh–Anh hoặc Anh–Mỹ, nam hoặc nữ, tốc độ; dùng speechSynthesis, có dự phòng khi máy không có giọng. Màn: D6, F3. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1,5–3 ngày. Cần có trước: P0.01. Xong khi: đổi giọng và tốc độ có hiệu lực khi bé chơi; máy không có giọng thì hiện thông báo, không treo.
- **P1.07** Khung chạy trò chơi dùng chung (React): luồng câu hỏi, phản hồi đúng sai, linh vật Mimi, tiến độ, ghi attempt, gửi lại khi mất mạng. Màn: F3, F4, F8. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3,5–6,5 ngày. Cần có trước: P0.02. Xong khi: một trò mẫu chạy mượt trên máy yếu; mất mạng 10 giây vẫn lưu được kết quả.
- **P1.08** Trình tạo bài không AI: chọn từ trước, chọn trò chơi và cài đặt, xem thử; lưu activity và bản chụp cố định khi publish. Màn: D1, D6, D7. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 4,5–7,5 ngày. Cần có trước: P1.04, P1.07. Xong khi: cô tạo bài từ 10 từ, chuyển trò bằng một chạm, xem thử đúng như bé thấy.
- **P1.09** Năm trò đầu: Nghe và chạm (N1), Thẻ học từ (N2), Ghép cặp từ và hình (M1), Đúng hay sai (M6), Trắc nghiệm chữ (L1). Màn: F4–F7. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3,5–6,5 ngày. Công khác: test 3–4 ngày. Cần có trước: P1.07. Xong khi: mỗi trò chơi trọn một bài, tải dưới 60 giây trên 4G, đúng và sai hiển thị như canvas.
- **P1.10** Hai visual style đầu: Kawaii (J1) và Rừng xanh (K1); đổi style bằng cài đặt, không đổi logic. Màn: J1, K1. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1,5–2,5 ngày. Công khác: thiết kế 2–3 ngày. Cần có trước: P1.07. Xong khi: cùng một bài đổi được 2 style, hình dạng ô đáp án đổi theo style. Cô chọn tập style cho bé và style mặc định (D6); chip “Phong cách” ở F3 chỉ hiện khi cô bật ≥ 2 style.
- **P1.11** Giao bài: chọn lớp, hạn, giọng; tạo link lớp có token, hết hạn, thu hồi, giới hạn tốc độ; nội dung gửi Zalo; danh sách bài đã giao. Màn: E1–E3. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3,5–6,5 ngày. Cần có trước: P1.03, P1.08. Xong khi: cô tạo link, dán vào Zalo; thu hồi thì link báo hết hạn.
- **P1.12** Phụ huynh và bé: mở link, chọn tên bé, sẵn sàng chơi, link hết hạn, hoàn thành, cổng phụ huynh xem kết quả; một bản responsive cho điện thoại và laptop. Màn: F1–F3, F8, F9 và bản laptop F1L–F9L. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 5–8,5 ngày. Cần có trước: P1.07, P1.11. Xong khi: cùng một giao diện chạy tốt trên điện thoại 390px và laptop 1440px; bé chơi không cần tài khoản.
- **P1.13** Kết quả cho cô: theo bài và theo từng bé; chống trùng lượt chơi. Màn: E4, E5. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2,5–4,5 ngày. Cần có trước: P1.12. Xong khi: cô thấy ai đã làm, đúng bao nhiêu, bé nào chưa mở.
- **P1.14** Admin tối thiểu (Filament, panel /admin, tách khỏi React): tổng quan, duyệt và sửa từ, hình, giấy phép. Màn: I1–I3. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2–3,5 ngày. Cần có trước: P0.06. Xong khi: quản trị viên sửa từ, thay ảnh, đổi giấy phép; cô không vào được trang này.
- **P1.15** Đo lường sự kiện và ghi log lỗi âm thanh vào DB (Sentry khi có server). Màn: —. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1,5–3 ngày. Cần có trước: P0.08. Xong khi: bảng điều khiển thấy số mở link, hoàn thành, lỗi theo máy.
- **P1.16** Chạy qua HTTPS tunnel (Cloudflare Tunnel hoặc ngrok) để thử điện thoại; dữ liệu demo; chạy queue và scheduler ở máy. Màn: —. Ai làm: Claude viết hướng dẫn; Toàn cài. Công code của Toàn: 0,5–1 ngày. Cần có trước: P0.01. Xong khi: điện thoại mở được link lớp qua HTTPS; queue xử lý được ảnh.
- **P1.17** Kiểm thử: kế hoạch test, e2e luồng chính (Playwright), test trên Zalo thật và máy yếu. Màn: —. Ai làm: Claude viết e2e; Toàn và người test thiết bị thật. Công code của Toàn: 1,5–3 ngày. Công khác: test 8–12 ngày. Cần có trước: P1.12. Xong khi: luồng cô tạo bài tới bé chơi tới cô xem kết quả pass trên 4 máy thật.
- **P1.18** Nội dung: nâng lên 300 từ, 12 chủ đề, ảnh một bộ phong cách thống nhất. Màn: C1. Ai làm: người làm nội dung. Công khác: 10–15 ngày. Cần có trước: P0.07. Xong khi: 300 từ đủ ảnh, IPA, nghĩa, giấy phép, đã duyệt.
- **P1.19** Thử nghiệm với 3–5 cô và ít nhất 10 bé thật; ghi lại lỗi và sửa. Màn: —. Ai làm: Toàn cùng 3–5 cô, Claude sửa lỗi. Công code của Toàn: 2–3,5 ngày. Công khác: test 3–4 ngày. Cần có trước: P1.17, P1.18. Xong khi: ≥ 10 bé hoàn thành bài; lỗi chặn đã sửa; cô đánh giá dùng được.

**Tổng phase 1:** code của Toàn 48,5–86,5 ngày; test 14–20, thiết kế 2–3, nội dung 10–15 ngày.

**Cổng 1:** 3–5 cô thật tạo bài, 10 bé thật hoàn thành, cô xem được kết quả.

### Phase 2. Nội dung đầy đủ và phiếu in

**Mục tiêu.** Cô có đủ công cụ tạo nội dung và in phiếu; bé có đủ loại trò theo tuổi.

**Phạm vi.** Tìm ảnh ngoài, nhập file mẫu, ghi âm giọng cô, TTS cloud, chọn giọng, phiếu A4 PDF, 6 trò thêm (tổng 11), phản hồi theo tuổi, 8 style, lớp đầy đủ.

**Màn trên canvas.** C6–C9, D6, D8, E2, E4, B2–B4, F4–F8, F10, K1–K8.

**Rủi ro.** Chất lượng in A4, ghi âm trên Safari iPhone, chi phí TTS, khối lượng nội dung.

**Việc theo thứ tự làm:**

- **P2.01** Tìm ảnh realtime từ thư viện bên thứ ba, lưu giấy phép và ghi nguồn. Màn: C7. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2,5–5 ngày. Cần có trước: P1.05, P0.04. Xong khi: chọn ảnh từ kết quả tìm, ảnh về kho của mình kèm giấy phép.
- **P2.02** Nhập từ vựng từ file mẫu (CSV hoặc Excel): tải mẫu, kiểm tra lỗi từng dòng, xem trước, gắn ảnh theo từ khóa hoặc URL. Màn: C8. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3,5–6 ngày. Cần có trước: P1.05. Xong khi: nhập 100 từ một lần, báo rõ dòng lỗi, không tạo trùng.
- **P2.03** Cô ghi âm giọng đọc: ghi, nghe lại, ghi lại, chuyển mã âm thanh (ffmpeg cài trên máy), chạy được trên Safari iPhone (cần HTTPS tunnel, P1.16). Màn: C9. Ai làm: Claude viết, Toàn duyệt và thử trên máy thật. Công code của Toàn: 3,5–6 ngày. Công khác: test 2–3 ngày. Cần có trước: P1.05, P1.16. Xong khi: cô ghi 10 từ, bé nghe đúng giọng cô; Safari và Chrome Android đều ghi được.
- **P2.04** TTS cloud: tạo âm thanh Anh–Anh, Anh–Mỹ, nam, nữ; lưu cache theo từ và giọng; giữ speechSynthesis làm dự phòng. Màn: D6, H1. Ai làm: Claude viết, Toàn duyệt và chọn nhà cung cấp. Công code của Toàn: 3–5 ngày. Cần có trước: P1.06. Xong khi: từ đã tạo âm thanh thì không gọi lại; chi phí ký tự mới được đếm theo cô.
- **P2.05** Chọn giọng ở cấp tài khoản, bài, lần giao (ưu tiên: lần giao, bài, tài khoản). Màn: D6, E1, H1. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2–3 ngày. Cần có trước: P2.04. Xong khi: đổi giọng ở một cấp thì bé nghe đúng theo thứ tự ưu tiên.
- **P2.06** Phiếu bài tập A4 xuất PDF kèm đáp án: nối cặp, khoanh, tô, điền chữ; Browsershot (Chromium cài trên máy) chạy ở queue. Màn: D8. Ai làm: Claude viết; Toàn in thử ra giấy. Công code của Toàn: 4,5–8 ngày. Công khác: test 3–4, thiết kế 3–4 ngày. Cần có trước: P1.08. Xong khi: in thử trên giấy A4 và máy in thật: không lệch lề, ảnh nét, có đáp án.
- **P2.07** Sáu trò thêm: Lật cặp hình (N3), Bỏ vào giỏ (N4), Chọn hình theo từ (M2), Ghép chữ (M3), Chữ cái đầu tiên (M4), Điền chữ thiếu (M5). Màn: F4–F7. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 5–9 ngày. Công khác: test 3–4 ngày. Cần có trước: P1.09. Xong khi: mỗi trò chạy với style đã có; phù hợp nhóm tuổi theo tài liệu danh sách trò.
- **P2.08** Phản hồi theo tuổi: 2–4 chỉ khen và thử lại; 5–7 có sao và tim, thử lại một lần; 8–10 có điểm và hẹn giờ tùy chọn; bản đồ chặng nhóm 5–7. Màn: F4–F8, F10. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2,5–5 ngày. Cần có trước: P1.07. Xong khi: mỗi nhóm tuổi thấy đúng kiểu phản hồi; nhóm 2–4 không có điểm thua.
- **P2.09** Năm style còn lại: Vũ trụ, Công chúa kẹo ngọt, Nông trại, Khủng long, Thành phố xe cộ, Bút chì (K3–K8); chọn style ở D6; **bé chọn style ở F3b** (nhớ theo tên bé, `students.preferred_style`). Màn: K3–K8, D6, F3b. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3–5 ngày. Công khác: thiết kế 6–8 ngày. Cần có trước: P1.10. Xong khi: tám style đổi được; ảnh nền và hình dạng ô nhẹ, tải dưới 1,5MB mỗi style.
- **P2.10** Gửi link: mã QR, bản xem trước trong Zalo; kết quả theo từng từ. Màn: E2, E4. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3–5 ngày. Cần có trước: P1.13. Xong khi: cô thấy từ nào cả lớp hay sai nhất.
- **P2.11** Lớp học đầy đủ: nhiều lớp, nhập danh sách bé hàng loạt, chuyển lớp, lưu trữ lớp cũ. Màn: B2–B4. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2,5–4 ngày. Cần có trước: P1.03. Xong khi: nhập danh sách 30 bé từ file trong 1 phút.
- **P2.12** Nội dung: nâng lên 600–800 từ theo unit đã chọn; ghi âm mẫu; bộ bài mẫu cho từng nhóm tuổi. Màn: C1, C3. Ai làm: người làm nội dung. Công khác: nội dung 15–20 ngày. Cần có trước: P1.18. Xong khi: có ít nhất 30 bài mẫu, 10 bài mỗi nhóm tuổi.
- **P2.13** Kiểm thử đợt 2 và thử với cô, ghi chú in thật. Màn: —. Ai làm: Toàn và người test; cô thử, Claude sửa lỗi. Công code của Toàn: 2,5–4 ngày. Công khác: test 8–10 ngày. Cần có trước: P2.06, P2.07. Xong khi: các cô in phiếu và cho bé chơi thật; không lỗi chặn.

**Tổng phase 2:** code của Toàn 37,5–65 ngày; test 16–21, thiết kế 9–12, nội dung 15–20 ngày.

**Cổng 2:** các cô in phiếu thật, cho bé chơi thật, thu âm giọng đọc dùng được.

### Phase 3. Thư viện chung, kiểm duyệt, hạn mức và quyền riêng tư

**Mục tiêu.** Chuẩn bị mở ra ngoài nhóm thử: nội dung có kiểm duyệt, dữ liệu trẻ em an toàn, chi phí có trần.

**Phạm vi.** Thư viện chung, kiểm duyệt, admin đầy đủ, hạn mức, xóa dữ liệu bé, 5 trò cuối (đủ 16), tối ưu hiệu năng, rà soát giấy phép.

**Màn trên canvas.** C3–C5, I1, I3–I6, H1–H4, F4–F7.

**Rủi ro.** Nội dung công khai vi phạm bản quyền, quy định dữ liệu trẻ em, hiệu năng.

**Việc theo thứ tự làm:**

- **P3.01** Thư viện chung: xem, tìm, xem trước, nhân bản bài; xuất bản bài của cô lên thư viện; Bài của tôi. Màn: C3–C5. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 4,5–8 ngày. Cần có trước: P2.06. Xong khi: cô lấy bài từ thư viện về sửa; bài gốc không bị đổi.
- **P3.02** Kiểm duyệt: báo cáo nội dung, duyệt hình, gỡ bài, ghi lý do. Màn: I4. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2,5–4 ngày. Cần có trước: P3.01. Xong khi: bài bị báo cáo biến khỏi thư viện trong vài phút sau khi quản trị gỡ.
- **P3.03** Admin đầy đủ: quản lý cô giáo (khóa, mở), hạn mức và cấu hình. Màn: I1, I5, I6. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3–5,5 ngày. Cần có trước: P1.14. Xong khi: quản trị khóa một cô thì cô đó không đăng nhập được.
- **P3.04** Hạn mức sử dụng: bộ đếm theo cô và kỳ (TTS mới, PDF, AI), chặn khi quá, thông báo trước khi hết. Màn: H2. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3–5 ngày. Cần có trước: P2.04, P2.06. Xong khi: vượt hạn mức hiện thông báo tiếng Việt, không lỗi trắng trang.
- **P3.05** Tài khoản, quyền riêng tư: xuất và xóa dữ liệu của bé, chính sách lưu trữ tự động, đăng xuất. Màn: H1, H3, H4. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3,5–5,5 ngày. Cần có trước: P0.05. Xong khi: cô xóa bé thì kết quả của bé bị xóa khỏi hệ thống và bản sao lưu theo quy định.
- **P3.06** Năm trò cuối: Chạm màu và số (N5), Sắp xếp câu (L2), Điền từ vào câu (L3), Nghe và viết (L4), Đúng sai về câu (L5). Màn: F4–F7. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 4,5–8 ngày. Công khác: test 3–4 ngày. Cần có trước: P2.07. Xong khi: đủ 16 trò; Nghe và viết ghi rõ cần bàn phím, ẩn trên máy không hợp.
- **P3.07** Rà soát giấy phép toàn bộ ảnh và âm thanh; trang ghi nguồn; quy trình gỡ bỏ. Màn: I3. Ai làm: người làm nội dung; Claude làm trang ghi nguồn. Công code của Toàn: 1–1,5 ngày. Công khác: nội dung 5–8 ngày. Cần có trước: P2.12. Xong khi: không còn tài sản thiếu giấy phép; trang ghi nguồn công khai.
- **P3.08** Hiệu năng: ảnh WebP theo cỡ màn, tải lười, cache tài sản (PWA nhẹ), đo trên máy yếu qua tunnel. Màn: F4–F7. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2,5–5 ngày. Cần có trước: P2.09. Xong khi: bé mở bài dưới 4 giây trên 4G và điện thoại đời thấp; điểm Lighthouse di động ≥ 80.
- **P3.09** Kiểm thử đợt 3 và thử với cô. Màn: —. Ai làm: Toàn và người test; cô thử, Claude sửa lỗi. Công code của Toàn: 2,5–4 ngày. Công khác: test 8–10 ngày. Cần có trước: P3.01, P3.06. Xong khi: không lỗi chặn; kết quả trên 5 cô và 20 bé.

**Tổng phase 3:** code của Toàn 27–46,5 ngày; test 11–14, nội dung 5–8 ngày.

**Cổng 3:** qua rà soát giấy phép và kiểm duyệt; vượt hạn mức hiện thông báo; xóa bé là xóa hết dữ liệu.

### Phase 4. AI tạo bài (tùy chọn, chạy song song với beta hoặc sau đó)

**Mục tiêu.** Cô soạn nhanh hơn bằng AI; vẫn là tùy chọn, không thay cách tạo thủ công.

**Phạm vi.** Nhập yêu cầu, tạo bản nháp, duyệt và sửa câu, hạn mức và chi phí AI.

**Màn trên canvas.** D2–D5, I6. (D1 đã đưa bước chọn từ ngân hàng lên đầu ở Phase 1.)

**Rủi ro.** AI sinh nội dung sai hoặc không phù hợp trẻ; chi phí vượt trần; cô quá tin AI.

**Việc theo thứ tự làm:**

- **P4.01** Bộ chuyển đổi nhà cung cấp LLM, prompt tạo bài từ danh sách từ, kết quả JSON có kiểm tra cấu trúc, lọc nội dung cho trẻ em. Màn: —. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3–5 ngày. Cần có trước: P3.04. Xong khi: tạo 50 bài thử, ≥ 90% đúng cấu trúc, không có nội dung không phù hợp.
- **P4.02** Màn nhập yêu cầu và chờ tạo (hàng đợi, trạng thái). Màn: D2, D3. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 3–5 ngày. Cần có trước: P4.01. Xong khi: cô nhập yêu cầu, thấy tiến độ, nhận bản nháp.
- **P4.03** Duyệt bản nháp và sửa câu hỏi, đáp án. Màn: D4, D5. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 4–7 ngày. Cần có trước: P4.02. Xong khi: cô sửa từng câu, xóa, thêm, xuất bản.
- **P4.04** Hạn mức AI, cache, theo dõi chi phí, cấu hình ở admin. Màn: I6, H2. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2–3,5 ngày. Cần có trước: P4.01. Xong khi: trần chi phí tháng, cảnh báo khi đạt 80%.
- **P4.05** Đánh giá chất lượng: bộ 50 yêu cầu mẫu, chấm tay. Màn: —. Ai làm: Toàn chấm tay; Claude sửa prompt. Công khác: test 4–5, nội dung 3–4 ngày. Cần có trước: P4.03. Xong khi: báo cáo chất lượng, danh sách lỗi prompt đã sửa.

**Tổng phase 4:** code của Toàn 12–20,5 ngày; test 4–5, nội dung 3–4 ngày.

**Cổng 4:** 50 bài thử ≥ 90% đúng cấu trúc, an toàn nội dung trẻ em, chi phí dưới trần.

### Phase 5. Ra mắt có hạn mức

**Mục tiêu.** Beta kín rồi mở đăng ký miễn phí có hạn mức.

**Phạm vi.** Bảo mật, thử tải, pháp lý, hướng dẫn cô, beta kín, giám sát, mở đăng ký, cập nhật Figma.

**Màn trên canvas.** H3, A5 và toàn bộ luồng.

**Rủi ro.** Sự cố khi tăng tải, pháp lý chưa xong, chi phí khi miễn phí.

**Việc theo thứ tự làm:**

- **P5.01** Bảo mật: rà theo OWASP, rate limit, quyền truy cập, kiểm tra token link, thử khôi phục sao lưu. Màn: —. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2,5–4,5 ngày. Cần có trước: P5.09, P3.09. Xong khi: không còn lỗi mức cao; khôi phục sao lưu thành công.
- **P5.02** Thử tải (giả định 500 bé chơi cùng lúc), tối ưu truy vấn, bộ nhớ đệm. Màn: —. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 2–3,5 ngày. Cần có trước: P5.09, P3.08. Xong khi: trang phản hồi dưới 500ms ở mức tải giả định.
- **P5.03** Điều khoản, chính sách bảo mật, đồng ý của phụ huynh. Màn: H3. Ai làm: người pháp lý; Claude làm giao diện. Công code của Toàn: 1–1,5 ngày. Công khác: nội dung 3–4 ngày. Cần có trước: P0.05. Xong khi: pháp lý duyệt; link chính sách có ở mọi trang chính.
- **P5.04** Hướng dẫn cho cô: trợ giúp trong app, video ngắn, mẫu bài. Màn: A5. Ai làm: người làm nội dung; Claude làm giao diện. Công code của Toàn: 1 ngày. Công khác: nội dung 5–6 ngày. Cần có trước: P3.01. Xong khi: cô mới tự tạo được bài đầu tiên không cần hỏi.
- **P5.05** Giám sát vận hành và cảnh báo (lỗi, hàng đợi, chi phí). Màn: —. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1,5–2 ngày. Cần có trước: P5.09. Xong khi: có cảnh báo qua Slack hoặc email khi lỗi tăng.
- **P5.06** Beta kín 10–20 cô trong 3–4 tuần; theo dõi số liệu; sửa lỗi. Màn: —. Ai làm: Toàn, người test, các cô. Công code của Toàn: 3,5–7 ngày. Công khác: test 5–6 ngày. Cần có trước: P5.01–P5.05, P5.09. Xong khi: tỉ lệ cô tạo được bài đầu ≥ 70%; bé hoàn thành bài ≥ 60%.
- **P5.07** Mở đăng ký có hạn mức, theo dõi 2 tuần đầu. Màn: —. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1–1,5 ngày. Công khác: test 2–3 ngày. Cần có trước: P5.06. Xong khi: mở cho cô ngoài danh sách; không sự cố chặn.
- **P5.08** Cập nhật Figma và nối prototype section C–I theo canvas mới. Màn: C–I. Ai làm: người thiết kế. Công khác: thiết kế 6–8 ngày. Cần có trước: —. Xong khi: file Figma khớp canvas; làm song song, không chặn ra mắt.
- **P5.09** Dựng server staging và production, CDN, kho ảnh, sao lưu hằng ngày, SSL, deploy tự động; chuyển dữ liệu từ máy. Màn: —. Ai làm: Claude viết, Toàn duyệt và chạy. Công code của Toàn: 1,5–3 ngày. Cần có trước: P3.09. Xong khi: merge vào main tự deploy staging; khôi phục từ bản sao lưu thành công một lần; điện thoại vào bằng tên miền thật.

**Tổng phase 5:** code của Toàn 14–24 ngày; test 7–9, thiết kế 6–8, nội dung 8–10 ngày.

**Cổng 5:** ≥ 70% cô tạo được bài đầu, ≥ 60% bé hoàn thành, không sự cố chặn trong 2 tuần.

### Sau Phase 5 (đã hoãn, ước sơ bộ ±50%, chưa tính vào tổng)

| Hạng mục | Màn | Ước lượng (ngày-người) |
|---|---|---|
| Chế độ lớp học trên TV | G1–G4 | FE 10–14, BE 4–6 |
| Phòng chơi realtime (mã vào, bảng xếp hạng) | — | BE 12–16, FE 10–12 |
| Thêm giọng (Mỹ, Úc) và gói trả phí | H2 | BE 10–15, FE 5–8 |

## 5. Tổng hợp ước lượng theo vai trò

Frontend là việc lớn nhất (khoảng 40% công), chủ yếu do khung chạy game, 16 trò, 8 style và bản responsive cho bé. Số dưới đây là ngày-người, nhỏ nhất–lớn nhất, chưa cộng dự phòng 20–30% (dự phòng được cộng ở mục 6).

| Phase | BE | FE | TK | ND | QA | HT | Tổng |
|---|---|---|---|---|---|---|---|
| 0. Chuẩn bị | 6–10 | 6–9 | 1–2 | 8–12 | 1–2 | 3–4 | 25–39 |
| 1. MVP lát dọc | 50–67 | 78–102 | 2–3 | 10–15 | 14–20 | 5–8 | 159–215 |
| 2. Nội dung và phiếu in | 37–49 | 61–80 | 9–12 | 15–20 | 16–21 | 1 | 139–183 |
| 3. Thư viện, hạn mức, riêng tư | 31–40 | 37–50 | 0 | 5–8 | 11–14 | 2–3 | 86–115 |
| 5. Ra mắt | 13–18 | 9–12 | 6–8 | 8–10 | 7–9 | 9–12 | 52–69 |
| **Cộng, chưa có AI** | 137–184 | 191–253 | 18–25 | 46–65 | 49–66 | 20–28 | **461–621** |
| 4. AI (tùy chọn) | 17–22 | 15–19 | 0 | 3–4 | 4–5 | 0 | 39–50 |
| **Cộng có AI** | 154–206 | 206–272 | 18–25 | 49–69 | 53–71 | 20–28 | **500–671** |

Đơn vị ước lượng là ngày-người, không phải Story Point, vì chưa biết đội. Nếu muốn đổi sang SP theo bảng Base Point của team, các việc P1.* có thể chấm lại từng ticket khi sprint planning. QA ở đây là công kiểm thử riêng, còn unit test của dev đã nằm trong công BE và FE.

## 6. Thời gian theo kịch bản đội ngũ

Đội 3 người cho bản thử với cô sau 4,5–7 tháng và ra mắt sau 11–16 tháng; tăng lên 5 người chỉ giảm còn khoảng 8,5–12,5 tháng vì một số việc phải chờ nhau. Thời gian tính từ ngày bắt đầu Phase 0, đã gồm dự phòng và các tuần chờ cô thử.

| Đội | Cách chia | Tới cổng Phase 1 | Tới ra mắt (chưa có AI) | Thêm AI |
|---|---|---|---|---|
| 2 người | 2 dev làm cả BE và FE, tự kiểm thử; thiết kế và nội dung ngoài đội | 29–43 tuần (7–10 tháng) | 69–101 tuần (16–23 tháng) | +7–9 tuần |
| 3 người | 3 dev (1 nghiêng BE, 2 nghiêng FE); QA chia nửa cho dev; thiết kế và nội dung ngoài | 19–29 tuần (4,5–7 tháng) | 46–68 tuần (11–16 tháng) | +5–7 tuần |
| 5 người | 4 dev (2 BE, 2 FE) và 1 QA; thiết kế và nội dung ngoài | 16–24 tuần (3,5–5,5 tháng) | 37–54 tuần (8,5–12,5 tháng) | +4–5 tuần |

Cách tính: tuần = công dev (BE + FE + HT, cộng QA nếu dev tự làm) × 1,2 (thấp) hoặc 1,3 (cao) ÷ (số dev × 3,75 ngày mỗi tuần × hệ số phối hợp 0,95 / 0,9 / 0,8 cho đội 2 / 3 / 5 người), rồi cộng tuần chờ cô thử (Phase 1: 1–2, Phase 2 và 3: 0,5–1 mỗi phase). Phase 4 (AI) tính riêng.

Nếu cần ra nhanh hơn, cắt phạm vi hiệu quả hơn thêm người:

| Có thể cắt | Việc | Tiết kiệm (ngày-người) | Đánh đổi |
|---|---|---|---|
| Chỉ 2 style thay vì 8 | P2.09 | FE 8–10, TK 6–8 | Ít lựa chọn cho bé; vẫn đủ câu chuyện đổi style |
| Chỉ 11 trò thay vì 16 | P3.06 | FE 12–16, QA 3–4 | Mất trò cho nhóm 8–10 (câu, viết) |
| Hoãn thư viện chung và kiểm duyệt | P3.01, P3.02 | BE 10–13, FE 8–11 | Cô chưa lấy được bài của nhau; giảm rủi ro bản quyền nội dung công khai |
| Dùng speechSynthesis và ghi âm, chưa TTS cloud | P2.04, P2.05 | BE 7–8, FE 5–7, HT 1 | Giọng phụ thuộc máy của bé; lệch quyết định đã chốt về chọn giọng, cần Toàn đồng ý |

Cắt ba dòng đầu với đội 3 người tiết kiệm khoảng 5–6 tuần. Khuyến nghị: chạy đội 3 người, cho cô thử ngay sau Phase 1 để định hướng Phase 2, không chờ đủ 16 trò mới cho cô thấy.

## 7. Thứ tự làm và phụ thuộc

Đường găng của Phase 1 là nền kỹ thuật, khung chạy game, trình tạo bài, giao bài và link, màn phụ huynh và bé, rồi kiểm thử. Các nhánh còn lại chạy song song và chỉ cần xong trước điểm nối.

| Nhánh | Thứ tự | Điểm nối vào đường găng |
|---|---|---|
| Đường găng | P0.01 → P0.02 và P0.03 → P1.07 → P1.08 → P1.11 → P1.12 → P1.13 → P1.17 → P1.19 | — |
| Cô giáo | P0.06 → P1.01 → P1.03 | Cần cho P1.11 (giao bài cho lớp) |
| Từ vựng và nội dung | P0.04 → P0.07 → P1.04 → P1.05; P1.18 | Cần cho P1.08 (trình tạo bài) |
| Trò chơi | P1.07 → P1.09, P1.10, P1.06 | Cần cho P1.17 (kiểm thử) |
| Hạ tầng và admin | P0.01 → P1.16; P0.06 → P1.14; P0.08 → P1.15 | Cần cho P1.17 |

Thứ tự giữa các phase:

1. Xong Phase 0 trước khi làm tính năng; riêng P0.05 (pháp lý) và P0.07 (100 từ) có thể chạy tiếp song song với Phase 1.
2. Qua cổng 1 (cô thử) rồi mới chốt thứ tự Phase 2 theo góp ý của cô. Trong 1–2 tuần chờ cô thử, đội có thể bắt đầu P2.01 và P2.02 vì không phụ thuộc phản hồi.
3. Phase 3 cần Phase 2: P3.01 cần P2.06 (phiếu in), P3.04 cần P2.04 và P2.06, P3.06 cần P2.07.
4. Phase 5 cần P3.08 và P3.09. Phase 4 (AI) cần hạn mức P3.04, có thể chạy song song với beta nếu đội từ 5 người.

Việc nên bắt đầu sớm dù thuộc phase sau: P0.05 (pháp lý, vì P3.05 và P5.03 cần), thử ghi âm trên Safari iPhone (rủi ro của P2.03), rà giấy phép ảnh dần từng đợt nội dung thay vì dồn đến P3.07, và P5.08 (Figma) khi thiết kế rảnh.

## 8. Rủi ro và chốt phase danh sách lớp

Bản quyền ảnh và âm thanh, dữ liệu trẻ em và trình duyệt Zalo là ba rủi ro có thể chặn ra mắt, nên được xử lý ngay từ Phase 0.

| Rủi ro | Xử lý ở | Cách làm trong kế hoạch |
|---|---|---|
| Bản quyền ảnh và âm thanh | P0.04, P3.07 | Chỉ dùng giấy phép được phép; lưu giấy phép từng ảnh; trang ghi nguồn; quy trình gỡ |
| Dữ liệu trẻ em (Nghị định 13) | P0.05, P3.05, P5.03 | Bé chỉ có tên gọi từ danh sách; xóa dữ liệu đủ; chính sách lưu; người chịu trách nhiệm pháp lý |
| Trình duyệt trong Zalo lỗi | P0.03, P1.17 | Spike ở Phase 0; test trên Android và iPhone thật; gợi ý mở bằng trình duyệt hệ thống |
| Máy yếu, mạng chậm | P1.07, P3.08 | Gói nhẹ, mỗi trò một chunk, lưu lại kết quả khi mất mạng, đo trên máy đời thấp |
| Máy không có giọng speechSynthesis | P1.06, P2.04 | Dự phòng có thông báo; về sau có âm thanh TTS cloud và ghi âm của cô |
| Chi phí lưu trữ, TTS và ghi âm | P2.04, P3.04 | Cache theo từ và giọng; hạn mức theo cô; trần chi phí tháng |
| Phải đo để biết cô và bé có dùng không | P0.08, P1.15 | Danh sách sự kiện từ Phase 0, bảng điều khiển ở Phase 1 |
| Chất lượng in A4 | P2.06, P2.13 | In thử trên máy in thật, có đáp án, kiểm lề |
| Phình scope (thêm trò, thêm style) | mọi phase | Giữ cổng; việc mới được xếp vào phase sau và ước lượng bổ sung |

### Chốt chỗ không khớp về phase danh sách lớp

PRD bổ sung (mục 10) đặt "lớp học và giao bài" ở Đợt 3, sau Đợt 2 có luồng link phụ huynh qua Zalo. Hai đợt đó mâu thuẫn: link lớp và màn F1 "chọn tên bé" không chạy nếu chưa có danh sách lớp. Kế hoạch này chốt như sau:

- Danh sách lớp tối thiểu (tạo lớp, thêm bé, sửa, xóa; B1–B4) và giao bài kèm link lớp nằm ở Phase 1 (P1.03, P1.11).
- Lớp đầy đủ (nhiều lớp, nhập hàng loạt, chuyển lớp, lưu trữ) nằm ở Phase 2 (P2.11).
- Chế độ chiếu lớp trên TV (G) và phòng realtime đã hoãn, không còn nằm ở Đợt 3 và Đợt 5 của PRD.

Một số điểm khác với lộ trình 5 đợt trong PRD, cần Toàn đồng ý trước khi sửa tài liệu:

| Trong PRD hoặc tài liệu trò chơi | Trong kế hoạch này | Lý do |
|---|---|---|
| AI ở Đợt 3 | Phase 4, tùy chọn | Tạo bài không bắt buộc AI; AI cần hạn mức có sẵn |
| Worksheet PDF ở Đợt 4 | Phase 2 | Phiếu in là giá trị cốt lõi, cô cần sớm |
| 7 trò ở đợt 1 (tài liệu danh sách trò) | 5 trò ở Phase 1; N3 và M3 sang Phase 2 | Giữ MVP gọn, đủ mỗi nhóm tuổi một trò để thử |

Tôi chưa sửa PRD hay tài liệu trò chơi. Để đồng bộ cần sửa mục 10 của PRD bổ sung theo bảng trên, và cột Đợt của tài liệu danh sách trò. Tôi chỉ đọc được hai tài liệu này; PRD gốc không có trong trang Artifacts nên chưa đối chiếu.

## 9. Điều chỉnh: Toàn làm cùng, Laravel + React + MySQL chạy localhost

Từ 2026-12-02 stack là Laravel + React + MySQL chạy trên Apache của Toàn, và Toàn làm cùng Claude. Kế hoạch giữ nguyên phase và danh sách việc; chỉ đổi những chỗ dưới đây.

| Thay đổi | Ảnh hưởng |
|---|---|
| Vue đổi thành React (Inertia, Laravel React starter kit) | Công FE không đổi; Filament cho Admin vẫn dùng, nằm riêng và không đụng React |
| Chạy trên Apache localhost, chưa có server | P0.01 bỏ Docker; P1.16 (staging, production, CDN, sao lưu) dời sang trước beta ở Phase 5, tổng công không đổi |
| Điện thoại phải vào được máy của Toàn | Thử Zalo thật (P0.03) và ghi âm (P2.03) cần HTTPS, nên dùng Cloudflare Tunnel hoặc ngrok; cùng mạng LAN chỉ đủ cho thử giao diện |
| Máy cần cài sẵn | PHP 8.3, Composer, Node 20+, MySQL 8, ffmpeg (ghi âm), Chromium cho Browsershot (PDF), chạy `php artisan queue:work` và `php artisan schedule:work` |

**Cách làm cùng.** Claude viết code theo từng mã việc, Toàn chạy, duyệt và test. Những việc chỉ người làm được vẫn giữ nguyên công: thử trên điện thoại thật và Zalo thật, in phiếu ra giấy, nội dung (từ, ảnh, âm thanh), pháp lý, chọn nhà cung cấp, cho cô thử.

**Ước lượng khi làm cùng Claude.** Giả định (chưa đo): phần viết code BE và FE chỉ còn 35–50% công, phần còn lại là chạy, review, sửa; QA thiết bị thật, nội dung, pháp lý, in giữ 100%. Toàn tính 3,75 ngày hiệu quả mỗi tuần.

| Mốc | Toàn + Claude (1 người thật) | Đội 3 người ở mục 6 |
|---|---|---|
| Tới cổng Phase 1 | 22–41 tuần (5–9,5 tháng) | 19–29 tuần |
| Tới ra mắt, chưa có AI | 58–102 tuần (13–24 tháng) | 46–68 tuần |

Nói cách khác, Toàn + Claude tương đương đội 2–3 người, chưa nhanh hơn đội 3 người. Muốn nhanh hơn có ba cách, nên dùng cả ba:

- Cắt ba dòng ở bảng "Có thể cắt" mục 6 (2 style, 11 trò, hoãn thư viện chung): bớt khoảng 20% công dev.
- Thêm 1 người làm nội dung và 1 người test thiết bị thật, vì phần này không rút ngắn được bằng code.
- Đo tốc độ thật sau tuần đầu (P0.01, P0.02, P0.06, P1.01) rồi tính lại hệ số 35–50%; nếu thấp hơn thì các mốc ở trên sẽ gần với cận dưới.

**Việc bắt đầu ngay (Phase 0):**

- Toàn cài môi trường như bảng trên và trỏ DocumentRoot của Apache vào thư mục `public` của dự án (bật mod_rewrite, AllowOverride All)
- Tạo repo GitHub trống và gắn vào project, để Claude đẩy P0.01, P0.02, P0.06
- Toàn trả lời 8 câu hỏi ở mục 2, nhất là quy mô đội, giờ làm mỗi ngày và ngày mong muốn
- Giao P0.04, P0.05, P0.07 (nguồn ảnh, pháp lý, 100 từ đầu) cho người làm nội dung

