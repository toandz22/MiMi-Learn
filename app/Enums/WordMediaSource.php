<?php

declare(strict_types=1);

namespace App\Enums;

enum WordMediaSource: string
{
    /** Âm thanh sinh bằng giọng máy. */
    case Tts = 'tts';
    /** Cô tự ghi âm. */
    case Recorded = 'recorded';
    /** Cô hoặc admin tải lên. */
    case Uploaded = 'uploaded';
    /** Lấy từ thư viện ảnh bên thứ ba (Phase 2). */
    case Stock = 'stock';
}
