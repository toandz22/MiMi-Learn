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
    },

    // Mất mạng: nhẹ nhàng, không chặn bé chơi tiếp [Suy ra]
    network: {
        waiting: 'Mạng đang chập chờn. Bé cứ chơi tiếp, Mimi sẽ lưu khi có mạng lại.',
        rejected: 'Không lưu được kết quả lần này. Bố mẹ nhắn cô giáo giúp con nhé.',
    },

    imageFailed: 'Hình chưa tải được', // [Suy ra] chữ thay cho hình hỏng
} as const;
