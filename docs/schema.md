# Schema DB v1 (P0.06)

Đây là **bản thật** của schema. `docs/data-model.md` chỉ là đầu vào đề xuất ban đầu; khi hai file khác nhau, file này đúng. Nguồn sự thật cuối cùng là các file trong `database/migrations/` (không sửa migration đã merge, thêm migration mới).

MySQL 8, `utf8mb4_unicode_ci`. Mã trạng thái, vai trò, loại giấy phép lưu bằng **mã tiếng Anh** (`pending_review`, `teacher`, `cc_by`...); chữ tiếng Việt hiển thị nằm ở file ngôn ngữ, không nằm trong DB. Các mã này là PHP enum trong `app/Enums/`.

## 1. Sơ đồ

```mermaid
erDiagram
    users ||--o{ classrooms : "teacher_id (cascade)"
    users ||--o{ activities : "owner_id (cascade)"
    users ||--o{ usage_counters : "cascade"
    users |o--o{ words : "owner_id, null = từ chung"
    classrooms ||--o{ students : "cascade"
    classrooms ||--o{ assignments : "cascade"

    topics |o--o{ words : "nullOnDelete"
    units |o--o{ words : "nullOnDelete"
    words ||--o{ word_media : "cascade"
    media_assets ||--o{ word_media : "cascade"
    asset_licenses ||--|{ media_assets : "NOT NULL, RESTRICT"

    activities ||--o{ activity_words : "cascade"
    words ||--o{ activity_words : "cascade"
    activities ||--o{ activity_snapshots : "cascade"
    activity_snapshots ||--o{ assignments : "cascade"
    assignments ||--o{ attempts : "(assignment_id, activity_snapshot_id)"
    students ||--o{ attempts : "cascade"
    attempts ||--o{ attempt_answers : "cascade"
    words |o--o{ attempt_answers : "nullOnDelete"
    students |o--o{ events : "student_id (cascade)"
    assignments |o--o{ events : "nullOnDelete"
```

| Nhóm | Bảng | Ghi chú |
|---|---|---|
| Người dùng | `users` | Bảng của starter kit, thêm `role` (`teacher`\|`admin`, mặc định `teacher`), `school`, giọng đọc mặc định, `locked_at`, `preferred_age_bands` (JSON, A5), `onboarded_at` (NULL = chưa làm quen, P1.02) |
| Từ vựng | `topics`, `units`, `words` | `words.owner_id` null = từ chung; `age_bands` là JSON (`["2_4","5_7"]`); `status` (`pending_review`\|`approved`\|`needs_fix`\|`hidden`) và `visibility` (`private`\|`shared`) |
| Media | `asset_licenses`, `media_assets`, `word_media` | `word_media` gắn ảnh/âm thanh vào từ, kèm `locale`/`voice`/`speed`/`source` cho âm thanh |
| Bài | `activities`, `activity_words`, `activity_snapshots` | `activities.games` là chuỗi mã trò (`["N1","M1","M6"]`); `snapshots.payload` là JSON cố định |
| Lớp và bé | `classrooms`, `students` | `students` chỉ có tên gọi và mã nội bộ |
| Giao bài | `assignments` | `token` unique, `due_at`, `expires_at`, `revoked_at`, giọng đọc |
| Kết quả | `attempts`, `attempt_answers` | `attempts` trỏ snapshot; `attempt_answers` theo từng từ |
| Hạn mức | `usage_counters` | Một dòng cho mỗi (cô, tháng) |
| Đo lường | `events` | P1.15, xem `docs/events.md`: chỉ id nội bộ và máy rút gọn, không tên bé/token/IP |

## 2. Ba nguyên tắc và vì sao

### Nguyên tắc 1: bé không có tài khoản

**Lý do.** Bé 2–10 tuổi không có email, không tự đăng nhập; mỗi tài khoản là một dữ liệu cá nhân của trẻ em phải bảo vệ. Phụ huynh chỉ cần mở link lớp trong nhóm Zalo và chọn tên bé.

**Cách thực hiện.**
- Không có bảng nào lưu email/mật khẩu của bé. `students` chỉ có `display_name`, `code`, `preferred_style`, `archived_at`. Test `StudentPrivacyTest` chốt đúng danh sách cột này: thêm họ tên, ngày sinh, ảnh, địa chỉ, SĐT hoặc vị trí sẽ làm test đỏ.
- Quyền truy cập đến từ `assignments.token`: chuỗi ngẫu nhiên 48 ký tự do hệ thống sinh (`Str::random`, không gán hàng loạt được), `unique` nên có index. "Có hạn" = `expires_at` (null = không hết hạn); "thu hồi được" = `revoked_at`. Dùng `Assignment::active()` / `isActive()`.
- Giới hạn tốc độ nằm ở lớp route (P1.11/P1.12), không nằm ở DB.
- Bé chỉ chọn tên từ danh sách lớp, không nhập tự do. Không đưa `display_name` vào URL, log, Sentry, sự kiện đo lường: dùng id.

### Nguyên tắc 2: publish là chụp bản cố định

**Lý do.** Cô sửa bài sau khi đã giao thì kết quả cũ không được đổi nghĩa (câu hỏi, đáp án, từ đã thay). Nếu `attempts` trỏ vào bài đang sửa thì điểm của bé thành vô nghĩa.

**Cách thực hiện.**
- `activity_snapshots.payload` chứa toàn bộ nội dung bài lúc publish. `ActivitySnapshot` cấm `update` (ném `LogicException`); muốn đổi thì publish bản mới (`version + 1`, `unique(activity_id, version)`).
- `assignments` trỏ `activity_snapshot_id`, không trỏ `activities`.
- `attempts` **không có cột `activity_id`**. Hơn nữa, `attempts` có khóa ngoại **kép** `(assignment_id, activity_snapshot_id)` → `assignments(id, activity_snapshot_id)`: chính DB từ chối lượt chơi trỏ sai bản chụp, không cần tin vào code.
- `attempts.idempotency_key` (unique): máy khách sinh một khóa cho mỗi lượt chơi; gửi lại khi mất mạng không tạo lượt thứ hai.
- **P1.07:** `attempt_answers` có `unique(attempt_id, game_code, word_id)`: mỗi câu (trò + từ) của một lượt chỉ có một dòng; máy chủ ghi đè khi máy bé gửi lại. `chosen` = ô chạm đầu tiên, `is_correct` = ô đầu tiên có đúng không, `tries` = số lần chạm; `attempts.score` = số câu đúng ngay lần đầu, `total` = số câu **có chấm điểm** của bài.
- **P1.09 (năm trò):** N1, L1: `chosen` = id từ của ô chạm đầu; M1: mỗi từ của vòng một dòng (`chosen` = id hình chạm đầu khi từ đó đang chọn); M6: `chosen` = `1` (Đúng) hoặc `0` (Sai), đáp án đúng xác định theo payload (`QuestionCatalog::m6Pairings`); **N2 không chấm điểm: máy chủ nhận nhưng không ghi dòng `attempt_answers` và không tính vào `score`/`total`** (bài chỉ có N2 nộp được với 0/0).
- **Khuôn `activity_snapshots.payload`** (P1.08 sinh khi publish bằng `App\Actions\Activities\BuildActivityPayload`, cũng là nguồn của xem thử D7; P1.07 đọc): `title`, `age_band`, `games` (mã trò còn hợp bài theo thứ tự học, ví dụ `["N2","N1"]`), `settings` (`shuffle_questions`, `shuffle_options`, `sound`; `time_limit`, `show_explanation` luôn false ở Phase 1), `voice` (`accent`, `gender`, `rate`), `visual_style`, `allowed_styles`, `kid_can_pick_style`, `words[]` = `{id, headword, ipa, meaning_vi, image_url}` (`image_url` là cỡ 400px, null nếu từ chưa có hình rõ giấy phép). Payload chứa nội dung bài; gói gửi máy bé do `App\Actions\Play\BuildPlaySession` dựng và không có đáp án rõ. Xuất bản lại khi có thay đổi tạo `version + 1`; chưa đổi gì thì giữ nguyên bản (`PublishActivity`).

### Nguyên tắc 3: mọi ảnh và âm thanh gắn giấy phép

**Lý do.** Dùng ảnh/âm thanh sai giấy phép là rủi ro pháp lý, và bắt buộc ghi nguồn ở nhiều loại giấy phép. Khó truy lại nếu không ghi ngay lúc nhập vào kho.

**Cách thực hiện.**
- `media_assets.asset_license_id` là **`NOT NULL`** với khóa ngoại **`RESTRICT`**: DB không cho tồn tại media thiếu giấy phép, và không cho xóa giấy phép còn media dùng.
- `asset_licenses` có tác giả, nguồn, `source_url`, loại giấy phép, `attribution_required`, `attribution_text`, `checked_at`.
- Loại giấy phép cho phép: `cc0`, `cc_by`, `cc_by_sa`, `pexels_license`, `pixabay_license`, `self_made`. **Cố ý không có NC/ND**: sản phẩm cần cắt, nén, đổi cỡ ảnh.

## 3. Quy tắc xóa (`onDelete`)

| Khi xóa | Hệ quả |
|---|---|
| **Bé** (`students`) | Xóa toàn bộ `attempts`, `attempt_answers` và `events` của bé. Kết quả của bé khác không đổi |
| **Lớp** | Xóa bé, bài giao và kết quả của lớp (sự kiện đo lường của bé xóa theo bé; sự kiện gắn bài/lớp thì giữ, id thành null) |
| **Bài** (`activities`) | Xóa bản chụp, bài đã giao và kết quả của bài đó. Muốn giữ kết quả thì lưu trữ (`status = archived`), đừng xóa. UI phải cảnh báo rõ |
| **Cô** (`users`) | Xóa lớp, bé, bài, từ riêng, hạn mức, kết quả của cô (màn H3 "Xóa tài khoản") |
| **License** | Bị chặn nếu còn media dùng (`RESTRICT`) |
| **Từ** (`words`) | Gỡ khỏi bài (`activity_words`) và `word_media`; `attempt_answers.word_id` thành null (câu trả lời vẫn còn). Nên **ẩn** từ bằng `status = hidden` hơn là xóa |
| **Topic/Unit** | `words.topic_id`/`unit_id` thành null |

Bản sao lưu (backup) phải theo chính sách ở P0.05: xóa bé nghĩa là cũng xóa khỏi bản sao lưu theo thời hạn đã chốt.

## 4. Giả định tôi tự đặt (cần Toàn duyệt)

1. **Tên bảng** theo `PROMPTS.md`: `words`, `students`, `classrooms` (không dùng `vocabulary_items`, `class_students` của PRD). Thêm `word_media` (PRD gọi `vocabulary_media`) để gắn ảnh/âm thanh vào từ.
2. **Không tạo `questions` và `moderation_reports`.** Cả hai có trong `data-model.md` nhưng không nằm trong danh sách P0.06. Bản đầu mỗi trò tự sinh câu từ `activity_words` + `games`; bảng `questions` (sửa từng câu, D5, P4.03) và `moderation_reports` (màn I4) thêm bằng migration mới khi tới mã việc đó.
3. **`attempt_answers` theo từng từ** (đúng prompt): `word_id` + `game_code`, không có `question_id`.
4. **Quan hệ `asset_licenses` – `media_assets` đảo chiều so với `data-model.md`**: media trỏ license (NOT NULL) thay vì license trỏ media. Đây là cách duy nhất để DB tự ép "không có media thiếu license". Một license có thể dùng chung nhiều media (ví dụ cùng một bộ ảnh tự vẽ).
5. **Đã thêm vài cột không có trong prompt nhưng có trong `data-model.md`**: `words.visibility`, `ipa_us`, `spelling_us`, `activities.default_accent/voice_gender/speech_rate`, `allowed_styles`, `kid_can_pick_style`, `assignments.expires_at`, `attempts.total`, `users.school/locked_at/giọng mặc định`, `usage_counters.limits`.
6. **`assignments.expires_at` tách khỏi `due_at`**: `due_at` là hạn làm bài hiển thị cho phụ huynh; `expires_at` là lúc link hết hiệu lực (null = không hết hạn).
7. **`students` không bắt `display_name` unique trong lớp** (hai bé cùng biệt danh vẫn có thể có). Chỉ `code` unique trong lớp.
8. **`age_bands` của từ là cột JSON** (một từ hợp nhiều nhóm tuổi). Nếu P1.04 lọc theo tuổi chậm thì đổi sang bảng nối bằng migration mới.
9. **`play_mode` chỉ có `parent_link`.** Chế độ TV và phòng realtime đã hoãn: không có giá trị, bảng hay route cho chúng.
10. **`assignments.kid_can_pick_style`** (P1.11, migration `2026_12_04_100000`): cờ "Cho bé chọn phong cách" của LẦN GIAO ở E1 (mặc định bật). Bản chụp không sửa được nên cờ của lần giao đè lên `kid_can_pick_style` trong payload: bé chỉ chọn được style khi **cả hai** đều bật (`Assignment::playPayload()`). `require_pick_name` của `data-model.md` KHÔNG có cột: "Bé chọn tên trong danh sách lớp" luôn bật, không tắt được.
11. **`role` không nằm trong `$fillable` của `User`** nên form đăng ký không thể tự nâng quyền admin. Admin tạo bằng seeder/lệnh artisan (P1.01), gán tường minh.
11. **Ảnh seed là một hình SVG giả dùng chung** (`storage/app/public/placeholders/word.svg`, do `WordSeeder` tự tạo), mỗi từ vẫn có dòng `media_assets` + `asset_licenses` riêng (`self_made`, tác giả "Mimi Learn (dữ liệu mẫu)"). 100 từ thật có ảnh thật và giấy phép thật là việc P0.07. Ảnh thật vào kho phải là WebP, dưới 200 KB (quy ước dự án).
12. **Test dùng SQLite trong bộ nhớ** (đã chốt ở P0.01). Các điểm khác MySQL đã kiểm tay trên MySQL 8 (xem mục 6): JSON, khóa ngoại kép, `RESTRICT`, collation `utf8mb4`. Hiện **chưa có** tính năng nào chỉ chạy ở MySQL, nên giữ SQLite; xem lại khi dùng fulltext hoặc truy vấn JSON phức tạp.

13. **`words.image_rejection_reason`** (P1.14, migration `add_image_rejection_reason_to_words_table`): lý do khi admin bấm "Từ chối hình" ở màn I3; xóa khi từ được duyệt lại.
14. **Unit mẫu trong seeder (P1.04):** `WordSeeder` tạo 5 unit chung (`curriculum` = "Mimi Learn (mẫu)", "Unit 1: Animals"…) và gán từng chủ đề vào một unit, để thử bộ lọc unit ở C1. Không có migration mới. Unit và giáo trình thật do người làm nội dung nhập (P0.07, P1.18).
15. **`words.image_state`** (P1.05, migration `add_image_state_to_words_table`): `processing` khi ảnh cô tải lên đang chờ xử lý trong queue, `failed` khi xử lý lỗi, `null` còn lại. Ảnh gốc chờ ở `storage/app/private/word-uploads/` (disk `local`, ngoài web) cho tới khi `ProcessWordImage` chạy xong. Từ riêng của cô có `status = approved`, `visibility = private`.
16. **Quy tắc ai thấy từ nào** nằm ở `Word::scopeVisibleTo()` và `WordPolicy` (xem `docs/screens/c-tu-vung-va-thu-vien.md`, C1). Hình chỉ hiện cho cô khi giấy phép rõ ràng (`Word::publicImage()`).

17. **Không có migration mới ở P1.12.** F1/F9 dùng cột đã có: `students` (chỉ `id`, `display_name`), `assignments.show_results_to_parent`/`allow_replay`/`due_at`, `attempts.score`/`total`/`duration_sec`, `attempt_answers.is_correct`. Bé được nhớ ở session máy chủ (`play.student.<id lần giao>`, ghi khi phụ huynh chọn tên) và `localStorage` của máy phụ huynh (id bé, không tên); không thêm cột hay cookie riêng. Kết quả cho phụ huynh chỉ tra được bằng `attempts.idempotency_key` của chính lượt đó.

18. **Bảng `events` mới ở P1.15** (migration `2026_12_05_100000_create_events_table`). `student_id` `cascadeOnDelete` (xóa bé thì xóa sự kiện của bé); `assignment_id`, `classroom_id`, `attempt_id` `nullOnDelete`. Chỉ có id, nhãn máy rút gọn (`device_os`/`device_browser`/`device_type`) và `props` JSON nhỏ; test chốt danh sách cột. Không có `updated_at`. Xem `docs/events.md`.

## 5. Dữ liệu demo (seeder)

```bash
php artisan migrate:fresh --seed
```

- `WordSeeder`: 5 chủ đề (`animals`, `colors`, `family`, `food`, `school`) × 20 từ = **100 từ**, có IPA Anh–Anh, nghĩa tiếng Việt, loại từ, nhóm tuổi, ảnh placeholder và giấy phép mẫu. Dữ liệu ở `database/seeders/data/words.php`. Chạy lại không tạo trùng.
- `DemoSeeder`: `admin@mimi.test` (admin), `teacher@mimi.test` (cô giáo), mật khẩu `password`; lớp "Lớp Chồi 1" và 10 bé chỉ có biệt danh (`Bin`, `Bơ`, `Cún`...). **Tự từ chối chạy ở production** vì mật khẩu đoán được.
- Đừng chạy `migrate:fresh` trên DB có dữ liệu thật: nó xóa hết bảng.

## 6. Kiểm

```bash
php artisan test tests/Feature/Schema     # Pest: schema, ràng buộc, seeder, quyền
php artisan migrate:fresh --seed           # chạy trên MySQL của bạn
```

`tests/Feature/Schema/` gồm: migrate:fresh --seed và rollback (`down()` của mọi migration), xóa bé xóa kết quả, không tạo được media thiếu license, attempt trỏ đúng snapshot (kể cả DB từ chối snapshot sai), snapshot bất biến, token duy nhất và tự sinh, `role` không gán hàng loạt được, danh sách cột `students`.

