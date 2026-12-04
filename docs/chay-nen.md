# Chạy nền: queue worker và scheduler

Hướng dẫn cho máy Ubuntu của Toàn (Apache2, user `www-data`, PHP 8.3). Không cần HTTPS hay tunnel; áp dụng cho cả localhost.

Hai việc nền này làm riêng khỏi trang web. **Web vẫn chạy nếu thiếu cả hai**, nhưng sẽ thiếu hình và bảng đo lường phình dần.

| Việc | Lệnh | Để làm gì | Thiếu thì sao |
|---|---|---|---|
| **Queue worker** | `php artisan queue:work` | Xử lý ảnh cô tải lên (`ProcessWordImage`, P1.05): cắt vuông, nén WebP, dưới 200 KB, gắn vào từ. `QUEUE_CONNECTION=database` | Ảnh cô tải lên kẹt ở "đang xử lý", từ không có hình |
| **Scheduler** | `php artisan schedule:run` mỗi phút | Chạy việc hẹn giờ. Hiện có một việc: `events:prune` hằng ngày (xóa sự kiện đo lường quá 90 ngày, P1.15) | Bảng `events` phình dần (không hỏng gì); `events:prune` chạy tay được |

Xem việc hẹn giờ đang có: `php artisan schedule:list`.

## 1. Khi đang code (thử nhanh)

- `composer dev` đã chạy sẵn `queue:listen` (cùng `artisan serve`, Vite, log). Dùng cách này thì không cần làm gì thêm cho queue.
- Chỉ mở worker riêng: `php artisan queue:work`.
- Thử scheduler: `php artisan schedule:work` (chạy tới khi bấm Ctrl+C, thay cron).

**Quyền ghi `storage/`** (lỗi hay gặp nhất): Apache tạo `storage/app/public/words/` thuộc `www-data`, còn CLI chạy bằng user `vutoan` nên không ghi được. Job báo "Xử lý ảnh lỗi" ở màn từ vựng. Cách chữa: chạy worker bằng đúng user của Apache:

```bash
sudo -u www-data php artisan queue:work
```

## 2. Giữ chạy nền bằng systemd

### Queue worker

Tạo `/etc/systemd/system/mimi-queue.service` (sửa `WorkingDirectory` nếu repo ở chỗ khác):

```ini
[Unit]
Description=Mimi Learn - queue worker
After=network.target mysql.service

[Service]
User=www-data
Group=www-data
WorkingDirectory=/home/vutoan/Desktop/MiMi-Learn
ExecStart=/usr/bin/php artisan queue:work --sleep=3 --tries=2 --max-time=3600
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

Bật và chạy:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mimi-queue
systemctl status mimi-queue          # phải thấy "active (running)"
```

Giải thích: `--tries=2` khớp `ProcessWordImage::$tries`; `--max-time=3600` cho worker tự thoát mỗi giờ rồi systemd bật lại (tránh rò bộ nhớ). `User=www-data` để ghi được `storage/` giống Apache.

**Sau mỗi lần lấy code mới hoặc đổi `.env`:** `php artisan queue:restart` (worker chạy lâu giữ code cũ trong bộ nhớ cho tới khi được báo khởi động lại).

### Scheduler (cron cho `www-data`)

```bash
sudo crontab -u www-data -e
```

Thêm đúng một dòng (sửa đường dẫn nếu cần):

```cron
* * * * * cd /home/vutoan/Desktop/MiMi-Learn && /usr/bin/php artisan schedule:run >> /dev/null 2>&1
```

## 3. Kiểm là chạy được

1. `systemctl status mimi-queue` báo `active (running)`; xem log: `journalctl -u mimi-queue -f`.
2. Vào "Thêm từ mới" (C6), tải một ảnh hợp lệ, xác nhận bản quyền, lưu. Sau vài giây ảnh hiện (không còn "đang xử lý").
3. `php artisan schedule:list` thấy `events:prune`; sau khi cron chạy một phút, `sudo -u www-data php artisan events:report` chạy được.
4. Việc lỗi: `php artisan queue:failed`; chạy lại: `php artisan queue:retry all`.

## 4. Lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách chữa |
|---|---|---|
| Ảnh kẹt "đang xử lý" | Không có worker nào chạy | `systemctl status mimi-queue` hoặc `php artisan queue:work` |
| "Xử lý ảnh lỗi" | Worker chạy bằng user không ghi được `storage/` | Chạy bằng `www-data` (như trên); `ls -ld storage storage/app/public` |
| Sửa code mà worker vẫn chạy kiểu cũ | Worker giữ code cũ trong bộ nhớ | `php artisan queue:restart` |
| `events:prune` không chạy | Chưa có dòng cron | Làm bước "Scheduler" |
| Worker và web dùng hai bản PHP khác nhau | Apache và CLI có thể khác bản | So `apache2ctl -M \| grep php` (máy Toàn: `php8.3`) với `php -v`; dùng cùng bản trong `ExecStart` |

## Chưa nằm trong tài liệu này

- Chạy trên máy chủ thật (production), HTTPS, tunnel để thử điện thoại, thử Zalo: **tạm hoãn** (P1.16, P1.17).
- Redis/Horizon: Phase 1 dùng `database`; đổi khi cần (`QUEUE_CONNECTION`).
- Các unit systemd ở đây mới kiểm cú pháp bằng `systemd-analyze verify`, **chưa chạy thử trên máy Toàn**.
