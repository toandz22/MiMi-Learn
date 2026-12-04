# docs/ – Tài liệu và spec của Mimi Learn

Thư mục này là **nguồn sự thật** cho Claude Code và cho người làm. Tài liệu gốc nằm trên claude.ai (Docs, canvas thiết kế) mà Claude Code trên máy **không đọc được**, nên toàn bộ đã được xuất sang Markdown tiếng Việt ở đây (xuất ngày 2026-12-02). Khi sửa spec, sửa ở đây rồi commit; bản trên claude.ai chỉ để xem hình.

## Đọc theo thứ tự

| File | Nội dung | Khi nào đọc |
|---|---|---|
| `../CLAUDE.md` | Quyết định đã chốt, quy ước code, bảo mật trẻ em | **Luôn đọc đầu tiên** |
| `decisions-and-gaps.md` | Chỗ các nguồn lệch nhau, việc còn mở, chỗ tự suy ra | Khi thấy hai tài liệu nói khác nhau |
| `prd.md` | Sản phẩm, người dùng, luồng, nội dung, âm thanh, ảnh, chi phí, rủi ro | Hiểu “làm gì và vì sao” |
| `phases.md` | 6 phase, mã việc `P0.01`…`P5.09`, công, “Xong khi”, phụ thuộc | Mỗi lần nhận một mã việc |
| `games.md` | 16 trò chơi, phiếu in, giọng đọc, nhóm tuổi | Làm khung chạy game, trình tạo bài |
| `data-model.md` | Bảng DB, ba nguyên tắc kiến trúc | Làm migration, model, policy |
| `chay-nen.md` | Chạy queue worker và scheduler (xử lý ảnh, dọn sự kiện) | Cài máy mới, ảnh cô tải lên không hiện |
| `events.md` | Sự kiện đo lường (P0.08): đo gì, ghi ở đâu, không ghi gì | Làm hoặc sửa đo lường, Sentry |
| `design-system.md` | Màu, chữ, nút 3D, Mimi, animation, 8 visual style | Làm component giao diện |
| `screens/README.md` | Bản đồ 77 màn, luồng, route gợi ý | Trước khi làm một màn |
| `screens/<trang>.md` | Spec từng màn: mục đích, thành phần, trạng thái, hành vi, dữ liệu | Khi làm đúng màn đó |

## Cách dùng khi làm một mã việc

1. Mở `phases.md`, tìm mã việc (vd `P1.07`): đọc **Màn**, **Cần có trước**, **Xong khi**.
2. Mở các file màn tương ứng ở `screens/` (cột “Màn” cho biết mã như F4, D6).
3. Đọc `games.md` / `data-model.md` / `design-system.md` phần liên quan.
4. Làm đúng phạm vi mã việc, **không** mở sang mã việc khác.
5. Nếu thay đổi mâu thuẫn quyết định đã chốt hoặc đụng chỗ ghi “hỏi Toàn” trong `decisions-and-gaps.md`: **dừng và hỏi**.

## Quy ước đánh dấu trong tài liệu

- `[Suy ra]` = nguồn không nói, người soạn tự suy ra. Coi là đề xuất, có thể đổi.
- `(Giả định)` = giả định có sẵn trong tài liệu gốc.
- “**Canvas**” = https://claude.ai/artifact/D3uAe1gULUHHkXu8bfxDGA — vẫn là chuẩn giao diện khi cần xem hình; chữ trong ngoặc kép lấy nguyên văn từ canvas.
- Dữ liệu mẫu trên canvas (“Bảo An”, “13/18”, `[ngày]`, `[Tên sản phẩm]`) là giữ chỗ.

## Việc cần giữ đồng bộ

- Khi P0.06 xong, nó tạo `docs/schema.md` (bản thật của schema). `data-model.md` chỉ là đầu vào.
- Khi Toàn chốt các việc mở (TV, phong cách J, …), cập nhật `decisions-and-gaps.md`, `design-system.md`, `CLAUDE.md`.
- Nếu canvas thay đổi, sửa file spec tương ứng trong cùng PR.

## Nguồn xuất

| Tài liệu gốc | Đường dẫn |
|---|---|
| PRD bổ sung (Docs) | https://claude.ai/artifact/MrKncg9k7uiiRXqJUKNFUs |
| Danh sách trò chơi theo ba nhóm tuổi (Docs, bản đầu, chưa đủ mục) | https://claude.ai/artifact/3KdyAkDnQjN1rrTu3oCzDz |
| Kế hoạch phase và ước lượng (Docs) | https://claude.ai/artifact/9EFmZhEYGUNZGZ7JVfVfB6 |
| Canvas giao diện (A–K, 77 màn) | https://claude.ai/artifact/D3uAe1gULUHHkXu8bfxDGA |
