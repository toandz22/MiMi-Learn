# Mimi Learn

Web SaaS cho cô giáo tạo trò chơi và phiếu bài tập in tiếng Anh cho bé 2–10 tuổi. Stack: Laravel 12 + React (Inertia, TypeScript, Tailwind 4) + MySQL 8, chạy local bằng Apache2 trên Ubuntu.

Đọc `CLAUDE.md` để biết quyết định đã chốt và quy ước. Prompt khởi động ở `PROMPTS.md`.

## 1. Môi trường

Cần: PHP 8.2 trở lên (khuyên 8.3), Composer 2, Node 20+, MySQL 8, Apache2 có `mod_rewrite`, Git.

Máy của Toàn đã kiểm (02/12/2026):

| Thành phần | Hiện có | Ghi chú |
|---|---|---|
| PHP CLI | 8.3.36 | đạt |
| PHP của Apache | `mod_php` 8.3 (`php8.3.load`) | trùng bản CLI, không cần sửa |
| Composer | 2.9.4 | đạt |
| Node / npm | 22.23 / 10.9 | đạt |
| MySQL | 8.0.46 | đạt |
| Apache | 2.4.58, `mpm_prefork`, `rewrite` đã bật | đạt |
| Extension PHP | `pdo_mysql`, `mbstring`, `xml`, `curl`, `zip`, `intl`, `gd`, `bcmath` | đủ |
| **`pdo_sqlite`** | **thiếu** | cần cho test, cài ở dưới |

Việc còn phải làm (cần `sudo`):
```
sudo apt install php8.3-sqlite3     # test chạy bằng SQLite trong bộ nhớ
```
Máy còn cài PHP 7.4 và 8.4 nhưng Apache chỉ nạp 8.3. Đừng `a2enmod php7.4`/`php8.4` kẻo làm hỏng các dự án khác trên máy. Nếu nghi Apache và CLI khác bản, đối chiếu: `php -v` với `apache2ctl -M | grep php`.

Máy khác (chưa có gì): thêm PPA `ondrej/php` rồi `sudo apt install php8.3 php8.3-cli libapache2-mod-php8.3 php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-intl php8.3-gd php8.3-bcmath php8.3-sqlite3 apache2 mysql-server git unzip acl`. Composer bản mới theo getcomposer.org (bản `apt` thường cũ). Node 20+ dùng nvm hoặc NodeSource.

## 2. Lấy mã và cài phụ thuộc

```
git clone https://github.com/toandz22/MiMi-Learn.git
cd MiMi-Learn
composer install
npm ci
cp .env.example .env
php artisan key:generate
```

## 3. Cấu hình `.env` và CSDL

`.env.example` đã đặt sẵn: `APP_NAME="Mimi Learn"`, `APP_URL=http://mimi.test`, `APP_LOCALE=vi`, `APP_TIMEZONE=Asia/Ho_Chi_Minh`, MySQL `mimi_learn` (utf8mb4), `QUEUE_CONNECTION=database`, `SESSION_DRIVER=database`. Chỉ cần điền `DB_PASSWORD` trong `.env`.

Tạo CSDL và user riêng (không dùng root). Đổi `doi_mat_khau_cua_ban` cho cùng mật khẩu đã điền vào `.env`:
```
sudo mysql -e "CREATE DATABASE mimi_learn CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER 'mimi'@'localhost' IDENTIFIED BY 'doi_mat_khau_cua_ban'; GRANT ALL ON mimi_learn.* TO 'mimi'@'localhost'; FLUSH PRIVILEGES;"
php artisan migrate
```
Phải `migrate` trước khi mở web: session và queue dùng bảng trong DB, chưa có bảng thì trang báo 500. Không commit file `.env`.

Dữ liệu demo (100 từ, 1 lớp, 10 bé biệt danh, 1 admin, 1 cô giáo; chỉ cho máy dev):
```
php artisan migrate:fresh --seed     # CẢNH BÁO: xóa hết bảng trong DB đang trỏ tới rồi dựng lại
```
Tài khoản demo: `admin@mimi.test` và `teacher@mimi.test`, mật khẩu `password`. Seeder này tự từ chối chạy ở production. Chi tiết bảng: `docs/schema.md`.

Test **không** đụng DB này: `phpunit.xml` ép dùng SQLite trong bộ nhớ.

## 4. Vhost Apache2

DocumentRoot phải trỏ vào thư mục **`public`**. Mã ở `/home/vutoan/Desktop/MiMi-Learn` (clone chỗ khác thì đổi đường dẫn).

> **Đừng dùng `http://localhost`.** Trên máy này, vhost mặc định của Apache (khớp mọi tên chưa khai báo, kể cả `localhost`) là `admin-localhost.gorillaroi.com`, nên `localhost` sẽ ra dự án khác. Mimi dùng tên miền ảo **`http://mimi.test`**.

Tạo vhost (`sites-available`, rồi bật):
```
sudo tee /etc/apache2/sites-available/mimi.test.conf >/dev/null <<'EOF'
<VirtualHost *:80>
    ServerName mimi.test
    DocumentRoot /home/vutoan/Desktop/MiMi-Learn/public

    <Directory /home/vutoan/Desktop/MiMi-Learn/public>
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/mimi-error.log
    CustomLog ${APACHE_LOG_DIR}/mimi-access.log combined
</VirtualHost>
EOF
sudo a2enmod rewrite                      # máy này đã bật sẵn, chạy lại không sao
sudo a2ensite mimi.test.conf
echo "127.0.0.1 mimi.test" | sudo tee -a /etc/hosts
sudo apache2ctl configtest && sudo systemctl reload apache2
```
(Cảnh báo `Could not reliably determine the server's fully qualified domain name` là bình thường.)

Quyền thư mục. Apache chạy bằng `www-data`, mã nằm trong home của bạn. Kiểm `www-data` đi vào được tới thư mục mã (cần quyền `x` cho "others" ở mọi cấp):
```
namei -m /home/vutoan/Desktop/MiMi-Learn      # máy này đã đủ (home và Desktop là drwxrwxrwx)
# nếu một cấp thiếu x:  sudo chmod o+x /home/vutoan
```
Cho `www-data` ghi vào `storage/` và `bootstrap/cache/` (kể cả file mới do bạn chạy `artisan` tạo ra, nên cần ACL mặc định):
```
cd /home/vutoan/Desktop/MiMi-Learn
sudo setfacl -R  -m u:www-data:rwx storage bootstrap/cache
sudo setfacl -dR -m u:www-data:rwx storage bootstrap/cache
```
(`setfacl` có sẵn trên máy này; máy khác: `sudo apt install acl`. Cách đơn giản hơn: đặt dự án ở `/var/www/mimi-learn`, `sudo chown -R $USER:www-data .`, `chmod -R g+w storage bootstrap/cache`.)

## 5. Chạy lần đầu

```
npm run dev        # giữ cửa sổ này mở (Vite, cổng 5173)
```
Mở **http://mimi.test**: thấy trang chủ Laravel. Trang mẫu design system (chỉ khi `APP_ENV=local`): **http://mimi.test/design-system**. Nếu không chạy `npm run dev`, build một lần bằng `npm run build`.

Xử lý hàng đợi (ảnh, email), từ khi có tính năng dùng queue: `php artisan queue:work` ở cửa sổ khác.

### Kiểm tra chất lượng

```
composer lint        # Pint, chỉ kiểm tra (tự sửa: composer lint:fix)
npm run lint         # ESLint, chỉ kiểm tra (tự sửa: npm run lint:fix)
npm run types        # TypeScript
npm test             # Vitest: test component React (resources/js/**/*.test.tsx)
npm run build        # cần chạy ít nhất một lần trước khi test
php artisan test     # Pest (hoặc: composer test)
composer check       # lint + eslint + types + vitest + pest, một lệnh
```
Test render trang Inertia nên cần `public/build/manifest.json`: lần đầu (hoặc sau khi `rm -rf public/build`) chạy `npm run build` trước. CI cũng build trước khi test.

**CI** (`.github/workflows/ci.yml`) chạy các bước trên cho mọi pull request và khi gộp vào `main`. Test dùng SQLite trong bộ nhớ thay vì MySQL: runner không cần dịch vụ phụ, nhanh hơn, và không thể xóa nhầm DB dev. Khi bắt đầu có schema dùng tính năng riêng của MySQL (JSON, fulltext...) thì xem lại (đổi sang dịch vụ MySQL 8 trong CI).

## 6. Thử trên điện thoại (từ P1.16)

Điện thoại không thấy `mimi.test`. Khi cần thử link lớp trên điện thoại hoặc trong Zalo thật, dùng HTTPS tunnel (Cloudflare Tunnel hoặc ngrok) trỏ vào Apache localhost, đặt `APP_URL` thành địa chỉ tunnel. Chưa cần ở P0.

## Sự cố thường gặp
| Triệu chứng | Cách xử lý |
|---|---|
| `http://localhost` ra dự án khác | đúng như dự kiến, dùng `http://mimi.test` (mục 4) |
| `mimi.test` không phân giải | thiếu dòng `127.0.0.1 mimi.test` trong `/etc/hosts` |
| 404 mọi route ngoài `/` | chưa bật `rewrite` hoặc thiếu `AllowOverride All` |
| 403 Forbidden | `www-data` không đi qua được thư mục home: kiểm `namei -m` (mục 4) |
| 500, log báo permission denied | quyền ghi `storage/` và `bootstrap/cache/`: chạy lại `setfacl` |
| 500, báo bảng `sessions` không tồn tại | chưa `php artisan migrate`, hoặc sai thông tin DB trong `.env` |
| Trang trắng, thiếu CSS/JS | `npm run dev` chưa chạy, hoặc chạy `npm run build` |
| Tắt `npm run dev` rồi trang vẫn tìm cổng 5173 | còn file `public/hot`: xóa nó |
| `Vite manifest not found` khi test | chạy `npm run build` trước |
| `No application encryption key` | `php artisan key:generate` |
| `could not find driver` (mysql) | thiếu `php8.3-mysql`; restart Apache |
| `could not find driver` (sqlite, lúc chạy test) | `sudo apt install php8.3-sqlite3` |
| Web chạy PHP khác với dòng lệnh | Apache và CLI dùng 2 bản PHP; xem mục 1 |
