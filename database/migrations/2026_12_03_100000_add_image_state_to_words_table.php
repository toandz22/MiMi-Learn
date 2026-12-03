<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('words', function (Blueprint $table) {
            // P1.05: ảnh cô tải lên được xử lý trong queue. null = không có việc đang chờ;
            // processing = đang cắt/nén/tạo WebP; failed = xử lý lỗi (cô tải lại ảnh khác).
            $table->string('image_state', 12)->nullable()->after('image_rejection_reason');
        });
    }

    public function down(): void
    {
        Schema::table('words', function (Blueprint $table) {
            $table->dropColumn('image_state');
        });
    }
};
