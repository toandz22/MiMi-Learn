<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * P1.07: mỗi câu (trò + từ) của một lượt chơi chỉ có MỘT dòng kết quả. Khi máy bé gửi lại
     * lúc mất mạng, máy chủ ghi đè dòng cũ chứ không tạo dòng trùng; DB là chốt chặn cuối.
     */
    public function up(): void
    {
        Schema::table('attempt_answers', function (Blueprint $table) {
            $table->unique(['attempt_id', 'game_code', 'word_id'], 'attempt_answers_attempt_game_word_unique');
        });
    }

    public function down(): void
    {
        Schema::table('attempt_answers', function (Blueprint $table) {
            $table->dropUnique('attempt_answers_attempt_game_word_unique');
        });
    }
};
