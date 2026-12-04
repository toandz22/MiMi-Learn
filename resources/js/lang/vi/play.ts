/**
 * Chữ tiếng Việt của màn chơi (F3, F4, F8, khung chạy trò chơi; P1.07). Nguyên văn từ
 * docs/screens/f-be-va-phu-huynh-choi.md; chỗ ghi [Suy ra] là lời đề xuất, được đổi.
 */
export const play = {
    brand: 'Mimi Learn',
    studentLabel: 'Bé: {name}',
    soundOn: 'Âm thanh: đang bật',
    soundOff: 'Âm thanh: đang tắt',
    fxOn: 'Hiệu ứng: đang bật',
    fxOff: 'Hiệu ứng: đang tắt',
    stars: 'Sao: {count}',
    progressLabel: 'Tiến độ bài học',
    progressText: '{done}/{total}',
    exit: 'Thoát',
    mimiTapLabel: 'Chạm vào Mimi',
    previewBanner: 'Đang xem thử: kết quả không được lưu.', // [Suy ra] D7 "xem thử đúng như bé thấy"

    // F3. Sẵn sàng chơi
    ready: {
        title: 'Sẵn sàng chưa, {name}?',
        titleNoName: 'Sẵn sàng chưa?',
        summary: '{count} từ mới · khoảng {minutes} phút',
        soundReminder: 'Bố mẹ bật tiếng giúp con. Nếu điện thoại đang để chế độ im lặng, con sẽ không nghe được từ.',
        soundReminderWide: 'Bố mẹ bật tiếng giúp con. Nếu máy đang để chế độ im lặng, con sẽ không nghe được từ.',
        sleepy: 'Zzz… Mimi buồn ngủ. Chạm Mimi nhé!',
        start: 'Bắt đầu chơi',
        loading: 'Đang tải hình…', // [Suy ra]
        mimiGreeting: 'Chào {name}!',
        mimiGreetingNoName: 'Chào bé!', // [Suy ra]
        mimiTap: 'Hello! Mimi đây!',
        speakHello: 'Hello',
        speakMimi: 'Hello! I am Mimi',
        empty: 'Bài này chưa có trò nào chơi được. Bố mẹ nhắn cô giáo giúp con nhé.', // [Suy ra]
        changeStudent: 'Đổi tên bé',
    },

    // F3 (chip) và F3b. Bé chọn phong cách (P1.10). Chữ nguyên văn canvas F3, F3S, F3SL.
    style: {
        chip: 'Phong cách: {name}',
        change: 'Đổi',
        title: '{name} thích phong cách nào?',
        titleNoName: 'Con thích phong cách nào?', // [Suy ra] khi chưa chọn bé
        hint: 'Chạm vào một hình. Mimi nhớ cho lần sau.',
        hintWide: 'Chọn một hình. Mimi nhớ lựa chọn cho lần chơi sau.',
        previewTitle: 'Màn chơi của {name} sẽ như vầy',
        previewTitleNoName: 'Màn chơi sẽ như vầy', // [Suy ra]
        back: 'Quay lại',
        go: 'Chơi thôi, {name}',
        teacherPick: 'Cô chọn sẵn',
        listLabel: 'Các phong cách', // [Suy ra] tên nhóm cho trình đọc màn hình
        optionLabel: 'Phong cách {name}', // [Suy ra]
        // Tên ngắn ở F3b (canvas); khác tên đầy đủ ở D6 ("Mặc định Mimi (hồng và xanh ngọc)").
        names: {
            mimi: 'Mimi hồng và xanh',
            forest: 'Rừng xanh',
        } as Record<string, string>,
    },

    // F4. Nghe và chạm (N1)
    n1: {
        instruction: 'Nghe và chạm vào hình đúng',
        replay: 'Nghe lại',
        mimiStart: 'Mimi nghe cùng bé nhé!', // [Suy ra]
        correct: '{word} nghĩa là {meaning}! Giỏi quá!',
        wrong: 'Ồ, chưa đúng. Nghe lại rồi thử nữa nhé!',
        hint: 'Mimi gợi ý nè, hình đang nhấp nháy!',
        optionLabel: 'Hình {meaning}', // [Suy ra] tên truy cập của ô hình cho trình đọc màn hình
    },

    // F6. Thẻ học từ (N2)
    n2: {
        instruction: 'Chạm vào thẻ để lật',
        question: 'Đây là gì?', // canvas ghi "Đây là con gì?" (bộ từ con vật); bài có thể là đồ vật, trái cây nên bỏ chữ "con" [Suy ra]
        flipHint: 'Chạm để lật thẻ',
        replay: 'Nghe lại',
        nextCard: 'Thẻ tiếp',
        mimiStart: 'Chạm vào thẻ để xem từ mới nhé!', // [Suy ra]
        flipped: 'Nói theo Mimi nào: {word}!',
        flipFirst: 'Lật thẻ trước nhé!', // [Suy ra] nhắc khi bấm Thẻ tiếp lúc chưa lật
        cardFront: 'Thẻ chưa lật. Chạm để lật.', // [Suy ra] tên truy cập
        cardBack: 'Thẻ {word}, nghĩa là {meaning}. Chạm để lật lại.', // [Suy ra] tên truy cập
    },

    // F5. Ghép từ với hình (M1)
    m1: {
        instruction: 'Nối từ với hình đúng',
        instructionWide: 'Chạm một từ, rồi chạm hình của nó',
        mimiStart: 'Chọn một từ rồi chọn hình của nó nhé!', // [Suy ra]
        pickWordFirst: 'Chạm vào một từ trước nhé!',
        pairCorrect: '{word} nghĩa là {meaning}! Giỏi quá!', // [Suy ra] canvas chỉ nói Mimi vui
        wrong: 'Ồ, chưa đúng. Nghe lại rồi thử nữa nhé!',
        hint: 'Mimi gợi ý: hình đang nhấp nháy là của từ bé chọn đó!',
        allDone: 'Bé nối đúng hết rồi! Giỏi quá!', // [Suy ra]
        wordsGroup: 'Các từ', // [Suy ra] tên nhóm cho trình đọc màn hình
        imagesGroup: 'Các hình', // [Suy ra]
        wordLabel: 'Từ {word}', // [Suy ra]
        imageLabel: 'Hình {meaning}', // [Suy ra]
    },

    // F7. Đúng hay sai (M6)
    m6: {
        instruction: 'Hình và từ có khớp nhau không?',
        yes: 'Đúng',
        no: 'Sai',
        mimiStart: 'Nhìn hình, nghe từ rồi chọn nhé!', // [Suy ra]
        correctMatch: 'Đúng rồi! {word} nghĩa là {meaning}!', // [Suy ra] canvas: "Đúng rồi! …"
        correctMismatch: 'Đúng rồi! Đây là {meaning} ({word}), không phải {shown}!',
        retry: 'Chưa đúng. Bé thử lại một lần nữa nhé!',
        revealMatch: 'Đáp án là Đúng: {word} nghĩa là {meaning}.', // [Suy ra]
        revealMismatch: 'Đáp án là Sai. Đây là {meaning} ({word}), không phải {shown}!', // [Suy ra]
        cardLabel: 'Hình {meaning}, từ {shown}', // [Suy ra] tên truy cập
        replay: 'Nghe lại',
    },

    // L1. Trắc nghiệm chữ [Suy ra]: canvas chưa có màn riêng; dựng theo khung F4 nhưng đáp án là chữ (nghĩa tiếng Việt)
    l1: {
        instruction: 'Nghe từ và chọn nghĩa đúng',
        replay: 'Nghe lại',
        mimiStart: 'Mimi nghe cùng bé nhé!',
        correct: '{word} nghĩa là {meaning}! Giỏi quá!',
        wrong: 'Ồ, chưa đúng. Nghe lại rồi thử nữa nhé!',
        hint: 'Mimi gợi ý nè, đáp án đang nhấp nháy!',
        optionLabel: 'Nghĩa {meaning}',
    },

    sleepy: 'Zzz… Mimi buồn ngủ. Bé chạm hình đi!',
    next: 'Tiếp',
    exitConfirm: {
        title: 'Thoát bài chơi?',
        body: 'Con sẽ phải chơi lại từ đầu.',
        stay: 'Chơi tiếp',
        leave: 'Thoát',
    },
    done: 'Xong',

    // F8. Hoàn thành
    finish: {
        title: 'Hoàn thành!',
        learned: 'Con đã học {count} từ mới',
        stars: 'Tổng số sao',
        replay: 'Chơi lại',
        speakWellDone: 'Well done',
        speakHooray: 'Hooray',
        mimiTap: 'Hooray!',
        saving: 'Đang lưu kết quả…', // [Suy ra]
        saved: 'Đã lưu kết quả.', // [Suy ra]
        // Sticker (canvas F8): mỗi bài một sticker; Phase 1 chỉ có một sticker cố định, chưa có bộ sưu tập (F10, P2.08) [Suy ra]
        stickerNew: 'STICKER MỚI',
        stickerName: 'Chú mèo vàng',
        parentTitle: 'Dành cho bố mẹ',
        parentOpen: 'Xem kết quả của con',
    },

    // F1. Phụ huynh mở link từ Zalo (canvas Parent, F1L). Chữ nguyên văn canvas; [Suy ra] ghi riêng.
    pick: {
        label: 'Bài tập từ cô giáo · {classroom}', // {classroom} = "Lớp <tên lớp>" (không lặp chữ Lớp nếu tên đã có)
        labelNoClassroom: 'Bài tập từ cô giáo', // [Suy ra] khi chưa tải được tên lớp
        words: '{count} từ mới',
        minutes: 'Khoảng {minutes} phút',
        due: 'Hạn: {date}',
        titleWide: 'Con tên gì ạ? Chạm vào tên của con',
        bubbleAsk: 'Con tên gì ạ? Chạm vào tên của con nhé!',
        bubbleSleepy: 'Zzz… Chạm tên con để Mimi dậy nhé!',
        bubbleChosen: 'Chào {name}! Mimi sẵn sàng rồi!',
        speakHello: 'Hello {name}',
        listLabel: 'Tên các bé trong lớp', // [Suy ra] nhóm cho trình đọc màn hình
        selected: 'đã chọn', // [Suy ra] đọc cho trình đọc màn hình
        next: 'Đưa cho con',
        nextDisabled: 'Chọn tên con trước',
        hint: 'Bấm nút rồi đưa điện thoại cho con. Nhớ bật tiếng nhé.',
        hintWide: 'Bấm nút rồi đưa máy cho con. Nhớ bật tiếng nhé.',
        notFound: 'Không tìm thấy tên con? Nhờ cô thêm vào lớp.',
        loading: 'Đang tải tên các bé…', // [Suy ra]
        loadFailed: 'Chưa tải được tên các bé. Bố mẹ kiểm tra mạng rồi thử lại nhé.', // [Suy ra]
        retry: 'Thử lại', // [Suy ra]
        emptyClass: 'Lớp này chưa có bé nào. Bố mẹ nhắn cô giáo thêm tên con vào lớp nhé.', // [Suy ra]
        parentChip: 'Dành cho bố mẹ',
    },

    // Thông báo quyền riêng tư ngắn lần đầu, có đồng ý (PRD mục 8). Chưa có trên canvas; lời do mình đề xuất, chờ rà soát pháp lý (P0.05) [Suy ra]
    privacy: {
        title: 'Trước khi bắt đầu',
        text: 'Mimi Learn chỉ lưu tên gọi của con và kết quả bài này để cô giáo xem. Không lưu họ tên, ngày sinh, ảnh hay vị trí, và không có quảng cáo.',
        agree: 'Đồng ý và tiếp tục',
    },

    // F9. Cổng phụ huynh và kết quả của con (canvas F9, F9L). Phép tính ngẫu nhiên mỗi lần [Suy ra]
    gate: {
        badge: 'Dành cho bố mẹ',
        title: 'Bố mẹ trả lời giúp con nhé',
        hint: 'Chọn đáp án đúng để xem kết quả.',
        question: '{a} + {b} = ?',
        wrong: 'Chưa đúng, bố mẹ thử lại nhé.',
        optionsLabel: 'Các đáp án', // [Suy ra]
    },
    results: {
        who: '{name} · {title}',
        score: '{score}/{total}',
        scoreLabel: 'từ đúng · {time}',
        review: 'Từ con nên ôn thêm',
        reviewNone: 'Con làm đúng ngay lần đầu cả bài, giỏi quá!', // [Suy ra]
        ungraded: 'Bài này con học bằng thẻ từ nên chưa có điểm.', // [Suy ra]
        note: 'Cô giáo cũng xem được kết quả này. Hệ thống chỉ lưu tên gọi của con.',
        otherKid: 'Chọn bé khác',
        replay: 'Chơi lại',
        loading: 'Đang lấy kết quả của con…', // [Suy ra]
        failed: 'Chưa lấy được kết quả. Bố mẹ kiểm tra mạng rồi thử lại nhé.', // [Suy ra]
        retry: 'Thử lại', // [Suy ra]
        pending: 'Kết quả của con đang được lưu. Bố mẹ đợi một chút nhé.', // [Suy ra]
    },

    // Mất mạng: nhẹ nhàng, không chặn bé chơi tiếp [Suy ra]
    network: {
        waiting: 'Mạng đang chập chờn. Bé cứ chơi tiếp, Mimi sẽ lưu khi có mạng lại.',
        rejected: 'Không lưu được kết quả lần này. Bố mẹ nhắn cô giáo giúp con nhé.',
    },

    imageFailed: 'Hình chưa tải được', // [Suy ra] chữ thay cho hình hỏng
} as const;
