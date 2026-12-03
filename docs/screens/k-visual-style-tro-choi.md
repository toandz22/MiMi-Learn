# K. Visual style của trò chơi (8 style)

Cùng màn “Nghe và chạm” (390×844), **đổi bộ da theo chủ đề**: nền, **hình dạng ô đáp án**, màu nút, hiệu ứng. Câu hỏi/đáp án/logic **không đổi**. Mimi vẫn đồng hành ở mọi style. Cô chọn style cho cả bộ trò chơi ở **D6** (`<select>` “Style cho bộ trò chơi này”).

Phase: **Phase 1 chỉ 2 style** (Kawaii J1 và Rừng xanh K1; P1.10); **6 style còn lại ở Phase 2** (P2.09). Tiêu chí: tám style đổi được; ảnh nền và hình dạng ô **nhẹ, tải dưới 1,5MB mỗi style**; cùng một bài đổi được style mà hình dạng ô đáp án đổi theo.

Cách dựng `[Suy ra]`: mỗi style là **một bộ token** (CSS variables) + vài SVG nhỏ cho nền/hình trang trí, không phải code riêng cho từng style. Component ô đáp án nhận `border-radius`/`clip-path` từ token. Bảng token đầy đủ (màu nền gradient, màu nút, viền, màu nhấn, bo góc): `../design-system.md` mục 7.

| Mã | Style | Hình ô đáp án | Màn mẫu | Mã canvas | Gợi ý tuổi (**đoán, chờ Toàn xác nhận**) | Phase |
|---|---|---|---|---|---|---|
| — | Mặc định Mimi (hồng và xanh ngọc) | bo `12px` | F4–F10 | `Play`, `F*` | mọi tuổi | 1 |
| K1 | **Rừng xanh** | lá (`4px 28px 4px 28px`) | Có | `K1-Rung` | 2–4 | 1 |
| K2 | **Đại dương** | bong bóng (`50%`) | Có | `K2-DaiDuong` | 2–4 | 2 |
| K3 | **Vũ trụ** | hành tinh (`50%`), nền tối | Có | `K3-VuTru` | 8–10 | 2 |
| K4 | **Công chúa kẹo ngọt** | bánh (`18px 18px 8px 8px`) | Có | `K4-CongChua` | — | 2 |
| K5 | **Nông trại** | thùng gỗ (`6px`) | Có | `K5-NongTrai` | 2–4 | 2 |
| K6 | **Khủng long** | trứng (`50% 50% 45% 45% / 60% 60% 40% 40%`) | Có | `K6-KhungLong` | 8–10 | 2 |
| K7 | **Thành phố xe cộ** | biển báo (`50%`) | Có | `K7-ThanhPho` | — | 2 |
| K8 | **Tranh bút chì** | khung vẽ tay (`8px 14px 6px 12px`), nét xám | Có | `K8-ButChi` | 8–10 | 2 |

Hành vi chung của màn mẫu K (từ mã canvas): trạng thái `{ chọn, sao, hiệu ứng bật/tắt }`; chạm ô → đúng/sai (như F4); Mimi và bong bóng thoại; nhãn nút “Tiếp” đổi theo trạng thái (`nextLabel`); đọc từ bằng `speechSynthesis`. Liên kết quay về `Parent` (F1). Có công tắc hiệu ứng.

Chủ đề tên canvas: K1 “Style Rừng xanh”, K2 “Style Đại dương”, K3 “Style Vũ trụ”, K4 “Style Công chúa kẹo ngọt”, K5 “Style Nông trại”, K6 “Style Khủng long”, K7 “Style Thành phố xe cộ”, K8 “Style Tranh bút chì”.

**Bé chọn style (2026-12-02):** cô bật tập style ở D6 và đặt style mặc định; bé chọn một style trong tập đó ở **F3b**, máy nhớ theo tên bé (`students.preferred_style`). Không đổi logic trò chơi. Phase 1 chỉ 2 style nên bước chọn chỉ có ý nghĩa khi cô bật ≥ 2 style.

Việc còn mở: chọn phong cách nền cho màn bé (J) **trước** khi áp style, vì style “Mặc định Mimi” sẽ lấy từ hướng J được chọn.

## Đã làm ở P1.10 (2026-12-04): Mimi và Rừng xanh

- **Cấu trúc:** mỗi style là một bộ token trong `resources/js/play/styles/play-styles.ts` (biến CSS `--play-*` đặt lên `<div data-play-style>` bao quanh phần chơi) cộng cảnh nền SVG (`styles/*-scenery.tsx`). Luật dùng token nằm một chỗ, `resources/css/play-styles.css`, chung cho mọi style. Thêm style Phase 2 = thêm một mục `PLAY_STYLES` (+ một cảnh nền nếu có), không sửa component. Mã style lạ rơi về Mimi.
- **Mặc định Mimi không có token:** nó là diện mạo gốc của F4 (canvas). Lưu ý: bảng trên ghi bo `12px` cho Mimi nhưng đó là bo của ô xem trước nhỏ ở F3b/D6; ô đáp án thật ở canvas F4 bo 28–32px và được giữ nguyên.
- **Rừng xanh (K1):** nền gradient 3 điểm `#CDEFD2 → #E9F7DA → #B9E2A2`, đồi, hai cây, lá bay, cáo/thỏ/bướm đi ngang (tắt khi công tắc Hiệu ứng tắt); ô hình vẽ bằng SVG hình lá có cuống và gân, xếp so le nghiêng xen kẽ như canvas; ô chữ (L1, M1, M6) dùng bo `4px 28px 4px 28px`; nút chính xanh lá `#7BC96F` chữ `#123A1A`; nút nghe vàng `#FFD95E`. Đúng = xanh ngọc, sai = đỏ, KHÔNG đổi theo style.
- **Nhẹ:** cảnh nền và lá là SVG/CSS nội tuyến (vài KB), không tải ảnh; mỗi style dưới 1,5MB.
- **Chưa làm (P2.09):** K2–K8 và ảnh nền riêng; cảnh nền/hình ô cho các trò N2 (thẻ lật), M1 dạng hình, M6 vẫn dùng bo góc theo token.
