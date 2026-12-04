# Mô hình dữ liệu

Nguồn: PRD bổ sung mục 8 “Thay đổi database”, `CLAUDE.md` (3 nguyên tắc kiến trúc), prompt P0.06 trong `PROMPTS.md`, và các màn trên canvas. **PRD gốc (schema nền) không có trong nguồn**; bảng nền dưới đây là `[Suy ra]` để P0.06 có điểm xuất phát. Khi P0.06 làm xong, **`docs/schema.md` do P0.06 tạo là bản thật**; tài liệu này chỉ là đầu vào.

## 1. Ba nguyên tắc giữ từ đầu

1. **Bé không có tài khoản.** Link lớp mang **token ngẫu nhiên**, có hạn, thu hồi được, có giới hạn tốc độ. Bé chỉ chọn tên trong danh sách, không nhập tự do.
2. **Khi publish bài, lưu bản chụp cố định** (`activity_snapshots`). Kết quả của bé (`attempts`) trỏ vào bản chụp, **không** trỏ vào bài đang sửa. Sửa bài sau không đổi bài đã giao.
3. **Mọi ảnh và âm thanh gắn giấy phép** (`asset_licenses`) ngay khi vào kho: tác giả, nguồn, loại giấy phép, URL. Không tạo được media thiếu license.

## 2. Bảng theo PRD bổ sung (mục 8)

| Bảng | Thay đổi | Mục đích |
|---|---|---|
| `vocabulary_items` | **Mới** | Từ gốc, loại từ, chính tả Anh và Mỹ, IPA, nghĩa tiếng Việt, chủ đề, băng tuổi, unit |
| `vocabulary_media` | **Mới** | Ảnh hoặc audio cho mỗi từ, kèm locale, voice, tốc độ và `media_id` |
| `asset_licenses` | **Mới** | URL nguồn, tác giả, giấy phép, nội dung ghi nguồn, `checked_at`. Gắn với mọi ảnh và audio |
| `questions` | Sửa | Nội dung có kiểu và version theo loại câu hỏi; `options` chuyển vào nội dung có kiểu |
| `activities` | Sửa | Thêm `age_band`, `default_accent`, tham chiếu giáo trình |
| `activity_snapshots` | **Mới** | Bản sao cố định lúc publish; assignment và attempt trỏ vào đây |
| `class_students` | Sửa | Chỉ tên gọi hoặc mã; phụ huynh và trẻ không nhập tự do |
| `assignments` | Sửa | Token link lớp, `due_at`, giọng đọc, `revoked_at`, nội dung chia sẻ Zalo |
| `attempts` | Sửa | Thêm `play_mode` (`parent_link` hoặc `teacher_led`) và khóa kiểm tra trùng |
| `usage_counters` | **Mới** | Theo cô và kỳ: số lần AI, ký tự TTS mới, số PDF, giới hạn |
| `moderation_reports` | **Mới** | Báo cáo về nội dung thư viện công khai và media tải lên |

> `play_mode = teacher_led` thuộc chế độ TV **đã hoãn**. **Không tạo giá trị/route này ở bản đầu**; chỉ `parent_link`. (Quyết định mục 8 của `CLAUDE.md`: không viết code, route hay bảng cho TV và realtime.)

## 3. Danh sách bảng đề xuất cho P0.06

Tên theo prompt P0.06 (tên trong `PROMPTS.md` ưu tiên; có chỗ khác PRD: `words` ↔ `vocabulary_items`, `students` ↔ `class_students`, `classrooms`). Chốt tên thật khi làm P0.06 và ghi trong `docs/schema.md`.

| Nhóm | Bảng | Cột chính `[Suy ra]` | Ghi chú |
|---|---|---|---|
| Người dùng | `users` | id, name, email, password, `role` (`teacher`\|`admin`), `school`, `default_accent`, `default_gender`, `default_rate`, `locale`, `locked_at`, `email_verified_at`, `preferred_age_bands` (JSON), `onboarded_at` | Giữ bảng users của starter kit. Khóa/mở cô giáo ở I5 → `locked_at`. Giọng mặc định ở H1 |
| Từ vựng | `words` (`vocabulary_items`) | id, `headword`, `pos`, `spelling_gb`, `spelling_us`, `ipa_gb`, `meaning_vi`, `example_sentence`, `example_vi`, `topic_id`, `unit_id`, `age_bands` (2–4/5–7/8–10, nhiều giá trị), `status` (`chờ duyệt ảnh`\|`đã duyệt`\|`cần sửa`\|`đã ẩn`), `owner_id` (null = từ chung), `visibility` (riêng tư/kho chung) | Trạng thái lấy từ `<select>` ở I3. Từ cô thêm: riêng tư cho đến khi duyệt |
| Từ vựng | `topics`, `units` | id, name (vi, en), curriculum | Chủ đề trong canvas: Con vật, Đồ ăn, Màu sắc, Gia đình, Trường lớp, Số đếm, Cơ thể, Đồ vật, Thời tiết, Nghề nghiệp |
| Media | `media_assets` | id, `type` (image\|audio), path, mime, size, width, height, `owner_id` | **Phải có license** (ràng buộc + test) |
| Media | `asset_licenses` | id, `media_asset_id`, `license` (CC0, CC BY, CC BY-SA, Pexels License, Pixabay License, Tự tạo trong hệ thống), `source_url`, `author`, `attribution_required`, `attribution_text`, `checked_at` | Danh sách loại giấy phép lấy từ `<select>` ở I3. Bỏ NC/ND |
| Media | `vocabulary_media` (`word_media`) | `word_id`, `media_asset_id`, `kind` (image\|audio), `locale` (en-GB, en-US…), `voice` (nữ/nam), `speed` (chậm/thường), `source` (tts\|recorded\|uploaded) | Một audio cho mỗi (locale, voice, speed); cô tự ghi âm có `source=recorded` |
| Bài | `activities` | id, `owner_id`, title, `age_band`, `status` (bản nháp\|đã xuất bản\|lưu trữ), `origin` (tự soạn\|thư viện\|AI soạn), `default_accent`, `game_settings` (JSON: trộn thứ tự, giới hạn thời gian, bật âm thanh, hiện lời giải), `visual_style` (mặc định), `allowed_styles` (danh sách mã style bé được chọn), `kid_can_pick_style` (bool), `source_activity_id` (khi nhân bản từ thư viện), `is_public` | Cột “Trạng thái” và “Nguồn” của C5 |
| Bài | `activity_words` | `activity_id`, `word_id`, position | |
| Bài | `questions` | id, `activity_id`, position, `type`, `schema_version`, `content` (JSON có kiểu: từ nghe, các hình/đáp án, đáp án đúng, lời giải) | Đáp án đúng nằm trong `content`; **không gửi xuống player**. 7 dạng ở D5 (xem `games.md` mục 6) |
| Bài | `activity_snapshots` | id, `activity_id`, `version`, `payload` (JSON cố định, **không chứa đáp án gửi client**), `published_at` | Tạo khi publish/giao |
| Lớp | `classrooms` | id, `teacher_id`, name, `age_band`, `archived_at` | |
| Lớp | `students` (`class_students`) | id, `classroom_id`, `display_name` (**chỉ tên gọi**), `code` (mã nội bộ A01…), `preferred_style` (mã style bé chọn lần trước, có thể rỗng), `archived_at` | Không có họ tên đầy đủ, ngày sinh, SĐT, ảnh, vị trí. Xóa student → xóa attempts |
| Giao bài | `assignments` | id, `activity_snapshot_id`, `classroom_id`, **`token` (unique + index)**, `due_at`, `accent/voice settings`, `allow_replay`, `show_results_to_parent`, `require_pick_name`, `revoked_at`, `zalo_message` | Hình thức giao ở E1 chỉ `Link cho phụ huynh` (TV hoãn) |
| Kết quả | `attempts` | id, `assignment_id`, `activity_snapshot_id`, `student_id`, `play_mode` (`parent_link`), `started_at`, `finished_at`, `score`, `duration_sec`, `idempotency_key` (khóa chống trùng) | Trỏ **snapshot**, không trỏ activity |
| Kết quả | `attempt_answers` | `attempt_id`, `question_id`, `chosen`, `is_correct`, `tries` | Theo từng câu/từ; nguồn của “tỷ lệ đúng theo từ” (E4) và “từ nên ôn thêm” (F9, B1) |
| Hạn mức | `usage_counters` | `user_id`, `period` (tháng), `ai_runs`, `tts_chars`, `pdf_exports`, `open_links`, `upload_mb`, limits | Số ở H2/I6 |
| Kiểm duyệt | `moderation_reports` | id, `target_type/id`, `reporter_id`, reason, `status`, `resolved_by`, `resolved_at` | I4 tab “Báo cáo”; C2 “Báo hình không phù hợp” |

Ràng buộc và quy tắc:
- Khóa ngoại và index rõ ràng; token link unique + index; `onDelete` hợp lý (xóa student → xóa attempts của bé; xóa cô → bài, lớp, kết quả của cô, theo H3 “Xóa tài khoản”).
- Migration có `down()`; không sửa migration đã merge.
- Seeder demo: 1 admin, 1 cô, 1 lớp, 10 bé biệt danh (`DemoSeeder`), 100 từ ở 5 chủ đề (animals, colors, family, food, school) có ảnh placeholder và license mẫu (`WordSeeder`). **Dùng dữ liệu giả.**
- Ngôn ngữ UI nằm trong file ngôn ngữ, không trong DB.

## 4. Dữ liệu mà màn hình cần (tra nhanh)

Xem bảng “Dữ liệu cần” trong từng file `screens/*.md`. Các tổng hợp đáng chú ý:

| Số liệu trên màn | Cách tính `[Suy ra]` |
|---|---|
| “13/18 bé đã chơi” (B1, E3, Share) | Số `students` có ≥ 1 attempt đã nộp của assignment / số bé trong lớp |
| “Điểm trung bình 82%” | Trung bình `score/total` các attempt đã nộp |
| “Thời gian trung bình 4 phút” | Trung bình `duration_sec` |
| Tỷ lệ đúng theo từ (E4) | Trên `attempt_answers` nhóm theo từ; từ thấp nhất tô đỏ |
| “Từ các bé hay nhầm” (B1) | Từ có tỷ lệ sai cao nhất trên các bài đang giao của cô |
| “Bé chọn: bird — Sai, đáp án là fish” (E5) | `attempt_answers.chosen` và đáp án trong snapshot |
| Hạn mức tháng này (H2, thanh bên) | `usage_counters` |

## 5. Sự kiện đo lường (P0.08)

Danh sách đã chốt ở `docs/events.md` (P0.08, làm ở P1.15): mở link, chọn bé, bắt đầu, hoàn thành, lỗi âm thanh. Dùng id nội bộ, **không đưa tên bé vào URL, log, Sentry, sự kiện**.
