# Sự kiện đo lường (P0.08, làm ở P1.15)

Tài liệu 1 trang chốt **đo cái gì, ghi ở đâu, không ghi gì**. Code ở P1.15 làm đúng file này. Các chỗ `[Suy ra]` được đổi.

Mục đích: biết phụ huynh và bé có dùng không (mở link, chơi xong), và giọng đọc lỗi ở loại máy nào. Không để theo dõi người.

## 1. Năm sự kiện

| Tên (`events.name`) | Khi nào | Ghi ở đâu | `props` |
|---|---|---|---|
| `link_opened` | Phụ huynh mở `/play/{token}` (mỗi lần tải trang) | Máy chủ, `PlayController::show` | — |
| `student_picked` | Phụ huynh chọn tên bé (F1) | Máy chủ, `PlayStudentController::save` | — |
| `attempt_started` | Lượt chơi được tạo lần đầu | Máy chủ, `RecordAttempt` (chỉ khi tạo mới; gửi lại cùng khóa không ghi thêm) | — |
| `attempt_completed` | Lượt chơi được nộp lần đầu | Máy chủ, `RecordAttempt` (chỉ lần chuyển sang đã nộp) | `score`, `total`, `duration_sec` |
| `audio_error` | Giọng đọc lỗi trên máy bé | Máy bé gửi `POST /play/{token}/events` | `kind` |

Bốn sự kiện đầu ghi ở máy chủ, nên không giả được bằng cách gọi endpoint và không tốn thêm request của bé. Chỉ lỗi âm thanh do máy bé báo. Màn xem thử (D7) và `/demo` không ghi gì (không có lượt giao bài).

`kind` của `audio_error` (khớp `SpeechStatus`/`SpeakResult` ở `resources/js/lib/speech/engine.ts`):

| `kind` | Ý nghĩa | Nguồn |
|---|---|---|
| `unsupported` | Trình duyệt không có `speechSynthesis` | `status = unsupported` |
| `no_voice` | Có `speechSynthesis` nhưng không có giọng tiếng Anh | `status = no-voice` |
| `blocked` | Bị chặn vì chưa có chạm của người dùng (autoplay) | `lastResult = blocked` (lần tự đọc lúc mở trang, `quiet`, không tính) |
| `playback_error` | Lỗi phát hoặc quá giờ | `lastResult = error` hoặc `timeout` |

Mỗi lần tải trang máy bé gửi tối đa **một sự kiện cho mỗi `kind`**, để máy lỗi không làm ngập bảng.

## 2. Mỗi dòng (`events`) có gì

`id`, `name`, `created_at`, các id nội bộ nếu có (`assignment_id`, `classroom_id`, `student_id`, `attempt_id`), `device_os`, `device_browser`, `device_type`, `props` (JSON nhỏ như bảng trên).

Máy rút gọn từ user agent, **không lưu chuỗi user agent gốc**:
- `device_os`: `android`, `ios`, `windows`, `macos`, `linux`, `other`.
- `device_browser`: `chrome`, `safari`, `firefox`, `edge`, `samsung`, `zalo`, `facebook`, `other`. Tách riêng `zalo` vì phụ huynh mở link từ nhóm Zalo.
- `device_type`: `mobile`, `tablet`, `desktop`, `other` (không có user agent).

## 3. KHÔNG ghi (bắt buộc, có test)

- Tên bé, tên lớp, tên cô, nội dung từ vựng, chữ nhập tự do.
- Token của link lớp (là mật khẩu của link) và URL đầy đủ.
- Địa chỉ IP, user agent gốc, vị trí, cookie, mã nhận diện thiết bị.
- Không dùng dịch vụ phân tích bên thứ ba và không nhúng script bên thứ ba vào màn bé.
- Xóa bé thì xóa sự kiện của bé (`student_id` có `cascadeOnDelete`). Bé lưu trữ thì giữ, như kết quả chơi.

## 4. Endpoint, giới hạn, lưu trữ

- `POST /play/{token}/events`, trong nhóm route `play` (đã có `throttle:play`) và thêm `throttle:play-events` `[Suy ra]` 20 lần/phút cho mỗi (IP, token). Chỉ nhận `name = audio_error` và `kind` trong bảng trên; trường khác bị bỏ, không báo lỗi. Token sai, hết hạn hay đã thu hồi: trả 204 và không ghi (không lộ link còn sống hay không). Miễn CSRF như các route `play` khác.
- Máy bé gửi bằng `fetch` không chờ kết quả; gửi lỗi thì bỏ qua, không bao giờ làm gián đoạn trò chơi. Máy chủ ghi hỏng cũng không làm hỏng việc chơi.
- Giữ **90 ngày** `[Suy ra]` (`MIMI_EVENTS_RETENTION_DAYS`, P0.05 pháp lý có thể đổi). `php artisan events:prune` chạy hằng ngày (`routes/console.php`, cần `schedule:run`).
- `link_opened` đếm mỗi lần tải trang (F5 là đếm thêm) `[Suy ra]`.

## 5. Xem số liệu và lỗi hệ thống

- **Trang `/admin/measurement`** (Filament, chỉ admin): 4 thẻ số 7 ngày kèm số 30 ngày, tỷ lệ hoàn thành (nộp / bắt đầu), bảng 7 ngày gần nhất, bảng lỗi âm thanh theo (hệ điều hành, trình duyệt, loại lỗi) kèm số lượt mở link của đúng máy đó. Cùng số liệu in được bằng `php artisan events:report`.
- **Sentry** chỉ phía máy chủ (PHP, `sentry/sentry-laravel`). Bật khi có `SENTRY_LARAVEL_DSN`; để trống thì tắt hẳn. `send_default_pii = false` (không cookie, body, header, IP), tắt breadcrumb SQL, và `SentryScrubber` thay token trong URL `/play/...` thành `/play/{token}` trước khi gửi. **Không** cài Sentry cho trình duyệt (là script bên thứ ba); lỗi phía bé đi qua `audio_error`.
