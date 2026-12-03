/**
 * Chữ tiếng Việt cho ngân hàng từ vựng (P1.04): C1 danh sách và chọn từ, C2 chi tiết từ;
 * và cô thêm/sửa từ (P1.05): C6.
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
        imageProcessing: 'Đang xử lý ảnh', // [Suy ra] trạng thái C6 "đang xử lý ảnh"
        imageFailed: 'Xử lý ảnh lỗi', // [Suy ra]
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
        empty: 'Chưa chọn từ nào.', // [Suy ra] thanh chọn từ ở trình tạo bài hiện cả khi chưa chọn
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
        imageProcessingNote: 'Hình đang được xử lý, vài giây nữa sẽ hiện.', // [Suy ra]
        imageFailedNote: 'Xử lý ảnh bị lỗi. Cô bấm “Sửa từ này” rồi tải ảnh khác nhé.', // [Suy ra]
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

    // C6 (P1.05). Nhãn, nút, ghi chú lấy nguyên văn từ docs/screens/c-tu-vung-va-thu-vien.md (C6); [Suy ra] là lời đề xuất.
    form: {
        createTitle: 'Thêm từ mới', // [Suy ra] tiêu đề trang
        editTitle: 'Sửa từ', // [Suy ra]
        back: '← Ngân hàng từ vựng',
        intro: 'Từ cô thêm nằm trong “Từ của cô”. Chỉ cô dùng được, trừ khi cô gửi lên kho chung.',

        vocab: {
            title: 'Từ vựng',
            headword: 'Từ tiếng Anh',
            headwordPlaceholder: 'butterfly',
            autofillNote: 'Hệ thống tự điền phiên âm và gợi ý nghĩa. Cô sửa lại nếu chưa đúng.',
            // Phase 1 chưa có nguồn tự điền: ghi rõ để cô tự gõ, không hứa điều chưa có.
            manualNote: 'Phiên âm và nghĩa cô tự gõ nhé. Tự điền sẽ có ở bản sau.', // [Suy ra]
            ipa: 'Phiên âm',
            ipaPlaceholder: '/ˈbʌtəflaɪ/', // [Suy ra]
            autofill: 'Tự điền',
            meaning: 'Nghĩa tiếng Việt',
            meaningPlaceholder: 'con bướm', // [Suy ra]
            example: 'Câu ví dụ (không bắt buộc)',
            examplePlaceholder: 'The butterfly is pink.', // [Suy ra]
            exampleMeaning: 'Nghĩa của câu ví dụ (không bắt buộc)', // [Suy ra] C2 hiện kèm nghĩa
            pos: 'Loại từ', // [Suy ra] DB bắt buộc có loại từ; mặc định Danh từ
            topic: 'Chủ đề',
            topicPlaceholder: 'Chọn chủ đề',
            unit: 'Unit (không bắt buộc)', // [Suy ra]
            unitPlaceholder: 'Không thuộc unit nào',
            age: 'Nhóm tuổi',
            ageHint: 'Chọn một hoặc nhiều nhóm.', // [Suy ra]
        },
        parts: {
            noun: 'Danh từ',
            verb: 'Động từ',
            adjective: 'Tính từ',
            adverb: 'Trạng từ',
            preposition: 'Giới từ',
            pronoun: 'Đại từ',
            determiner: 'Từ hạn định',
            numeral: 'Số từ',
            interjection: 'Thán từ',
            phrase: 'Cụm từ',
        },

        image: {
            title: 'Hình',
            empty: 'Chưa có hình',
            ready: 'Đã có hình', // [Suy ra] trạng thái "đã có hình"
            processing: 'Đang xử lý ảnh', // [Suy ra]
            processingNote: 'Hình đang được xử lý, vài giây nữa sẽ hiện.', // [Suy ra]
            failed: 'Xử lý ảnh lỗi', // [Suy ra]
            failedNote: 'Cô tải ảnh khác nhé.', // [Suy ra]
            upload: 'Tải ảnh lên',
            replace: 'Đổi ảnh', // [Suy ra]
            remove: 'Bỏ ảnh đã chọn', // [Suy ra]
            search: 'Tìm ảnh miễn phí',
            confirm: 'Tôi được phép dùng ảnh tải lên này',
            confirmRequired: 'Cô cần xác nhận “Tôi được phép dùng ảnh tải lên này” thì mới lưu được ảnh.', // [Suy ra] trạng thái chặn lưu
            note: 'Ảnh tìm trong thư viện miễn phí đã có giấy phép, cô không cần xác nhận. Trên điện thoại cô có thể chụp ảnh trực tiếp.',
            squareNote: 'Ảnh được cắt vuông ở giữa và nén tự động.', // [Suy ra]
            preparing: 'Đang chuẩn bị ảnh…', // [Suy ra]
            badType: 'Cô chọn ảnh JPG, PNG hoặc WebP nhé.', // [Suy ra]
            tooLarge: 'Ảnh quá lớn (tối đa 10 MB). Cô chọn ảnh nhỏ hơn nhé.', // [Suy ra]
            previewAlt: 'Ảnh cô vừa chọn', // [Suy ra]
            currentAlt: 'Hình hiện tại của từ', // [Suy ra]
        },

        voice: {
            title: 'Giọng đọc',
            machine: 'Giọng máy',
            preview: 'Bản thử: nghe bằng giọng có sẵn trên máy của cô. Bản chính thức dùng dịch vụ đọc chất lượng cao hơn.',
            scopeNote: 'Giọng này để nghe thử. Giọng đọc khi giao bài cô chọn ở bước soạn bài.', // [Suy ra] Phase 1 không lưu giọng theo từ
            record: 'Cô tự ghi âm',
            recordText: 'Hợp với tên riêng, từ khó, hoặc khi cô muốn bé nghe giọng cô.',
        },

        share: 'Gửi từ này lên kho chung để quản trị viên duyệt (không bắt buộc)',
        save: 'Lưu vào Từ của cô',
        saving: 'Đang lưu…', // [Suy ra]
        cancel: 'Hủy',
    },
} as const;
