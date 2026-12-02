/**
 * Chữ tiếng Việt cho ngân hàng từ vựng (P1.04): C1 danh sách và chọn từ, C2 chi tiết từ.
 * Câu chữ lấy nguyên văn từ docs/screens/c-tu-vung-va-thu-vien.md; chữ đánh dấu [Suy ra] là lời đề xuất.
 */
export const words = {
    title: 'Ngân hàng từ vựng',
    description: 'Mỗi từ có hình, phiên âm, nghĩa tiếng Việt và giọng đọc. Cô chọn từ có sẵn hoặc tự thêm từ của mình.',
    addWord: 'Thêm từ mới',
    importFile: 'Nhập từ file mẫu',
    comingSoon: 'Sắp có',

    filters: {
        search: 'Tìm từ',
        searchPlaceholder: 'Tìm từ vựng...',
        topic: 'Chủ đề',
        age: 'Nhóm tuổi',
        unit: 'Unit',
        source: 'Nguồn từ',
        voice: 'Giọng đọc',
        voiceHint: 'Giọng nghe thử trên thẻ từ.', // [Suy ra] "Nghe giọng theo Giọng đọc đã lọc"
        all: 'Tất cả',
        clear: 'Xóa bộ lọc',
        label: 'Bộ lọc từ vựng', // [Suy ra] tên vùng cho trình đọc màn hình
        sources: {
            all: 'Tất cả',
            shared: 'Kho chung',
            mine: 'Từ của cô',
        },
    },

    card: {
        select: 'Chọn',
        selected: 'Đã chọn',
        selectLabel: 'Chọn từ {word}', // [Suy ra] nhãn cho trình đọc màn hình
        unselectLabel: 'Bỏ chọn từ {word}',
        listen: 'Nghe từ {word}',
        listenSlow: 'Nghe chậm từ {word}',
        missingImage: 'Thiếu hình', // [Suy ra]
        mine: 'Từ của cô',
        noImageAlt: 'Từ này chưa có hình dùng được', // [Suy ra]
    },

    results: {
        total: '{total} từ', // [Suy ra]
        pageOf: 'Trang {page}/{last}',
        prev: 'Trang trước',
        next: 'Trang sau',
        paginationLabel: 'Chuyển trang',
        emptyTitle: 'Không tìm thấy từ nào.', // [Suy ra] trạng thái không có kết quả
        emptyText: 'Cô thử bỏ bớt bộ lọc hoặc gõ từ khác nhé.',
        bankEmptyTitle: 'Ngân hàng từ vựng còn trống.', // [Suy ra]
        bankEmptyText: 'Khi có từ mới, từ sẽ hiện ở đây cho cô chọn.',
    },

    selection: {
        summary: 'Đã chọn {count} từ: {words}',
        more: ' và {more} từ nữa',
        clear: 'Bỏ chọn tất cả',
        compose: 'Soạn bài từ các từ đã chọn',
        barLabel: 'Các từ đã chọn', // [Suy ra]
    },

    detail: {
        back: '← Ngân hàng từ vựng',
        backToList: 'Quay lại danh sách',
        listenGb: 'Nghe giọng Anh–Anh',
        listenUs: 'Nghe giọng Anh–Mỹ',
        listenSlow: 'Nghe chậm',
        example: 'Câu ví dụ',
        topic: 'Chủ đề',
        age: 'Tuổi',
        unit: 'Unit',
        usSpelling: 'Chính tả Mỹ: {word}', // [Suy ra]
        mine: 'Từ của cô',
        pending: 'Chờ duyệt', // [Suy ra] trạng thái từ riêng của cô
        addToActivity: 'Thêm vào bài đang soạn',
        removeFromActivity: 'Bỏ khỏi bài đang soạn',
        editWord: 'Sửa từ này',
        noImage: 'Từ này chưa có hình dùng được.', // [Suy ra]
        pronunciation: 'Nghe giọng đọc', // [Suy ra] tên vùng nút nghe
    },

    // Khối nguồn hình ở C2. Lời cho từng loại giấy phép lấy từ C2 và C7 (docs/screens/c-tu-vung-va-thu-vien.md).
    license: {
        title: 'Nguồn hình',
        self_made: 'Hình: tự tạo — Dùng được trong bài của cô, không cần ghi nguồn.',
        cc0: 'Hình: CC0 — Miễn phí, dùng được cho bài giảng và bài in, không cần ghi nguồn.',
        pexels_license: 'Hình: Pexels — Miễn phí, dùng được cho bài giảng và bài in, không cần ghi nguồn.',
        pixabay_license: 'Hình: Pixabay — Miễn phí, dùng được cho bài giảng và bài in, không cần ghi nguồn.',
        cc_by: 'Hình: CC BY (ghi nguồn) — Dùng được trong bài giảng và bài in, cần ghi nguồn.',
        cc_by_sa: 'Hình: CC BY-SA (ghi nguồn) — Dùng được trong bài giảng và bài in, cần ghi nguồn.',
        author: 'Tác giả: {author}',
        source: 'Nguồn: {source}',
        viewSource: 'Xem nguồn',
        attribution: 'Ghi nguồn: {text}',
        attributionNote: 'Ảnh cần ghi nguồn sẽ được ghi ở chân phiếu in.',
    },
} as const;
