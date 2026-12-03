# C. Ngân hàng từ vựng và thư viện (cô giáo)

Phase: C1, C2, C6 ở **Phase 1** (P1.04, P1.05); C7, C8, C9 ở **Phase 2** (P2.01–P2.03); C3, C4, C5 ở **Phase 3** (P3.01). Dùng thanh bên cô.

Mô hình: từ **kho chung** (admin duyệt) và **Từ của cô** (riêng tư cho đến khi gửi lên kho chung và được duyệt). Mỗi từ có hình, phiên âm, nghĩa tiếng Việt, giọng đọc; mỗi ảnh/âm thanh có giấy phép.

## C1. Ngân hàng từ vựng (cô chọn từ) — `C1-NganHangTu` · 1280×980 · Phase 1

- **Mục đích:** lọc và chọn từ để soạn bài. (Việc D1 “đưa bước chọn từ từ ngân hàng lên đầu” → từ màn này đi thẳng vào soạn bài.)
- **Thành phần:** mô tả “Mỗi từ có hình, phiên âm, nghĩa tiếng Việt và giọng đọc. Cô chọn từ có sẵn hoặc tự thêm từ của mình.”; nút `Thêm từ mới` (→C6), `Nhập từ file mẫu` (→C8). Bộ lọc: `Chủ đề` (Tất cả, Con vật, Đồ ăn, Màu sắc, Gia đình…), `Nhóm tuổi` (2–4, 5–7, 8–10), `Giọng đọc` (Anh–Anh, Anh–Mỹ), `Nguồn từ` (`Kho chung`, `Từ của cô`, `Tất cả`), ô `Tìm từ` (“Tìm từ vựng...”). Lưới thẻ từ: hình, từ, `/IPA/ · nghĩa`, hộp kiểm/nút `Chọn` (cat, dog, fish, bird, rabbit, apple). Thanh dưới cùng: “Đã chọn 3 từ: cat, dog, fish” + nút `Soạn bài từ các từ đã chọn` (→D5).
- **Trạng thái:** từ đã chọn (viền/nền nổi bật); không có kết quả `[Suy ra]`; từ thiếu hình/giọng (nhãn) `[Suy ra]`.
- **Hành vi:** bấm thẻ → C2; chọn nhiều; lọc kết hợp; tìm theo từ/nghĩa. Nghe giọng theo `Giọng đọc` đã lọc `[Suy ra]`. P1.04 lọc thêm theo **unit**.
- **Dữ liệu:** `words` (kho chung duyệt + của cô), media, voice; đã chọn giữ trong phiên soạn bài.

- **Đã làm ở P1.04** (`/words`; `app/Actions/Words/ListWords.php`, `resources/js/components/words/`): lưới thẻ (2 cột trên điện thoại, đến 6 cột trên laptop), 24 từ một trang có nút `Trang trước`/`Trang sau`; bộ lọc `Chủ đề`, `Nhóm tuổi`, `Unit`, `Nguồn từ` đều là `<select>` thật, kết hợp bằng AND và nằm trên địa chỉ (`/words?topic=1&age=8_10&q=...`), ô `Tìm từ` tìm theo từ tiếng Anh (cả chính tả Mỹ) hoặc nghĩa tiếng Việt, gửi sau khi ngừng gõ 0,35 giây hoặc khi bấm Enter. `Giọng đọc` **không lọc dữ liệu** mà chọn giọng nghe thử trên thẻ (mặc định lấy giọng của tài khoản cô, Anh–Anh nếu chưa chọn) `[Suy ra]`; thẻ hiện IPA theo giọng đó. Chọn nhiều từ lưu trong `sessionStorage` của tab (`resources/js/lib/word-selection.ts`), nên đổi trang, mở C2 rồi quay lại hay tải lại vẫn còn; thanh dưới cùng “Đã chọn 10 từ: apple, aunt, … và 4 từ nữa” (liệt kê tối đa 6 từ) có `Bỏ chọn tất cả` và `Soạn bài từ các từ đã chọn` (tạm trỏ trang “Bài của tôi” là “Sắp có”; P1.08 trỏ về D1). Từ đã chọn có viền và nền xanh ngọc kèm dấu tích. Nhãn `Thiếu hình` khi từ chưa có hình dùng được; nhãn `Từ của cô` cho từ riêng. Không có kết quả: Mimi + “Không tìm thấy từ nào.” + `Xóa bộ lọc` `[Suy ra]`. `Thêm từ mới` và `Nhập từ file mẫu` là nút tắt kèm nhãn “Sắp có” (C6 ở P1.05, C8 ở Phase 2). Ô `Unit` ẩn khi chưa có unit nào. Hình dùng `loading="lazy"`. Máy không có giọng đọc: một dòng báo nhẹ phía trên lưới, nút nghe không treo. **Bỏ qua có chủ ý:** nhãn “thiếu giọng” trên từng thẻ, vì Phase 1 mọi từ đều nghe được bằng giọng máy; sẽ có khi có giọng ghi âm (P2.03).
- **Ai thấy từ nào (C1 và C2):** kho chung (`owner_id` null) chỉ khi `status=approved` và `visibility=shared`; cộng với từ riêng của chính cô (kể cả đang chờ duyệt). Từ riêng của cô khác, từ chung chưa duyệt, từ bị ẩn (`hidden`, kể cả của chính cô) không hiện ở danh sách và trả **404** ở chi tiết. Hình có giấy phép chưa rõ ràng (`AssetLicense::clarityProblems()` khác rỗng) không gửi cho cô: từ vẫn hiện, kèm nhãn `Thiếu hình`.

## C2. Chi tiết từ vựng — `C2-ChiTietTu` · 1280×900 · Phase 1

- **Mục đích:** xem đủ một từ, nghe thử, báo hình, thêm vào bài.
- **Thành phần:** `← Ngân hàng từ vựng`; hình; từ “cat”, “/kæt/ · con mèo”; nút nghe `Nghe giọng Anh–Anh`, `Nghe giọng Anh–Mỹ`, `Nghe chậm`; “Câu ví dụ”: “I have a cat.” + “Tôi có một con mèo.”; nhãn chủ đề (Con vật), tuổi (2–4, 5–7); khối nguồn hình: “Hình: tự tạo — Dùng được trong bài của cô, không cần ghi nguồn.”; liên kết `Báo hình không phù hợp` (→ báo cáo `moderation_reports`); nút `Thêm vào bài đang soạn`, `Sửa từ này` (→C6), `Ghi âm lại` (→C9), `Quay lại danh sách`.
- **Trạng thái:** từ chung (chỉ xem; `Sửa từ này` thành “nhân bản về Từ của cô” `[Suy ra]`); từ của cô (sửa được); thiếu giọng/hình.
- **Hành vi:** nghe bằng `speechSynthesis` ở Phase 1 (en-GB / en-US, chậm = rate thấp). Hiện **giấy phép và ghi nguồn** khi cần (CC BY…).
- **Dữ liệu:** `words`, `word_media`, `asset_licenses`.

- **Đã làm ở P1.04** (`/words/{id}`): hình lớn, từ, `/IPA/ · nghĩa` (thêm IPA Mỹ khi khác IPA Anh, và “Chính tả Mỹ” khi khác chính tả Anh), ba nút `Nghe giọng Anh–Anh`, `Nghe giọng Anh–Mỹ` (đọc chính tả Mỹ nếu có), `Nghe chậm` (đọc ở tốc độ 0,55); “Câu ví dụ” chỉ hiện khi từ có; chip chủ đề, tuổi, unit; khối `Nguồn hình` có lời theo từng loại giấy phép (tự tạo, CC0, Pexels, Pixabay: “không cần ghi nguồn”; CC BY, CC BY-SA: kèm tác giả, liên kết nguồn, đoạn ghi nguồn và ghi chú “Ảnh cần ghi nguồn sẽ được ghi ở chân phiếu in”). Liên kết nguồn chỉ nhận http(s). `Thêm vào bài đang soạn` / `Bỏ khỏi bài đang soạn` dùng cùng kho chọn từ với C1; `Quay lại danh sách` về đúng trang và bộ lọc cô vừa rời. `Sửa từ này` là nút tắt “Sắp có” (nhân bản về “Từ của cô” ở P1.05). **Chưa làm:** `Báo hình không phù hợp` (bảng `moderation_reports` chưa có, thuộc màn I4) và `Ghi âm lại` (C9, Phase 2).

## C3. Thư viện chung — `C3-ThuVien` · 1280×900 · Phase 3

- **Mục đích:** duyệt bài mẫu đã kiểm duyệt, xem trước rồi **sao chép về** bài của mình.
- **Thành phần:** “Bài đã được kiểm duyệt. Cô xem trước rồi sao chép về bài của mình để chỉnh sửa.”; ô `Tìm bài`; bộ lọc chip `Mọi độ tuổi`, `Con vật`, `Màu sắc`; chip loại `Game`, `Phiếu A4`. Thẻ bài: nhãn nguồn `Hệ thống`, nhóm tuổi, tên (Con vật quanh em, Màu sắc, Đồ ăn và đồ uống, Gia đình em, Số đếm 1–10, Đồ dùng học tập), “n từ · có hình và giọng đọc”, nhãn `Game`/`Phiếu A4`, nút `Xem trước` (→C4).
- **Dữ liệu:** `activities` công khai đã kiểm duyệt; cô xuất bản bài của mình lên thư viện (P3.01) → qua kiểm duyệt (I4).

## C4. Xem trước bài thư viện — `C4-XemThuVien` · 1280×900 · Phase 3

- **Mục đích:** xem vài câu đầu, chơi thử, sao chép.
- **Thành phần:** `← Về thư viện`; tên bài (“Con vật quanh em”) + “Bài mẫu cho bé 5–7 tuổi. Dưới đây là một vài câu đầu.”; nút `Chơi thử` (→màn chơi demo), `Sao chép về Bài của tôi`; danh sách “Câu n · Nghe và chạm” + từ + nghĩa; “Thông tin bài”: nhóm tuổi, số từ, nguồn (“Thư viện hệ thống, đã kiểm duyệt”), chip trò (`Nghe và chạm`, `Ghép cặp`, `Phiếu A4`); “Khi sao chép, cô có một bản riêng để chỉnh sửa. Bản gốc trong thư viện không thay đổi.”
- **Hành vi:** sao chép → tạo `activities` mới của cô (`origin=library`, `source_activity_id`), mở sửa (D5). Bản gốc không đổi.

## C5. Bài của tôi — `C5-BaiCuaToi` · 1280×900 · Phase 3 (danh sách bài cơ bản cần ở Phase 1 `[Suy ra]`)

- **Mục đích:** mọi bài cô đã soạn, sao chép hoặc nhờ AI tạo.
- **Thành phần:** “Mọi bài cô đã soạn, sao chép hoặc nhờ AI tạo.”; nút `Tạo bài mới` (→D1). Tab lọc: `Tất cả`, `Bản nháp`, `Đã xuất bản`, `Lưu trữ`. Bảng: `Tên bài`, `Trạng thái` (Đã xuất bản/Bản nháp/Lưu trữ), `Nguồn` (Thư viện / Tự soạn / AI soạn), `Cập nhật`, nút `Sửa` (→D5), `Giao` (→E1), `Nhân bản`.
- **Dữ liệu:** `activities` của cô (status, origin, updated_at).

## C6. Cô thêm từ mới (hình, giọng đọc) — `C6-ThemTu` · 1280×1240 · Phase 1 (thủ công + tải ảnh)

- **Mục đích:** thêm từ vào “Từ của cô”: từ, hình, giọng đọc.
- **Thành phần:** `← Ngân hàng từ vựng`; “Từ cô thêm nằm trong “Từ của cô”. Chỉ cô dùng được, trừ khi cô gửi lên kho chung.”
  1. **Từ vựng:** `Từ tiếng Anh` (mẫu butterfly); “Hệ thống tự điền phiên âm và gợi ý nghĩa. Cô sửa lại nếu chưa đúng.”; `Phiên âm` (nút `Tự điền`); `Nghĩa tiếng Việt`; `Câu ví dụ (không bắt buộc)`; `Chủ đề` (**select thật**: Con vật, Đồ ăn, Màu sắc, Gia đình, Trường lớp, Số đếm, Cơ thể, Đồ vật, Thời tiết, Nghề nghiệp); `Nhóm tuổi` (2–4, 5–7, 8–10, nhiều giá trị).
  2. **Hình:** khung “Chưa có hình”; nút `Tìm ảnh miễn phí` (→C7) và `Tải ảnh lên`; hộp kiểm “Tôi được phép dùng ảnh tải lên này” (bắt buộc cho ảnh tải lên); ghi chú “Ảnh tìm trong thư viện miễn phí đã có giấy phép, cô không cần xác nhận. Trên điện thoại cô có thể chụp ảnh trực tiếp.”
  3. **Giọng đọc:** tab/khối `Giọng máy` với `Giọng` (Anh–Anh, Anh–Mỹ), `Kiểu giọng` (Nữ, Nam), `Tốc độ đọc` (Chậm, Vừa, Thường), `Nghe thử` (“Bản thử: nghe bằng giọng có sẵn trên máy của cô. Bản chính thức dùng dịch vụ đọc chất lượng cao hơn.”); khối `Cô tự ghi âm` (“Hợp với tên riêng, từ khó, hoặc khi cô muốn bé nghe giọng cô.”) với `Ghi âm` (→C9) và `Tải file âm thanh` (“Định dạng mp3 hoặc m4a, tối đa 10 giây.”, `Chọn file`).
  - Hộp kiểm “Gửi từ này lên kho chung để quản trị viên duyệt (không bắt buộc)”; nút `Lưu vào Từ của cô`, `Hủy`.
- **Trạng thái:** chưa có hình; đã có hình; ảnh tải lên chưa xác nhận bản quyền (chặn lưu); đang tự điền IPA.
- **Hành vi:** ảnh tải lên: **cắt, nén, WebP nhiều cỡ**, mỗi ảnh < 200KB (P1.05); phát `Nghe thử` bằng `speechSynthesis` (dự phòng nếu máy không có giọng: báo nhẹ, không treo). Phase 1: IPA/nghĩa tự điền nguồn nào **chưa chọn** `[Suy ra: có thể để cô gõ tay ở Phase 1]`.
- **Dữ liệu:** tạo `words` (`owner_id=cô`, `visibility=private`), `media_assets` + `asset_licenses` (ảnh tải lên: “cô xác nhận”), `word_media` audio; nếu gửi kho chung → `status=chờ duyệt`.

- **Đã làm ở P1.05** (`/words/create`, `/words/{id}/edit`; `app/Actions/Words/SaveOwnWord.php`, `app/Jobs/ProcessWordImage.php`, `resources/js/components/words/word-form.tsx`): ba nhóm Từ vựng, Hình, Giọng đọc như trên. Thêm `Loại từ` (select, mặc định Danh từ) và `Nghĩa của câu ví dụ` `[Suy ra]` vì `words.pos` bắt buộc và C2 hiện nghĩa câu ví dụ; `Unit` là select không bắt buộc (ẩn khi chưa có unit). `Nhóm tuổi` là ba hộp kiểm (chọn ≥ 1). `Tự điền`, `Tìm ảnh miễn phí`, `Cô tự ghi âm` và hộp kiểm gửi kho chung hiện nút/khối mờ kèm nhãn “Sắp có” (Phase 2–3). Phiên âm và nghĩa cô tự gõ. **Giọng đọc**: dùng `VoicePicker` (Giọng, Kiểu giọng, Tốc độ đọc, `Nghe thử`) mặc định theo giọng của tài khoản; ở Phase 1 chỉ để nghe thử, **không lưu theo từ** (chưa có cột; giọng khi giao bài chọn ở D6/E1) `[Suy ra]`. **Ảnh**: nút `Tải ảnh lên` (trên điện thoại chọn được chụp trực tiếp), hộp kiểm “Tôi được phép dùng ảnh tải lên này” hiện khi có ảnh mới và **bắt buộc** (chặn ở trình duyệt và máy chủ; không có thì không lưu gì). Trình duyệt thu nhỏ ảnh > 1,5 MB về cạnh dài 1600px trước khi gửi; máy chủ nhận JPG/PNG/WebP ≤ 10 MB, ≤ 30 megapixel, kiểm loại theo nội dung (SVG đổi đuôi bị từ chối), rồi **trong queue** cắt vuông ở giữa, nén WebP < 200 KB (cỡ chính ≤ 800px, thêm `_400` và `_200`). Trạng thái ảnh: `Chưa có hình`, `Đã có hình`, `Đang xử lý ảnh` (C1/C2/C6 tự hỏi lại vài giây một lần), `Xử lý ảnh lỗi`. Giấy phép “tự tạo”, tác giả là tên cô, nguồn “Cô xác nhận quyền dùng ảnh”. Từ lưu là riêng (`private`), trạng thái `approved` (chưa gửi kho chung nên không có gì để duyệt) `[Suy ra]`. **C2**: `Sửa từ này` với từ của cô mở C6; với từ chung nhân bản về “Từ của cô” (dùng chung hình, không chép file; bấm lại không tạo thêm) rồi mở C6. Chủ đề trong select lấy từ DB; `WordSeeder` thêm 5 chủ đề chưa có từ mẫu (Số đếm, Cơ thể, Đồ vật, Thời tiết, Nghề nghiệp) cho đủ 10 như spec.

## C7. Tìm ảnh miễn phí cho từ — `C7-TimAnh` · 1280×980 · Phase 2 (P2.01)

- **Mục đích:** tìm **realtime** ảnh từ thư viện ảnh bên thứ ba có giấy phép cho phép dùng.
- **Thành phần:** `← Thêm từ mới`; “Kết quả lấy trực tiếp từ các thư viện ảnh có giấy phép cho phép dùng.”; ô `Tìm ảnh` (butterfly) + nút `Tìm`; chọn `Nguồn:` (Tất cả, Pexels, Pixabay, Unsplash, Openverse); hộp kiểm “Chỉ hiện ảnh được phép dùng trong bài giảng và bài in”; lưới kết quả, mỗi ảnh có nhãn nguồn + giấy phép (`Miễn phí`, `CC BY (ghi nguồn)`, `CC0`). Khối “Ảnh đã chọn”: `Nguồn`, `Giấy phép` (“Miễn phí, dùng được cho bài giảng và bài in, không cần ghi nguồn.”), `Tác giả`, ghi chú “Hệ thống lưu nguồn và giấy phép của từng ảnh. Ảnh cần ghi nguồn sẽ được ghi ở chân phiếu in.”; nút `Dùng ảnh này`, `Quay lại`.
- **Hành vi:** ảnh được chọn được **tải về kho của mình** (không hotlink) kèm giấy phép/tác giả; ảnh giấy phép ngoài danh sách cho phép (NC/ND…) **bị loại** khỏi kết quả. Gọi qua **bộ chuyển đổi nguồn ảnh** (đổi nguồn không đụng UI); nguồn cụ thể chọn ở P0.04; tôn trọng giới hạn gọi API của nguồn; **không lấy từ Google Images**.
- **Dữ liệu:** `media_assets`, `asset_licenses` (source_url, author, license, attribution_text, checked_at).

## C8. Nhập từ vựng từ file mẫu — `C8-NhapFile` · 1280×1060 · Phase 2 (P2.02)

- **Mục đích:** nhập cả danh sách từ một lần.
- **Thành phần:** `← Ngân hàng từ vựng`; “Dán cả danh sách từ của bài vào một lần, thay vì thêm từng từ.”
  1. **Tải file mẫu:** cột `từ tiếng Anh, nghĩa, chủ đề, nhóm tuổi, link ảnh (không bắt buộc), câu ví dụ`; nút `Tải file Excel mẫu`, `Tải file CSV mẫu`.
  2. **Tải file đã điền lên:** hiện tên file (`tu-vung-bai-5.xlsx`), “12 dòng · đọc xong”, `Chọn file khác`.
  3. **Kiểm tra trước khi nhập:** tổng “12 từ” — “8 sẵn sàng”, “3 thiếu hình”, “1 nghi sai chính tả”. Bảng: `Từ`, `Nghĩa`, `Chủ đề`, `Hình`, `Trạng thái` (`Đã có trong kho chung` / `Thiếu hình` + nút `Tìm ảnh` (→C7) / `Sẵn sàng` / `Nghi sai chính tả: sandwich?`).
  - Chú thích: “Từ thiếu hình: vẫn được lưu, cô bổ sung hình sau.” “Từ đã có trong kho chung: được dùng luôn, không tạo trùng. Giọng đọc được tạo tự động theo giọng mặc định của cô.” Nút `Nhập 8 từ sẵn sàng`, `Hủy`.
- **Hành vi:** kiểm từng dòng, báo rõ **dòng lỗi**, không tạo trùng với kho chung (khớp theo từ gốc), gắn ảnh theo từ khóa hoặc URL, nghi sai chính tả (gợi ý). Xong khi: nhập 100 từ một lần.
- **Dữ liệu:** `words` (owner=cô), `word_media`; bản ghi nhật ký nhập `[Suy ra]`.

## C9. Cô ghi âm giọng đọc — `C9-GhiAm` · 1280×900 · Phase 2 (P2.03)

- **Mục đích:** cô thu giọng của mình thay giọng máy cho một từ.
- **Thành phần:** `← Thêm từ mới`; “Giọng của cô sẽ dùng thay cho giọng máy ở từ này.”; từ (butterfly, /ˈbʌt.ə.flaɪ/ · con bướm); đồng hồ; nút ghi (nhãn đổi theo trạng thái); lời gợi ý theo trạng thái; sau khi ghi: `Ghi lại`, `Dùng bản ghi này`. Mẹo: “ở nơi yên tĩnh, đọc chậm và rõ, cách micro khoảng một gang tay. Mỗi từ ghi tối đa 10 giây.”
- **Trạng thái:** `idle` (sẵn sàng) → `recording` (đếm giây, tối đa 10) → `recorded` (nghe lại).
- **⚠ Canvas chỉ mô phỏng thao tác, chưa ghi âm thật** (ghi chú trên chính màn). Thực tế: `MediaRecorder` + chuyển mã bằng ffmpeg; phải chạy trên **Safari iPhone và Chrome Android** (cần HTTPS/tunnel); xin quyền micro, xử lý từ chối quyền `[Suy ra]`.
- **Dữ liệu:** `word_media` (kind=audio, `source=recorded`, locale, voice của cô), `media_assets`.

> Các màn thêm/sửa từ dùng chung khối “Giọng đọc” (Anh–Anh/Anh–Mỹ, Nữ/Nam, Chậm/Vừa/Thường). Khối này cũng ở D6 và H1: dựng thành **một component dùng lại**.
