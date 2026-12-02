<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('words', function (Blueprint $table) {
            $table->id();
            $table->string('headword', 100)->index();
            $table->string('pos', 20); // loại từ: noun, verb, adjective...
            $table->string('spelling_us', 100)->nullable()->comment('Chính tả Mỹ nếu khác headword (Anh)');
            $table->string('ipa_gb', 150)->nullable();
            $table->string('ipa_us', 150)->nullable();
            $table->string('meaning_vi', 255);
            $table->string('example_sentence', 255)->nullable();
            $table->string('example_vi', 255)->nullable();
            $table->foreignId('topic_id')->nullable()->constrained('topics')->nullOnDelete();
            $table->foreignId('unit_id')->nullable()->constrained('units')->nullOnDelete();
            $table->json('age_bands'); // ["2_4","5_7"]: một từ có thể hợp nhiều nhóm tuổi
            // pending_review | approved | needs_fix | hidden. Ẩn từ bằng status, không xóa.
            $table->string('status', 20)->default('pending_review');
            // null = từ chung do hệ thống/admin nhập; có giá trị = cô tạo.
            $table->foreignId('owner_id')->nullable()->constrained('users')->cascadeOnDelete();
            // private | shared. Từ cô thêm là private cho đến khi được duyệt.
            $table->string('visibility', 10)->default('private');
            $table->timestamps();

            $table->index(['status', 'visibility']);
            $table->index(['topic_id', 'status']);
            $table->index('owner_id');
        });

        // Ảnh/âm thanh của từ. Loại (image/audio) lấy từ media_assets.type để khỏi lưu hai chỗ.
        Schema::create('word_media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('word_id')->constrained('words')->cascadeOnDelete();
            $table->foreignId('media_asset_id')->constrained('media_assets')->cascadeOnDelete();
            $table->boolean('is_primary')->default(false);
            // Chỉ dùng cho audio:
            $table->string('locale', 10)->nullable(); // en-GB | en-US
            $table->string('voice', 10)->nullable();  // female | male
            $table->string('speed', 10)->nullable();  // slow | normal
            $table->string('source', 10)->default('uploaded'); // tts | recorded | uploaded | stock
            $table->timestamps();

            $table->unique(['word_id', 'media_asset_id']);
            $table->index(['word_id', 'is_primary']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('word_media');
        Schema::dropIfExists('words');
    }
};
