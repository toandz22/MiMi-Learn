<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_id')->constrained('users')->cascadeOnDelete();
            $table->string('title', 200);
            $table->string('age_band', 10)->nullable(); // 2_4 | 5_7 | 8_10
            $table->string('status', 20)->default('draft'); // draft | published | archived
            $table->string('origin', 20)->default('manual'); // manual | library | ai
            // Chuỗi trò chơi theo thứ tự, mã theo docs/games.md: ["N1","M1","M6"]
            $table->json('games');
            // Giọng đọc mặc định của bài (giao bài có thể ghi đè ở assignments).
            $table->string('default_accent', 10)->default('en-GB');
            $table->string('voice_gender', 10)->default('female');
            $table->string('speech_rate', 10)->default('slow');
            // Trộn thứ tự, giới hạn thời gian, bật âm thanh, hiện lời giải...
            $table->json('game_settings')->nullable();
            // Style: mã như "mimi", "forest"; bé chỉ chọn trong allowed_styles.
            $table->string('visual_style', 30)->default('mimi');
            $table->json('allowed_styles')->nullable();
            $table->boolean('kid_can_pick_style')->default(false);
            $table->foreignId('source_activity_id')->nullable()->constrained('activities')->nullOnDelete();
            $table->boolean('is_public')->default(false);
            $table->timestamps();

            $table->index(['owner_id', 'status']);
        });

        Schema::create('activity_words', function (Blueprint $table) {
            $table->id();
            $table->foreignId('activity_id')->constrained('activities')->cascadeOnDelete();
            $table->foreignId('word_id')->constrained('words')->cascadeOnDelete();
            $table->unsignedSmallInteger('position');

            $table->unique(['activity_id', 'word_id']);
            $table->index(['activity_id', 'position']);
        });

        // NGUYÊN TẮC 2: bản chụp cố định lúc publish. Assignment và attempt trỏ vào đây,
        // không trỏ vào activity đang sửa. Model ActivitySnapshot cấm sửa/xóa lẻ từng bản chụp.
        // Xóa activity thì xóa luôn bản chụp, bài đã giao và kết quả (lưu trữ bằng status=archived).
        Schema::create('activity_snapshots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('activity_id')->constrained('activities')->cascadeOnDelete();
            $table->unsignedInteger('version');
            $table->json('payload'); // toàn bộ nội dung bài: từ, ảnh, âm thanh, trò, cài đặt
            $table->timestamp('published_at');
            $table->timestamps();

            $table->unique(['activity_id', 'version']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_snapshots');
        Schema::dropIfExists('activity_words');
        Schema::dropIfExists('activities');
    }
};
