# F. Phụ huynh và bé chơi (không cần tài khoản)

Phase 1 (P1.07 khung chạy game, P1.09 năm trò đầu, P1.12 màn phụ huynh và bé): F1–F9 và bản laptop F1L–F9L. Phase 2: F10 bản đồ chặng, phản hồi theo tuổi (P2.08), thêm trò (P2.07). Phase 3: 5 trò cuối (P3.06), hiệu năng (P3.08).

**Một bản responsive**: điện thoại **390×844** (F1–F10) và laptop **1440×900** (F1L–F10L, bố cục lại cho màn rộng). Cùng logic, cùng component, **không làm hai bản code riêng** (quyết định đã chốt). Việc còn lại “Làm bản laptop cho F1–F9” theo hướng dẫn dự án: **canvas hiện đã có F1L–F10L**; việc là dựng code responsive khớp cả hai khung.

Route: `/play/{token}` (token trong link lớp). Đây là **bundle React riêng**, mỗi trò một chunk (lazy), chỉ CSS/SVG/Web Audio (máy yếu, trình duyệt trong Zalo). Không script quảng cáo/theo dõi bên thứ ba. Chơi toàn màn hình, không link ra ngoài, không quảng cáo, không thoát nhầm.

## Bố cục laptop so với điện thoại (từ canvas)

| | Điện thoại 390px | Laptop 1440px |
|---|---|---|
| Khung | Một cột; Mimi trên, thẻ câu hỏi, đáp án, nút | Hai cột: **cột trái ~340px** (Mimi lớn ~270px + bong bóng thoại), **cột phải** là câu hỏi và đáp án; thanh tiến độ rộng tối đa ~760px ở giữa |
| Đầu trang | Logo, “Bé: <tên>”, ngôi sao | Logo, ngôi sao, nút âm thanh/hiệu ứng (46px tròn), “Bé: <tên>” |
| Cổng phụ huynh | Một cột | Hai thẻ cạnh nhau (kết quả | từ cần ôn + nút) |
| Cỡ nút | cao 58px | cao 68px, chữ 21px |
| Focus | — | viền focus 4px `#3D0F26` |

## Khung chạy trò chơi dùng chung (P1.07)

- Luồng câu hỏi: lần lượt từng câu/thẻ; thanh tiến độ trên cùng (mỗi câu một đoạn, đoạn đã xong màu xanh ngọc `#64BBB8`, chưa xong màu trắng).
- Ngôi sao tích lũy ở góc (`starCount`), hiệu ứng `pop` khi tăng.
- Phản hồi đúng/sai, Mimi, bong bóng thoại, confetti — xem `../design-system.md`.
- **Ghi attempt**; **gửi lại khi mất mạng** (mất mạng 10 giây vẫn lưu được kết quả); **tải trước hình và âm thanh** của bài; chấm điểm ở máy chủ (đáp án đúng không nằm trong gói client trước khi chấm `[theo PRD]`; canvas demo chấm trong client chỉ để minh họa).
- **Đã làm ở P1.07 (quyết định của Toàn: "dấu băm cục bộ + máy chủ chấm lại"):**
  - Gói gửi máy bé KHÔNG chứa đáp án rõ. Mỗi câu có `salt` và `proof = sha256(salt:id ô đúng)`; máy bé băm ô vừa chạm rồi so để phản hồi tức thì (đúng/sai, Mimi), kể cả khi mất mạng. Điểm lưu DB do máy chủ **chấm lại từ bản chụp bài**, không tin cờ "đúng" nào từ máy bé. Giới hạn đã chấp nhận: người cố dò có thể thử từng ô (3–4 lựa chọn).
  - Gửi kết quả: `PUT /play/{token}/attempts/{key}` gửi TOÀN BỘ trạng thái (các ô đã chạm theo thứ tự mỗi câu). Gửi lại/gửi trùng cho cùng kết quả (khóa lượt chơi unique, mỗi câu một dòng). Chưa gửi được thì giữ trong localStorage, thử lại 1s → 2s → 4s → 8s → 10s, gửi ngay khi có mạng lại, gửi bù ở lần mở sau. Mất mạng: chỉ báo nhẹ "Mạng đang chập chờn…", bé vẫn chơi tiếp.
  - Lưu `attempt_answers`: `chosen` = ô chạm ĐẦU TIÊN, `is_correct` = ô đầu tiên có đúng không, `tries` = số lần chạm. `attempts.score` = số câu đúng ngay lần đầu, `total` = số câu của bài `[Suy ra]` (bé được thử lại không giới hạn nên "đúng" chỉ có nghĩa nếu tính lần đầu).
  - Bố cục (khớp canvas F3/F4/F8 và bản L): nền `#E6F6F5` (token `mimi-play-bg`) có vòng tròn trôi và sao lấp lánh. Một component; từ 1024px đổi sang bố cục laptop.
    - F3: điện thoại một cột (bong bóng trên Mimi 220px, chữ, nút 62px); laptop hai cột (cột trái 340px bong bóng trên Mimi 300px, cột phải chữ 60px + nút 76px).
    - F4: điện thoại có nút X (hỏi lại trước khi thoát), thanh tiến độ, sao, công tắc; nút nghe xanh ngọc 84px bên trái từ; ô hình 2×2 cao 136px, không chữ dưới hình; Mimi 84px và bong bóng đuôi trái nằm ở đáy, nút `Tiếp` dính đáy. Laptop: cột trái 340px (bong bóng trên Mimi 270px), nút nghe 120px, từ 84px, ô hình 4 cột (từ 1280px; 1024–1279px dùng 2 cột), `Tiếp` ở cuối cột phải.
    - F8: ba sao hiện lần lượt, Mimi nhảy, "Hoàn thành!" `#8F2D5F`, thẻ tổng sao, nút `Chơi lại`.
    - Khác canvas có chủ ý: công tắc và nút X cao 44px (canvas 38/42px) vì yêu cầu đích chạm ≥ 44px; thẻ "Tổng số sao" đứng ở chỗ thẻ sticker; Mimi vẽ lại theo canvas (nơ xanh ngọc) trong `play-mimi.tsx`, khác bản tạm `MimiMascot` của P0.02. Chip "Phong cách" làm ở P1.10 (xem F3b). Chưa làm: "Đổi tên bé" (F1, P1.12), sticker mới, "Về bản đồ" (F10, P2.08), thẻ "Dành cho bố mẹ" (F9, P1.12).
  - Chế độ xem thử (D7): cùng khung, `mode = "preview"`, không bé, không endpoint, KHÔNG ghi attempt; có dòng "Đang xem thử: kết quả không được lưu." `[Suy ra]`.
- Công tắc `Âm thanh` và `Hiệu ứng` (đầu màn); `prefers-reduced-motion` tắt hiệu ứng.
- Tải bài < 60 giây trên 4G (P1.09); < 4 giây trên 4G/điện thoại đời thấp, Lighthouse di động ≥ 80 (P3.08).
- Âm thanh phát từ **thao tác chạm của người dùng** (trình duyệt chặn tự phát); nút “Đưa cho con/Bắt đầu chơi” mở khóa âm thanh.

## F1. Phụ huynh mở link từ Zalo — `Parent` / `F1L-PhuHuynh` · Phase 1

- **Mục đích:** phụ huynh thấy bài, chọn tên con.
- **Thành phần:** nhãn “Bài tập từ cô giáo · Lớp [Tên lớp]”; tên bài (“Con vật quanh em”), “8 từ mới”, “Khoảng 5 phút”, “Hạn: [ngày]”; Mimi + bong bóng (“Con tên gì ạ? Chạm vào tên của con nhé!”; “Zzz… Chạm tên con để Mimi dậy nhé!” khi ngủ; sau khi chọn: “Chào <tên>! Mimi sẵn sàng rồi!”); lưới tên bé (avatar chữ cái + tên + chấm màu); nút **`Đưa cho con`** (vô hiệu khi chưa chọn: “Chọn tên con trước”); “Bấm nút rồi đưa điện thoại cho con. Nhớ bật tiếng nhé.”; “Không tìm thấy tên con? Nhờ cô thêm vào lớp.” Laptop: “Con tên gì ạ? Chạm vào tên của con”, “Bấm nút rồi đưa máy cho con”.
- **Hành vi:** chọn tên → Mimi `happy` + đọc “Hello <tên>” (speechSynthesis); `Đưa cho con` → F3. **Chọn từ danh sách lớp, không có ô gõ.** Hiện thông báo quyền riêng tư ngắn lần đầu và đồng ý (PRD mục 8) `[chưa có trên canvas; Suy ra]`. Link sai/hết hạn/thu hồi → F2.
- **Dữ liệu:** `assignments` (qua token) → snapshot (tên bài, số từ, hạn), `students` của lớp (chỉ `display_name`, `id`). Không tên bé trong URL.
- **Đã làm ở P1.12 (2026-12-04):** điện thoại một cột (thẻ bài, Mimi 78px + bong bóng bên phải, danh sách bé một cột, nút `Đưa cho con` dính đáy màn vì lớp có thể có hàng chục bé); laptop (≥ 1024px) hai cột (cột trái 440px: thẻ bài, bong bóng trên Mimi 230px; cột phải: tiêu đề "Con tên gì ạ? Chạm vào tên của con", lưới 2 cột, nút + dòng nhắc cạnh nhau), nền hồng nhạt `mimi-page` như canvas (khác nền xanh ngọc của màn bé), laptop có hai công tắc và nhãn đen "Dành cho bố mẹ". **Danh sách bé và tên lớp KHÔNG nằm trong HTML** của trang chơi (Zalo và bộ xem trước link đọc HTML đó; test `PlayAttemptTest` chốt điều này từ P1.07): F1 lấy qua `GET /play/{token}/roster` (chỉ id và tên gọi, bé lưu trữ không hiện, `Cache-Control: no-store`). Chọn tên: Mimi `happy`, bong bóng "Chào <tên>! Mimi sẵn sàng rồi!", đọc "Hello <tên>" (chỉ khi Âm thanh bật); không có ô gõ tên. `Đưa cho con` gọi `POST /play/{token}/student {student_id}`: máy chủ kiểm bé thuộc lớp và chưa lưu trữ (422 nếu không), ghi session (tải lại trang vẫn đúng bé) và trả style bé đó đã nhớ; chờ tối đa 2,5 giây, quá thì vào F3 với style mặc định. **Nhớ bé cho lần mở sau** = id bé lưu trong `localStorage` của máy theo link (khóa băm, không lưu tên, không lưu token nguyên văn); mở lại link thì bé đó được chọn sẵn, phụ huynh vẫn phải bấm `Đưa cho con`. Chọn bé mới = khóa lượt chơi mới (khóa gắn một bé, máy chủ từ chối dùng lại cho bé khác). Tên lớp thêm chữ "Lớp" nếu cô đặt tên chưa có ("Chồi 1" → "Lớp Chồi 1"; "Lớp Chồi 1" giữ nguyên). Chấm màu avatar theo `id % 5`; chữ cái trên chấm hồng dùng `mimi-ink`, các chấm khác chữ trắng. Lỗi tải danh sách: báo nhẹ + `Thử lại`; lớp chưa có bé: "Lớp này chưa có bé nào…" và khóa nút. Xem thử của cô (D7) và `/demo` không có F1 (vào thẳng F3). **Thông báo quyền riêng tư lần đầu** (hộp thoại có đồng ý, nhớ trong `localStorage`): `[Suy ra]`, canvas chưa vẽ và lời do mình đề xuất, chờ rà soát pháp lý (P0.05).

## F2. Link hết hạn hoặc đã thu hồi — `F2-LinkHetHan` / `F2L` · Phase 1

- **Thành phần:** Mimi ngủ; “Link này đã hết hạn”; “Cô giáo cần gửi lại link mới vào nhóm Zalo. Bố mẹ nhắn cô giúp con nhé.”; nút `Thử mở lại`; chú thích “Thông báo này cũng hiện khi cô giáo đã thu hồi link hoặc link bị nhập sai.”
- **Hành vi:** **một thông báo chung cho mọi lỗi token** (không tiết lộ nguyên nhân); giới hạn tốc độ.
- **Đã làm ở P1.12:** F2 đầy đủ trong cùng `play-unavailable.blade.php`: Mimi ngủ (150px điện thoại, 300px laptop; mắt nhắm, chữ z trôi, đuôi lắc, thân thở, tắt khi `prefers-reduced-motion`), tiêu đề, hướng dẫn, `Thử mở lại` viền đen, chú thích (cuối trang ở điện thoại, trong cột chữ ở laptop). Vẫn là HTML tĩnh KHÔNG script, không tài nguyên ngoài (nên dùng phông hệ thống thay Nunito) và không công tắc âm thanh/hiệu ứng của F2L (trang không có JS).
- **Đã làm ở P1.11:** bản chữ tối thiểu (tiêu đề, câu hướng dẫn, `Thử mở lại`, chú thích). Status 404, CÙNG nội dung cho token sai khuôn dạng, không tồn tại, hết hạn, thu hồi. Chống dò token: mỗi lần mở link sai tính một lượt "trượt" theo IP, quá 20 lượt/phút thì 429 (`mimi.assignments.miss_limit`); ngoài ra `throttle:play` 120 lần/phút theo (IP, token).

## F3. Sẵn sàng chơi (bật tiếng) — `F3-BatDau` / `F3L` · Phase 1

- **Thành phần:** “Bé: <tên>”; Mimi + bong bóng (“Chào <tên>!”, khi chạm Mimi: “Hello! Mimi đây!”); “Sẵn sàng chưa, <tên>?”; “8 từ mới · khoảng 5 phút”; nhắc “Bố mẹ bật tiếng giúp con. Nếu điện thoại đang để chế độ im lặng, con sẽ không nghe được từ.” (iPhone: công tắc im lặng tắt âm web); **chip “Phong cách: <tên style> · Đổi”** (→F3b; mới 2026-12-02); nút `Bắt đầu chơi`; `Đổi tên bé` (→F1).
- **Hành vi:** mở màn → đọc “Hello” (sau ~0,5s) + Mimi `happy`; chạm Mimi → “Hello! I am Mimi” + confetti. `Bắt đầu chơi` → vào trò đầu (hoặc F10 nếu 5–7 tuổi dùng bản đồ chặng). **Mở khóa audio ở lần chạm này.** Phát hiện máy không có giọng → báo nhẹ, không treo (P1.06).
- **Đã làm ở P1.12:** `Đổi tên bé` là liên kết chữ dưới nút `Bắt đầu chơi` (canvas: chữ đậm 15px/18px màu `#8F2D5F`; làm đích chạm cao ≥ 44px, có gạch chân), về F1 và chọn sẵn bé hiện tại. Không có ở xem thử (D7, `/demo`). Chuỗi trò theo bài đã chạy từ P1.07/P1.09 (lần lượt các trò cô chọn, mỗi trò trọn rồi mới sang trò sau).

## F3b. Bé chọn phong cách — `F3S-ChonPhongCach` (390×844) / `F3SL-ChonPhongCach` (1440×900) · Phase 1 (P1.10, 2 style); 5 style còn lại ở P2.09

- **Nguồn:** câu hỏi của Toàn (2026-12-02): “phong cách có thể do bé lựa chọn được không?” → **Được.** Cô chọn tập style cho phép ở D6; bé chọn một trong số đó. Bản đầu (Phase 1) chỉ có 2 style (Mimi, Rừng xanh) nên màn này **chỉ cần khi cô bật từ 2 style trở lên**; nếu cô chỉ bật 1 style hoặc tắt `Cho bé tự chọn style`, ẩn chip “Phong cách” ở F3.
- **Vào từ:** chip “Phong cách: … Đổi” ở F3. **Ra:** `Chơi thôi, <style>` (→F10 hoặc trò đầu), `Quay lại` (→F3).
- **Thành phần (điện thoại):** nút `Quay lại`; nhãn tên bé; Mimi nhỏ; “<tên> thích phong cách nào?” + “Chạm vào một hình. Mimi nhớ cho lần sau.”; lưới 2 cột các **style cô đã bật** (mẫu 5: Mimi hồng và xanh, Rừng xanh, Đại dương, Nông trại, Khủng long), mỗi ô có **xem trước nhỏ** (nền + 4 ô đáp án đúng hình dạng style), tên style, dấu tích hồng ở ô đang chọn, nhãn “Cô chọn sẵn” ở style mặc định; nút `Chơi thôi, <style>`.
- **Thành phần (laptop):** cột trái lưới 3 cột; **cột phải xem trước lớn** “Màn chơi của <tên> sẽ như vầy” (khung điện thoại 250×430, đổi theo style đang chọn) + nút `Chơi thôi`.
- **Hành vi:** chạm ô → chọn (một lựa chọn), xem trước đổi ngay; **không thể chọn style cô chưa bật** (không hiện); style ban đầu là style mặc định của bài hoặc style bé đã chọn lần trước. **Nhớ theo tên bé**: lưu `students.preferred_style` (chỉ là khóa style, không dữ liệu cá nhân); mở link lần sau tự áp lại. Bé chọn trước khi chơi, không đổi giữa chừng một ván (giảm rối). Đổi style **không đổi câu hỏi hay logic chấm điểm**. Nếu style bé nhớ không còn trong tập cô bật (cô đã tắt), dùng style mặc định.
- **Khả năng tiếp cận:** mỗi ô là nút thật có `aria-pressed`; tên style hiện bằng chữ, không chỉ bằng màu; đích chạm ≥ 44px; trẻ chưa đọc được nhận biết bằng hình xem trước (**không dựa vào chữ**); `[Suy ra]` có thể đọc tên style bằng speechSynthesis khi chạm.
- **Dữ liệu:** `activities.allowed_styles`, `activities.visual_style` (mặc định), `assignments` (cờ cho phép chọn), `students.preferred_style`.
- **Đã làm ở P1.10 (2026-12-04):** chip ở F3 nằm giữa thẻ nhắc bật tiếng và nút `Bắt đầu chơi` (điện thoại: rộng hết hàng; laptop: tự co, canh trái), cao 58px/68px, viền xanh ngọc 3px, ô màu nhỏ là mẫu nền style, chữ `Đổi` màu `#8F2D5F` (theo canvas F3, F3L). F3b dựng theo F3S (điện thoại) và F3SL (laptop: lưới 3 cột + khung điện thoại xem trước 250×430). Chỉ liệt kê style trong `allowed` mà máy chủ gửi, nên không chọn được style cô chưa bật. `Chơi thôi, <style>` chốt style, lưu `students.preferred_style` (PUT `/play/{token}/style`, chỉ id bé và khóa style) rồi vào thẳng trò đầu (chưa có F10); `Quay lại` về F3, không đổi gì. Xem thử của cô (D7) thấy cả bước chọn nhưng không lưu. F3 và F3b luôn giữ diện mạo Mimi (canvas); style áp cho phần chơi (F4–F7) và màn hoàn thành F8. Kiểm ở máy chủ: `StyleChoice` (tập style, mặc định luôn nằm trong tập, tắt "Cho bé tự chọn" = mọi bé style mặc định). Chữ ở `lang.play.style`; `[Suy ra]`: "Con thích phong cách nào?" khi chưa chọn bé.
- **Chưa làm (chờ mã khác):** cờ "tắt quyền chọn" ở mức lần giao (E1, P1.11); đọc tên style bằng giọng khi chạm (`[Suy ra]` ở mục Khả năng tiếp cận).

## F4. Bé chơi: nghe và chạm — `Play` / `F4L-NgheVaCham` · Phase 1 (trò N1)

- **Mục đích:** nghe một từ, chạm hình đúng.
- **Thành phần:** thanh tiến độ; sao; lời hướng dẫn “Nghe và chạm vào hình đúng”; **từ** (to) + IPA; nút nghe lại (có vòng sóng `ring`); 4 ô hình (mỗi ô có tên nghĩa nhỏ); bong bóng Mimi; nút `Tiếp`. Màn kết thúc: “Hoàn thành! Con đã nghe và chạm đúng {n} từ” + `Chơi lại` + “Dành cho bố mẹ: xem kết quả của con” (→F9).
- **Lệch nguồn đã gặp ở P1.07:** F4 ghi "tiếng buzz" khi sai, còn `games.md` mô tả N1 "không có tiếng báo lỗi" (nhóm 2–4). P1.07 theo F4 (buzz nhẹ, công tắc Âm thanh tắt được); P2.08 sẽ quyết theo nhóm tuổi. Chờ Toàn chốt.
- **Luật (từ mã canvas):**
  - Vào câu: **đọc từ tự động sau ~0,7s**.
  - **Chạm đúng:** ô đổi xanh ngọc (`alive`), các ô còn lại mờ 40%, đọc lại từ, Mimi `happy`, confetti, bong bóng “<từ> nghĩa là <nghĩa>! Giỏi quá!”, từ nhảy `dance`, hiện nút `Tiếp`.
  - **Chạm sai:** ô rung + đỏ, Mimi `oops`, tiếng buzz, **đọc lại từ sau 0,7s**, bong bóng “Ồ, chưa đúng. Nghe lại rồi thử nữa nhé!”. Được thử lại không giới hạn.
  - **Sai ≥ 2 lần:** ô đáp án đúng **nhấp nháy** (`hintp`) + “Mimi gợi ý nè, hình đang nhấp nháy!”.
  - **Sao:** đúng ngay lần 1 → **3 sao**; sau 1 lần sai → 2; sau ≥ 2 lần sai → 1.
  - Thứ tự đáp án trong mỗi câu có thể trộn (cài đặt D6).
  - Bong bóng khi Mimi ngủ: “Zzz… Mimi buồn ngủ. Bé chạm hình đi!”.
- **Phản hồi theo tuổi (P2.08):** luật “sao” này là bản demo; nhóm 2–4 **không điểm thua**, không đỏ gắt `[theo games.md]`.

- **Đã làm ở P1.09:** luật F4 nằm ở hook `useTapRound` (`resources/js/play/games/shared/use-tap-round.ts`), dùng chung với L1.

## L1. Bé chơi: trắc nghiệm chữ — Phase 1 (P1.09) `[Suy ra]`

- **Canvas chưa có màn riêng.** Dựng theo khung F4 (nút nghe + từ + IPA ở trên) nhưng **đáp án là chữ**: bé nghe và thấy từ tiếng Anh, chọn **nghĩa tiếng Việt** đúng trong tối đa 4 đáp án. Điện thoại: đáp án một cột (mỗi ô một dòng cao ≥ 64px); laptop: hai cột.
- **Luật:** y hệt N1 (đọc từ sau ~0,7s; chạm sai: ô đỏ rung, buzz, đọc lại chậm sau 0,7s, thử lại không giới hạn; sai ≥ 2 lần: ô đúng nhấp nháy; sao 3/2/1).
- **Đáp án đánh lạc hướng:** lấy từ các từ khác của bài, **không lấy hai đáp án trùng nghĩa** (dữ liệu hai từ cùng nghĩa vẫn dựng được).
- **Chữ (đề xuất, được đổi):** "Nghe từ và chọn nghĩa đúng"; gợi ý "Mimi gợi ý nè, đáp án đang nhấp nháy!".
- **Hướng ngược (nghĩa → từ)** chưa làm; muốn thêm thì đổi câu hỏi, không đổi luật.

## F5. Bé chơi: ghép từ với hình — `F5-GhepCap` / `F5L` · Phase 1 (trò M1)

- **Thành phần:** “Nối từ với hình đúng” (laptop: “chạm một từ, rồi chạm hình của nó”); cột từ (cat, dog, fish) và cột hình (đã xáo); sao, tiến độ 3 đoạn, nút `Xong`.
- **Luật:** **chạm một từ trước** (từ được chọn đổi màu xanh ngọc, đọc từ); rồi **chạm hình**. Đúng: cả hai đổi xanh ngọc, đọc từ, Mimi `happy`, cặp khóa. Sai: hình rung + đỏ, `oops`, đọc lại từ sau 0,7s. Chưa chọn từ mà chạm hình: không làm gì (Mimi nhắc “Chạm vào một từ trước nhé!”). Sai ≥ 2: hình đúng của từ đang chọn nhấp nháy (“Mimi gợi ý: hình đang nhấp nháy là của từ bé chọn đó!”). **Sao:** cặp đúng ngay lần 1 = 3, sau đó = 2. Xong cả 3 → confetti kéo dài, hiện `Xong` (→F8).
- **Chạm để chọn, chạm để đặt — không kéo thả.**
- **Đã làm ở P1.09:** một câu = một **vòng 2–3 cặp** (bài 8 từ → 3+3+2; 4 từ → 2+2; cần ≥ 3 từ). Thanh tiến độ mỗi vòng một đoạn. Từ ở cột trái theo thứ tự bài, hình ở cột phải đã xáo (không cùng thứ tự với từ). Chạm từ khác khi đang chọn một từ: đổi từ đang chọn. Cặp đã đúng bị khóa. Kết quả ghi mỗi từ một dòng (`choices` = các hình đã chạm khi từ đó đang chọn); `Xong` ở vòng cuối. Sao: mỗi cặp 3 hoặc 2, nên vòng 3 cặp tối đa 9 sao `[Suy ra]` (đúng spec "đúng ngay = 3, sau đó = 2").

## F6. Bé chơi: thẻ học từ (chạm để lật) — `F6-TheHocTu` / `F6L` · Phase 1 (trò N2)

- **Thành phần:** “Chạm vào thẻ để lật” / “Đây là con gì?” / “Chạm để lật thẻ”; thẻ lớn (mặt trước: hình; mặt sau: từ + IPA + nghĩa); nút `Nghe lại`, `Thẻ tiếp`, `Xong` (thẻ cuối).
- **Luật:** **không chấm điểm** (nhưng sao +1 khi lật). Chạm thẻ → lật 3D (`rotateY(180°)`), đọc từ, Mimi “Nói theo Mimi nào: <từ>!”. Chạm lần nữa lật lại. `Thẻ tiếp` mờ (55%) khi chưa lật; bấm khi chưa lật → Mimi `oops`, rung nhẹ (nhắc lật trước). Thẻ mới vào bằng `cardin`. Thẻ cuối đã lật → `Xong` + confetti (→F8).

- **Đã làm ở P1.09:** thẻ tiếp là nút của chính trò (`selfAdvance`), khung không vẽ nút `Tiếp`. Thẻ lật bằng CSS 3D (tắt khi tắt Hiệu ứng). Lật lần đầu cộng 1 sao và ghi xong thẻ; không có dòng kết quả ở máy chủ (N2 không chấm, không tính vào điểm/tổng). Chữ mặt trước dùng "Đây là gì?" thay cho "Đây là con gì?" vì bài có thể là đồ vật `[Suy ra]`. Thẻ chưa lật bấm `Thẻ tiếp`: Mimi nói "Lật thẻ trước nhé!" `[Suy ra]` và thẻ rung. Không tự đọc từ lúc vào thẻ (chỉ khi lật hoặc bấm `Nghe lại`).

## F7. Bé chơi: đúng hay sai — `F7-DungSai` / `F7L` · Phase 1 (trò M6)

- **Thành phần:** “Hình và từ có khớp nhau không?”; thẻ hình + **từ**; hai nút lớn `Đúng` / `Sai`; sao; `Tiếp`/`Xong`.
- **Luật (có thử lại 1 lần):** chọn đúng → thẻ xanh ngọc, “Đúng rồi! …”; nếu cặp *không khớp* thì Mimi giải thích (“Đây là con chó (dog), không phải fish!”). Chọn sai lần 1 → `retry`: “Chưa đúng. Bé thử lại một lần nữa nhé!”. Sai lần 2 → **hiện đáp án** (`reveal`) kèm giải thích. **Sao:** đúng ngay = 3, sau thử lại = 2.

- **Đã làm ở P1.09:** từ hiện cạnh hình là từ đúng hoặc một từ KHÁC, chọn **xác định theo bài** (không ngẫu nhiên, để máy chủ chấm lại): xếp các từ theo crc32, nửa hạng lẻ bị ghép lệch, nên đúng một nửa số câu là khớp. Sao: đúng ngay = 3, đúng sau khi thử lại = 2, phải hiện đáp án = 1 `[Suy ra]` (spec chỉ nói 3 và 2). Lúc vào câu đọc từ hiện cạnh hình sau ~0,7s; khi đúng đọc từ đúng của hình. Chọn Đúng/Sai lưu `chosen` 1/0.

## F8. Hoàn thành bài — `F8-HoanThanh` / `F8L` · Phase 1

- **Thành phần:** Mimi nhảy; “Hoàn thành!”; “Con đã học 8 từ mới”; ngôi sao tổng; **“STICKER MỚI — Chú mèo vàng”**; nút `Về bản đồ` (→F10), `Chơi lại` (→F3); “Dành cho bố mẹ” + `Xem kết quả của con` (→F9).
- **Hành vi:** vào màn → confetti + đọc “Well done”; chạm Mimi → “Hooray” + confetti. Nộp attempt ở bước này (nếu chưa) `[Suy ra]`. Sticker: gợi ý **mỗi bộ từ/bài có sticker** (xem F10) `[Suy ra]`.
- **Đã làm ở P1.12:** thẻ sticker theo canvas (vòng màu xoay, mèo cam, "STICKER MỚI", "Chú mèo vàng"; Phase 1 chỉ có MỘT sticker cố định, chưa có bộ sưu tập, chưa lưu, đến F10 ở P2.08) thay thẻ "Tổng số sao" của P1.07 (tổng sao vẫn đọc được qua nhãn của ba ngôi sao: "Tổng số sao: N"). `Chơi lại` là nút viền đen (canvas `b3-white`) và **ẩn khi cô tắt "Cho bé chơi lại nhiều lần"** (`assignments.allow_replay`, E1). Thẻ "Dành cho bố mẹ" + `Xem kết quả của con` chỉ hiện khi cô bật "Cho phụ huynh xem kết quả" (`show_results_to_parent`) và đang ở link thật (không có ở xem thử). Chưa làm: `Về bản đồ` (F10).

## F9. Cổng phụ huynh và kết quả của con — `F9-CongPhuHuynh` / `F9L` · Phase 1

- **Mục đích:** chỉ phụ huynh xem kết quả (chặn bé bấm nhầm).
- **Thành phần:** nhãn đen “Dành cho bố mẹ”. *Cổng:* “Bố mẹ trả lời giúp con nhé” / “Chọn đáp án đúng để xem kết quả.” / phép tính “7 + 5 = ?” / ba nút `10` `12` `14`; sai → “Chưa đúng, bố mẹ thử lại nhé.” *Sau khi qua:* thẻ “<tên bé> · <bài>”, **“7/8 từ đúng · 3:40”**; thẻ “Từ con nên ôn thêm” (hình + từ + IPA + nghĩa); “Cô giáo cũng xem được kết quả này. Hệ thống chỉ lưu tên gọi của con.”; nút `Chọn bé khác` (→F1), `Chơi lại` (→F3).
- **Hành vi:** phép tính nên **ngẫu nhiên mỗi lần** (canvas cố định 7+5) `[Suy ra]`. Chỉ hiện nếu cô bật “Cho phụ huynh xem kết quả sau khi bé chơi” ở E1. Không tên bé trong URL.
- **Dữ liệu:** `attempts` của bé trong phiên.
- **Đã làm ở P1.12:** cổng là phép cộng hai số 3–9 (tổng 7–18), ba đáp án khác nhau (đáp án đúng ±1..4), xếp tăng dần; **sai thì báo "Chưa đúng, bố mẹ thử lại nhé." và ĐỔI phép tính** (bé không dò từng nút được). Qua cổng mới gọi `GET /play/{token}/results/{key}`: `key` là khóa lượt chơi ngẫu nhiên (16–64 ký tự) của chính lượt vừa chơi, nên một phụ huynh có link lớp KHÔNG xem được kết quả của bé khác (đoán id không đủ). Máy chủ trả 404 nếu cô tắt cờ hoặc link hết hạn/thu hồi, 202 `{pending:true}` nếu chưa nhận đủ kết quả (máy bé còn đang gửi: máy phụ huynh gửi bù rồi hỏi lại 0,8s → 8s, tổng ≈ 40s, rồi báo "Chưa lấy được kết quả" + `Thử lại`), 200 `{score, total, durationSec, review[]}`. "Đúng" = ô chạm ĐẦU TIÊN (như E4); `review` = mỗi từ có ít nhất một câu sai ngay lần đầu (hình, từ, IPA, nghĩa; không lặp từ), `total = 0` (bài chỉ có thẻ học N2) thì hiện "Bài này con học bằng thẻ từ nên chưa có điểm." Đúng hết: "Con làm đúng ngay lần đầu cả bài, giỏi quá!" `[Suy ra]`. Thời gian là `duration_sec` do máy bé đo, định dạng `m:ss`. Điện thoại một cột (thẻ điểm, thẻ từ ôn, ghi chú, hai nút); laptop hai cột 560px (trái: điểm + ghi chú; phải: từ ôn + hai nút). `Chọn bé khác` về F1 CHƯA chọn ai; `Chơi lại` về F3 (ẩn nếu cô tắt chơi lại). Gate không có nút quay lại (canvas không vẽ): muốn thoát, phụ huynh tải lại trang.

## Màn chơi thử công khai `/demo` (P1.12, nút `Xem bé chơi thử` ở A1)

- Cùng khung chạy của bé, chế độ xem thử (`mode = "preview"`): không bé, không F1, không endpoint, KHÔNG ghi attempt; có dòng "Đang xem thử: kết quả không được lưu." ở F3. Bài mẫu nằm trong code (`BuildDemoPlayPayload`): "Con vật quanh em", 8 từ (fish, cat, dog, bird, rabbit, frog, tiger, elephant), cả 5 trò, hai style (bé chọn được), giọng Anh–Anh nữ chậm. Không cần tài khoản, lớp hay dữ liệu thật; không chạm DB.
- Hình là emoji vẽ thành ảnh SVG nhúng trong gói (`[Suy ra]`, thay bằng ảnh thật khi P0.07 xong). Có `throttle:play`, `noindex`, `no-referrer`.

## F10. Bản đồ chặng (nhóm 5–7) — `F10-BanDoChang` / `F10L` · Phase 2 (P2.08)

- **Mục đích:** khung tiến độ gamified cho bé 5–7: một **bộ từ = một bản đồ 5 chặng**.
- **Thành phần:** sao; nhãn “BỘ TỪ” + tên (“Con vật quanh em”); dòng phụ (“Chặng 2 trên 5 · Mimi đang đợi bé!”); đường đi với **5 nút**: `1 Làm quen từ` (thẻ học từ F6) → `2 Nghe và chạm` (F4) → `3 Ghép cặp` (F5) → `4 Đúng hay sai` (F7) → `5 Rương quà` (F8, to hơn); nút đã xong ✓ (xanh ngọc), nút hiện tại (hồng, nhấp nháy), nút chưa mở (xám, khóa); **Mimi đi** tới chặng hiện tại (animation 0,9s); “Sticker của bé” (hàng sticker: mèo, chó, táo, cá, cúp; chưa có thì “?”); thanh tiến độ (0/24/50/76/100%).
- **Hành vi:** chạm nút mở → vào chặng; chạm nút khóa → không làm gì (hoặc Mimi lắc). Hoàn thành chặng → mở chặng kế + Mimi di chuyển + sao +3 + sticker. Xong cả 5 → “Bé đã hoàn thành cả 5 chặng!”. **Nút “Xem thử: giả lập xong chặng này” chỉ là công cụ demo trên canvas, không đưa vào sản phẩm.**
- **Ghi chú:** các chặng ánh xạ tới trò của bài; bài chỉ có 1 trò thì bản đồ ngắn lại `[Suy ra]`.

## Cải tiến tùy chọn (chưa chốt, theo danh sách việc còn lại)

- **F4–F8:** sao, **tim**, và **được thử lại một lần** (nhóm 5–7 theo P2.08: sao và tim, thử lại một lần).
- **F9/E4:** kết quả theo từng từ (đã có “từ nên ôn thêm”).
