<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Bài giao cho một lớp. Phụ huynh mở link /play/{token}; token là thứ duy nhất bảo vệ link.
        Schema::create('assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('activity_snapshot_id')->constrained('activity_snapshots')->cascadeOnDelete();
            $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
            // Token ngẫu nhiên, không đoán được (model sinh 48 ký tự). Unique = có index.
            $table->string('token', 64)->unique();
            $table->timestamp('due_at')->nullable()->comment('Hạn làm bài');
            $table->timestamp('expires_at')->nullable()->comment('Link hết hiệu lực; null = không hết hạn');
            $table->timestamp('revoked_at')->nullable()->comment('Cô thu hồi link');
            $table->string('accent', 10)->default('en-GB');
            $table->string('voice_gender', 10)->default('female');
            $table->string('speech_rate', 10)->default('slow');
            $table->boolean('allow_replay')->default(true);
            $table->boolean('show_results_to_parent')->default(true);
            $table->text('zalo_message')->nullable();
            $table->timestamps();

            // Để attempts có khóa ngoại kép (assignment_id, activity_snapshot_id): DB tự bảo đảm
            // lượt chơi trỏ đúng bản chụp của bài được giao.
            $table->unique(['id', 'activity_snapshot_id']);
            $table->index(['classroom_id', 'revoked_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assignments');
    }
};
