<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // NGUYÊN TẮC 3: mọi ảnh và âm thanh gắn giấy phép ngay khi vào kho.
        // Giấy phép được tạo TRƯỚC, media trỏ vào nó bằng cột NOT NULL (xem media_assets),
        // nên DB không cho tồn tại media thiếu license.
        Schema::create('asset_licenses', function (Blueprint $table) {
            $table->id();
            // cc0 | cc_by | cc_by_sa | pexels_license | pixabay_license | self_made (không có NC/ND)
            $table->string('license', 30);
            $table->string('author', 200)->nullable();
            $table->string('source', 100)->nullable()->comment('Tên nguồn, ví dụ Pexels');
            $table->string('source_url', 2048)->nullable();
            $table->boolean('attribution_required')->default(false);
            $table->text('attribution_text')->nullable();
            $table->timestamp('checked_at')->nullable()->comment('Lúc người duyệt kiểm tra giấy phép');
            $table->timestamps();

            $table->index('license');
        });

        Schema::create('media_assets', function (Blueprint $table) {
            $table->id();
            $table->string('type', 10)->index(); // image | audio
            $table->string('disk', 30)->default('public');
            $table->string('path', 500);
            $table->string('mime', 100);
            $table->unsignedInteger('size_bytes');
            $table->unsignedSmallInteger('width')->nullable();
            $table->unsignedSmallInteger('height')->nullable();
            $table->unsignedInteger('duration_ms')->nullable();
            $table->foreignId('owner_id')->nullable()->constrained('users')->nullOnDelete();
            // NOT NULL + RESTRICT: không có media thiếu license, và không xóa license đang được dùng.
            $table->foreignId('asset_license_id')->constrained('asset_licenses')->restrictOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media_assets');
        Schema::dropIfExists('asset_licenses');
    }
};
