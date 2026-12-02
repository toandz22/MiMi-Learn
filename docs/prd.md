# PRD – Mimi Learn

Nền tảng web SaaS cho **cô giáo** tự tạo trò chơi và phiếu bài tập in tiếng Anh cho trẻ **2–10 tuổi**.

Nguồn: tài liệu Docs "PRD bổ sung – Nền tảng game và phiếu bài tập tiếng Anh cho trẻ (bản tiếng Việt)" (https://claude.ai/artifact/MrKncg9k7uiiRXqJUKNFUs, 2026-12-01), cộng hướng dẫn dự án và `CLAUDE.md`. **PRD gốc (bản đầu) không có trong các tài liệu tôi đọc được**; đây là PRD *bổ sung*, nên phần chưa nói tới (ví dụ danh sách bảng cũ) ghi `[Suy ra]` hoặc `[Không có trong nguồn]`.

Chỗ nào PRD bổ sung cũ lệch với quyết định đã chốt sau đó (TV và realtime hoãn, danh sách lớp ở Phase 1…), **quyết định mới thắng**; xem `decisions-and-gaps.md`.

## 1. Quyết định đã chốt (không đề xuất lại trừ khi Toàn yêu cầu)

| Chủ đề | Quyết định |
|---|---|
| Đối tượng | Trẻ 2–10 tuổi học tiếng Anh, 3 nhóm tuổi: 2–4, 5–7, 8–10 |
| Cách dùng | Phụ huynh mở **link lớp** do cô gửi trong **nhóm Zalo**, chọn tên bé, rồi đưa điện thoại hoặc laptop cho bé. Màn của bé và phụ huynh chạy tốt trên **cả điện thoại (390px) và laptop (1440px)**, một bản responsive |
| Nội dung | **Một nội dung, nhiều trò chơi** (kiểu Wordwall): mỗi bộ từ có một chuỗi trò chơi, đổi trò bằng một chạm |
| Từ vựng | **Ngân hàng từ vựng chung**: mỗi từ có ảnh, âm thanh, IPA, nghĩa tiếng Việt (và loại từ). Cô tự thêm từ: thủ công, nhập từ file mẫu, tìm ảnh realtime từ thư viện ảnh bên thứ ba |
| Giọng đọc | Anh–Anh hoặc Anh–Mỹ, nam hoặc nữ, tốc độ đọc, cô tự ghi âm. Demo dùng `speechSynthesis`; ghi âm là phần sau |
| AI | Tạo bài **KHÔNG bắt buộc** dùng AI; AI là tùy chọn (Phase 4) |
| Giá | Miễn phí giai đoạn đầu, **có hạn mức** |
| Phạm vi | Làm đủ phạm vi, giao theo phase |
| Phiếu in | Từ cùng một bài xuất phiếu A4 PDF kèm đáp án |
| Hai trang khác nhau | **Admin** (quản trị hệ thống) và **trang tạo bài** (cô giáo) là hai khu khác nhau, vai trò khác nhau |
| **HOÃN** | Chế độ lớp học trên TV (nhóm G) và phòng realtime. **Không viết code, route hay bảng** cho hai thứ này. Toàn xác nhận tạm bỏ ngày 2026-12-02: lối vào TV đã gỡ khỏi canvas |
| **Bé chọn style** | (2026-12-02) Cô bật tập visual style cho bé và đặt style mặc định (D6); bé chọn một style trong tập đó trước khi chơi (F3b), máy nhớ theo tên bé. Không đổi logic trò chơi |

## 2. Người dùng và vai trò

| Vai trò | Mô tả | Đăng nhập | Khu vực |
|---|---|---|---|
| Cô giáo (`teacher`) | Soạn bài, quản lý lớp, giao bài, xem kết quả | Email + mật khẩu | Trang cô (Inertia), các màn A–E, H |
| Quản trị viên (`admin`) | Duyệt từ/hình/giấy phép, kiểm duyệt, giáo viên, hạn mức, AI | Guard/vai trò riêng | `/admin` (Filament 3), các màn I |
| Phụ huynh | Mở link lớp, chọn tên con, đưa máy cho con, xem kết quả qua “cổng phụ huynh” | **Không tài khoản** | `/play/{token}` — màn F |
| Bé | Chơi | **Không tài khoản, không nhập tên tự do**; chọn tên trong danh sách lớp | `/play/{token}` — màn F |

## 3. Băng tuổi

Tuổi 2–10 quá rộng cho một giao diện, nên mỗi băng tuổi có mức nội dung, mật độ giao diện và bộ game riêng. Cô gắn băng tuổi cho mỗi bài; player tự chọn giao diện và luật chơi tương ứng.

| Băng | Trẻ có thể | Nội dung và giao diện | Loại game |
|---|---|---|---|
| 2–4 | Nhìn, nghe, chạm. Chưa đọc được | Chỉ hình và âm thanh, không câu hỏi bằng chữ, nút rất lớn, mỗi màn một việc | Nghe và chạm, nối hình, lật thẻ ghi nhớ |
| 5–7 | Nhận biết chữ cái và từ đơn | Phonics, từ đơn kèm hình và âm thanh, hướng dẫn ngắn có đọc thành tiếng | Quiz, nối cặp, flashcard, sắp xếp chữ cái |
| 8–10 | Đọc được câu ngắn | Câu, ngữ pháp cơ bản, chính tả, unit theo giáo trình | Quiz, sắp xếp câu, chính tả, True/False |

Chi tiết 16 trò và phiếu in: `games.md`.

## 4. Luồng chính

1. Cô đăng ký/đăng nhập → làm quen 3 bước (chọn nhóm tuổi, tạo lớp đầu tiên) → tổng quan.
2. Cô **soạn bài**: bắt đầu bằng một trong ba cách: *tự chọn từ* (từ ngân hàng từ vựng — **bước chọn từ ở đầu**), *lấy từ thư viện*, *nhờ AI soạn* (tùy chọn). Sửa câu hỏi → chọn trò chơi + style + giọng → xem thử → (tùy chọn) làm phiếu A4.
3. Cô **giao bài**: chọn lớp, hạn, hình thức (link phụ huynh), tùy chọn; hệ thống **chụp snapshot** và tạo link lớp có token; cô sao chép tin nhắn mẫu tiếng Việt kèm link gửi vào nhóm Zalo.
4. Phụ huynh mở link (trình duyệt trong Zalo) → chọn tên con → “Đưa cho con” → bé chơi toàn màn hình → màn hoàn thành → cổng phụ huynh (bài toán nhỏ) → xem kết quả.
5. Cô xem kết quả theo bài (tỷ lệ đúng theo từ, bé chưa chơi) và theo từng bé.

Chi tiết từng màn: `screens/`.

## 5. Ngân hàng từ vựng và mô hình nội dung

| Ý | Nội dung |
|---|---|
| Mục từ | Từ gốc, loại từ, IPA Anh, nghĩa tiếng Việt, chủ đề, băng tuổi, unit giáo trình (nếu có); lưu cả biến thể chính tả Anh/Mỹ khi khác (colour/color, lorry/truck) |
| Media cho mỗi từ | Mỗi từ có **ảnh** và **một audio cho mỗi giọng**; mỗi asset liên kết tới thông tin **giấy phép** |
| Vai trò của AI | AI chọn và sắp xếp từ trong ngân hàng, viết đáp án gây nhiễu và câu mẫu. **AI không tự vẽ hình** |
| Từ do cô thêm | Chưa có trong ngân hàng thì cô thêm; từ đó **riêng tư cho đến khi được duyệt** (cô có thể “gửi lên kho chung để quản trị viên duyệt”) |
| Loại câu hỏi | Nghe chọn hình, hình đến từ, từ đến hình, sắp xếp chữ cái, sắp xếp câu, True/False, lật thẻ. **Mỗi loại có schema riêng, có version** |
| Đáp án đúng | Lưu trong nội dung có kiểu của mỗi câu hỏi; **không gửi xuống player trước khi chấm** |
| Snapshot | Khi publish chụp bản sao bài. Sửa sau không đổi bài đã giao hay kết quả cũ |

Cô thêm từ bằng 3 cách (Phase 1: thủ công; Phase 2: hai cách còn lại): **thủ công** (C6), **nhập từ file mẫu** CSV/Excel (C8), **tìm ảnh realtime** từ thư viện ảnh bên thứ ba có giấy phép (C7). Hệ thống tự điền IPA và gợi ý nghĩa `[Suy ra từ C6: “Hệ thống tự điền phiên âm và gợi ý nghĩa”; nguồn IPA/nghĩa chưa chọn]`.

## 6. Âm thanh và giọng đọc

Xem `games.md` mục 7. Tóm tắt: Anh–Anh mặc định; audio gắn với (từ, locale, voice); TTS chạy một lần cho mỗi (từ, giọng, voice) rồi cache; mỗi audio có tốc độ thường và chậm; chọn nhà cung cấp TTS sau khi cho các cô nghe thử (kiểm điều khoản cho lưu và phát lại audio đã tạo). Nhận dạng giọng nói để luyện phát âm **chưa nằm trong phạm vi**.

## 7. Nguồn hình ảnh

Ưu tiên nguồn miễn phí có giấy phép cho phép dùng thương mại; **không lấy từ Google Images**; lưu giấy phép từng ảnh.

| Loại nguồn | Ví dụ | Ghi chú |
|---|---|---|
| Bộ emoji, icon mở | OpenMoji, Twemoji, Noto Emoji | Một phong cách thống nhất, hợp 2–5 tuổi và danh từ phổ biến. Cần ghi nguồn; OpenMoji là share-alike. Có thể thiếu từ (thước, tẩy) |
| Public domain | Kenney, OpenClipart (CC0) | Không cần ghi nguồn; phong cách ít hợp trẻ nhỏ và không đồng nhất |
| Web ảnh miễn phí | Pixabay, Pexels, Unsplash | Bổ sung từng ảnh khi thiếu. Điều khoản thường cấm tải hàng loạt hoặc bán lại như thư viện |
| Kho mở | Openverse, Wikimedia Commons | Mỗi file một giấy phép; nhiều file cần ghi nguồn hoặc share-alike. **Bỏ NonCommercial và NoDerivatives** |

Các điều khoản trên là hiểu biết chung; team (và pháp chế, với share-alike) kiểm tra lại trước khi launch.

Quy tắc:
- Mỗi ảnh lưu URL nguồn, tác giả, giấy phép, nội dung ghi nguồn và ngày kiểm tra.
- Chỉ giấy phép cho phép mới vào ngân hàng từ; trình import từ chối các loại còn lại.
- Có trang ghi công nguồn trong ứng dụng.
- Ảnh cô tải lên có xác nhận bản quyền và quy trình báo cáo, gỡ bỏ.
- Bắt đầu với **một bộ chính** cho 300–500 từ đầu; chỉ dùng bộ khác khi không có hình phù hợp.

## 8. Luồng link cho phụ huynh qua nhóm Zalo

1. Cô giao bài cho lớp và sao chép tin nhắn tiếng Việt có sẵn kèm link và hạn làm bài.
2. Link hiển thị preview gọn trong Zalo (tiêu đề, hình) và mở nhanh khi mạng yếu.
3. Màn phụ huynh: tên bài, thời lượng, chọn tên con từ danh sách lớp.
4. Một nút lớn **“Đưa cho con”** bắt đầu game và mở khóa âm thanh.
5. Trẻ chơi toàn màn hình, không link ngoài, không quảng cáo, không thoát nhầm.
6. Kết quả hiện sau một **cổng phụ huynh đơn giản**; lượt làm được lưu cho cô.

Quy tắc thiết kế:
- **Không tài khoản trẻ, không nhập tên tự do.** Trẻ được chọn từ danh sách tên gọi hoặc mã do cô nhập.
- Link gần như công khai (ai trong nhóm Zalo cũng mở được), nên cần **hạn nộp, thu hồi, giới hạn tốc độ, kiểm tra lượt làm trùng**.
- Hiển thị thông báo quyền riêng tư ngắn cho phụ huynh, người mở link và đồng ý. Cần rà soát theo quy định bảo vệ dữ liệu cá nhân hiện hành của Việt Nam (Nghị định 13) trước launch.
- Zalo mở link bằng trình duyệt tích hợp, có thể khác về âm thanh và toàn màn hình. Test trên điện thoại thật, và hiện gợi ý “mở bằng trình duyệt” nếu cần.
- Tải trước hình và âm thanh của bài để vẫn chơi được khi mạng chập chờn.
- Trên iPhone, công tắc im lặng có thể tắt âm web; màn phụ huynh nhắc bật âm thanh (có ở F1/F3).

## 9. Bảo mật dữ liệu trẻ em (bắt buộc)

- Chỉ lưu **tên gọi/biệt danh** của bé. KHÔNG lưu họ tên đầy đủ, ngày sinh, ảnh bé, địa chỉ, SĐT, vị trí.
- Không đưa tên bé vào URL, log, Sentry, sự kiện đo lường; dùng id nội bộ.
- Không gửi dữ liệu nhận diện của bé vào AI (công tắc luôn bật ở I6).
- Xóa bé xóa kết quả của bé (kể cả bản sao lưu theo chính sách P0.05).
- Không script quảng cáo/theo dõi bên thứ ba trên màn của bé.
- Mọi route của cô có policy: cô chỉ thấy lớp, bài, bé của mình. Admin dùng guard/vai trò riêng.
- Kết quả của bé chỉ cô giáo và phụ huynh của bé xem được. Đáp án đúng chỉ hiển thị cho cô; bé thấy kết quả sau khi nộp. **Chấm điểm ở máy chủ.**
- Không commit `.env`, khóa API, dữ liệu thật. Seeder chỉ dùng dữ liệu demo.

## 10. Kiểm soát chi phí khi miễn phí

Các lệnh gọi tốn kém được giới hạn và cache ngay từ đầu. Mức giới hạn đặt sau khi đo chi phí thật. Bảng quota có từ Phase đầu, nên gói trả phí sau này chỉ thêm giới hạn và thanh toán.

| Khoản chi | Cách kiểm soát |
|---|---|
| AI sinh nội dung | Hạn mức mỗi tháng cho từng cô; giới hạn số lần tạo lại; xây từ ngân hàng từ để prompt ngắn |
| Tạo giọng đọc (TTS) | Cache theo từ, giọng, voice; dùng chung mọi cô; giọng mới chỉ tạo khi dùng lần đầu |
| Xuất PDF | Hàng đợi, giới hạn theo cô; cache file đến khi bài thay đổi |
| Lưu trữ và băng thông | Nén ảnh và audio; CDN; giới hạn dung lượng tải lên |
| Tổng thể | Trần chi phí hàng tháng có cảnh báo (đạt 80%); khi chạm trần, AI và TTS chỉ dùng tài nguyên có sẵn |

Hạn mức mặc định minh họa trong canvas (**con số minh họa, chưa chốt**): 20 lần AI/tháng, 50 PDF/tháng, 10 link đang mở, 500MB tải lên mỗi cô.

## 11. Lộ trình

Xem `phases.md` (6 phase 0–5, mã việc `Px.yy`, công, tiêu chí “Xong khi”, cổng qua phase). Tóm tắt:

| Phase | Kết quả |
|---|---|
| 0. Chuẩn bị | Nền kỹ thuật, nguồn ảnh, pháp lý, 100 từ đầu |
| 1. MVP lát dọc | Cô tạo bài, gửi link Zalo, bé chơi 5 trò, cô xem kết quả |
| 2. Nội dung đầy đủ và phiếu in | Tìm ảnh, nhập file, ghi âm, Anh–Mỹ, phiếu A4, 11 trò, 8 style |
| 3. Thư viện, kiểm duyệt, hạn mức, riêng tư | Thư viện chung, admin đủ, xóa dữ liệu bé, đủ 16 trò |
| 4. AI (tùy chọn) | Nhập yêu cầu, duyệt bản nháp AI |
| 5. Ra mắt có hạn mức | Beta kín rồi mở đăng ký |
| Sau Phase 5 | **TV (G)**, phòng realtime, thêm giọng, gói trả phí (đã hoãn) |

## 12. Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Ảnh miễn phí sai giấy phép | Lưu giấy phép từng ảnh, danh sách giấy phép cho phép, trang ghi nguồn, quy trình gỡ bỏ |
| Phong cách ảnh không đồng nhất | Bắt đầu với một bộ chính; sau thêm bộ trả phí hoặc thuê vẽ |
| Dữ liệu trẻ em | Chọn từ danh sách, không nhập tự do, chính sách lưu và xóa, rà soát pháp lý trước launch |
| Lỗi trình duyệt trong Zalo | Test sớm Android và iPhone thật; gợi ý mở bằng trình duyệt hệ thống |
| Link lan ra ngoài lớp | Hạn nộp, thu hồi, giới hạn tốc độ, kiểm tra trùng, chọn tên từ danh sách |
| Chi phí tăng khi miễn phí | Hạn mức, cache, trần hàng tháng, dùng tài nguyên có sẵn |
| Phạm vi đầy đủ với team nhỏ | Giao theo phase, mỗi phase có kết quả dùng được và thử với các cô |
| Trải nghiệm chưa phù hợp với cô | Giao diện tiếng Việt, hướng dẫn ngắn, thử với vài cô mỗi phase |

## 13. Câu hỏi còn mở (từ PRD bổ sung)

- Team có bao nhiêu người và bao lâu cho các phase?
- Gắn unit theo giáo trình nào trước (Global Success, Family and Friends, Cambridge Young Learners)?
- Bộ ảnh chính nào cho 300–500 từ đầu, và ai duyệt giấy phép từng ảnh?
- Ai nhập và duyệt ngân hàng từ đầu tiên (các cô, biên tập viên tiếng Anh)?
- Nhà cung cấp TTS và giọng nào sau khi cho các cô nghe thử?
- 3–5 cô nào và lớp nào làm nhóm thử nghiệm?
- Ai chịu trách nhiệm rà soát pháp lý về dữ liệu trẻ em và giấy phép hình ảnh?

Các câu hỏi bổ sung của kế hoạch phase nằm ở `phases.md` mục 2.
