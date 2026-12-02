# Spec các màn hình

Nguồn: canvas https://claude.ai/artifact/D3uAe1gULUHHkXu8bfxDGA (77 artboard, trang A–K, đọc mã nguồn ngày 2026-12-02). Mỗi màn có một spec ngắn: **Mục đích · Thành phần · Trạng thái · Hành vi · Dữ liệu cần**.

## Cách đọc

- Canvas là **bản vẽ tĩnh có vài tương tác mô phỏng** (nút bấm chuyển màn, hộp kiểm, giọng nói thử). Phần “Thành phần” và nhãn chữ lấy **nguyên văn từ canvas** (chữ tiếng Việt trong giao diện phải giống). Phần “Hành vi”, “Dữ liệu cần”, validate, route lấy từ kế hoạch phase, PRD, hoặc **tự suy ra: gắn `[Suy ra]`**.
- Dữ liệu minh họa trong canvas (tên bé Bảo An, Minh Khoa…, “13/18”, “[ngày]”, “[Tên sản phẩm]”, `co.giao@example.com`) là **giữ chỗ**, không phải dữ liệu thật. **Tên sản phẩm chưa chốt trên canvas** (`[Tên sản phẩm]`); repo dùng “Mimi Learn” (theo `CLAUDE.md`).
- Mỗi màn có mã (A1, B2, …) = tên artboard. Tên file canvas ghi trong ngoặc để tra khi cần.
- Cột **Phase** theo `phases.md`.
- Trên canvas một số mã khác tên file: `Main`=A1, `Dashboard`=B1, `Builder`=D2, `Share`=E2, `Parent`=F1, `Play`=F4, `Admin`=I2, `Map`=bản đồ màn.

## Bản đồ trang và file

| Trang | File spec | Nội dung | Phase chính | Ai dùng |
|---|---|---|---|---|
| A | `a-vao-he-thong.md` | Giới thiệu, đăng ký, đăng nhập, quên mật khẩu, làm quen | 1 | Cô (chưa đăng nhập) |
| B | `b-tong-quan-va-lop.md` | Tổng quan, danh sách lớp, chi tiết lớp, tạo lớp | 1 (đủ ở 2) | Cô |
| C | `c-tu-vung-va-thu-vien.md` | Ngân hàng từ, chi tiết từ, thêm từ, tìm ảnh, nhập file, ghi âm, thư viện, bài của tôi | 1–3 | Cô |
| D | `d-soan-bai.md` | Chọn cách tạo, AI, duyệt nháp, sửa câu, chọn trò, xem thử, phiếu A4 | 1, 2, 4 | Cô |
| E | `e-giao-bai-va-ket-qua.md` | Giao bài, link Zalo, bài đã giao, kết quả | 1–2 | Cô |
| F | `f-be-va-phu-huynh-choi.md` | Phụ huynh mở link, bé chơi, hoàn thành, cổng phụ huynh, bản đồ chặng (điện thoại + laptop) | 1–3 | Phụ huynh, bé |
| G | `g-che-do-lop-hoc-tv-hoan.md` | **Chế độ TV — tạm bỏ (2026-12-02), giữ màn để khôi phục** | Sau Phase 5 | — |
| H | `h-tai-khoan.md` | Cài đặt tài khoản, hạn mức, quyền riêng tư, đăng xuất | 3 | Cô |
| I | `i-quan-tri.md` | Admin: tổng quan, từ vựng, sửa từ, duyệt nội dung, giáo viên, hạn mức và AI | 1, 3, 4 | Quản trị viên |
| J | `j-so-sanh-phong-cach.md` | 3 hướng phong cách màn bé (chưa chốt) | — | — |
| K | `k-visual-style-tro-choi.md` | 8 visual style của trò chơi; cô bật tập style (D6), **bé chọn** (F3b) | 1 (K1), 2 (K3–K8) | Bé (trong tập cô bật) |

Màn không có trong canvas nhưng kế hoạch cần: `[Suy ra]` xác nhận email (P1.01), trang ghi nguồn hình (P3.07, “Nguồn hình ảnh” ở chân trang A1), trang Điều khoản (link ở A3), màn đo lường (P1.15, nội bộ).

## Luồng chính (từ bản đồ trên canvas)

- **Luồng cô giáo:** Giới thiệu (A1) → Đăng ký (A3) → Làm quen (A5) → Đăng nhập (A2) → Chọn cách tạo (D1) → Nhập yêu cầu AI (D2) → AI soạn (D3) → Duyệt nháp (D4) → Sửa câu (D5) → Chọn trò chơi (D6) → Xem thử (D7) → Giao bài (E1) → Link Zalo (E2) → Kết quả (E4) → Từng bé (E5).
- **Luồng làm phiếu và dùng thư viện:** Thư viện (C3) → Xem trước (C4) → Sửa (D5) → Phiếu A4 và PDF (D8); Ngân hàng từ (C1) → Chi tiết từ (C2).
- **Luồng phụ huynh và bé (không tài khoản):** Chọn tên bé (F1) → Sẵn sàng (F3) → Nghe và chạm (F4) → Ghép cặp (F5) → Thẻ học từ (F6) → Đúng sai (F7) → Hoàn thành (F8) → Cổng phụ huynh (F9); nhánh Link hết hạn (F2); Bản đồ chặng (F10) cho nhóm 5–7.
- **Luồng TV (HOÃN):** Giao bài → Chuẩn bị (G1) → Câu hỏi (G2) → Đáp án (G3) → Tổng kết (G4).
- **Luồng quản trị viên:** Từ vựng (I2) → Sửa từ (I3) → Duyệt (I4) → Hạn mức và AI (I6).

## Thanh điều hướng chung

**Trang cô giáo** (A–E, H, C): thanh bên trái:
`Tổng quan` · `Lớp học` · `Bài của tôi` · `Ngân hàng từ vựng` · `Thư viện chung` · `Giao bài và kết quả` · `Cài đặt`; dưới cùng khối **“Hạn mức tháng này”** (nút `Xem chi tiết` → H2) và hồ sơ: avatar chữ cái, `Cô [Tên giáo viên]`, `Giáo viên`, nút `Đăng xuất` (→ H4).

**Trang soạn bài** (D, E1, E2): không dùng thanh bên mà dùng **thanh bước**: `Thoát` · tiêu đề bài · `1. Nội dung` · `2. Chỉnh sửa` · `3. Đầu ra` · `4. Xem thử và giao` · trạng thái lưu (`Đã lưu nháp` / `Đã lưu nháp lúc [giờ]` / `Chưa lưu` / `Đang xử lý`).

**Admin**: thanh bên khác: `Quản trị` · `Từ vựng` · `Duyệt nội dung` · `Hạn mức và AI` (và Tổng quan, Giáo viên). Xem `i-quan-tri.md`.

## Gợi ý route `[Suy ra]`

Tên route/URL bằng tiếng Anh (quy ước code của dự án); chữ hiển thị tiếng Việt.

| Khu | Route | Màn |
|---|---|---|
| Công khai | `/`, `/login`, `/register`, `/forgot-password` | A1–A4 |
| Cô giáo | `/onboarding`, `/dashboard`, `/classes`, `/classes/create`, `/classes/{id}`, `/words`, `/words/{id}`, `/words/create`, `/words/import`, `/words/photo-search`, `/words/{id}/record`, `/library`, `/library/{id}`, `/activities`, `/activities/new`, `/activities/{id}/edit`, `/activities/{id}/games`, `/activities/{id}/preview`, `/activities/{id}/worksheet`, `/assignments`, `/assignments/create`, `/assignments/{id}/share`, `/assignments/{id}/results`, `/assignments/{id}/results/{student}`, `/settings`, `/settings/usage`, `/settings/privacy` | A5–E5, H |
| Phụ huynh/bé | `/play/{token}` (chọn tên, sẵn sàng, chơi, hoàn thành, cổng phụ huynh); trạng thái hết hạn cũng ở đây | F |
| Admin | `/admin` (Filament 3) | I |

Quy tắc chung: mọi route cô có **policy** (chỉ thấy dữ liệu của mình); Admin guard riêng; `/play/{token}` giới hạn tốc độ, không tiết lộ token hợp lệ hay không (hết hạn/sai/thu hồi đều hiện F2).
