<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Hạn mức theo cô và theo tháng (miễn phí có hạn mức).
        Schema::create('usage_counters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->char('period', 7); // "2026-12"
            $table->unsignedInteger('ai_runs')->default(0);
            $table->unsignedInteger('tts_chars')->default(0);
            $table->unsignedInteger('pdf_exports')->default(0);
            $table->unsignedInteger('open_links')->default(0);
            $table->unsignedInteger('upload_mb')->default(0);
            $table->json('limits')->nullable()->comment('Ghi đè hạn mức của cô này; null = hạn mức mặc định');
            $table->timestamps();

            $table->unique(['user_id', 'period']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('usage_counters');
    }
};
