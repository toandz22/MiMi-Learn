<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * Loại giấy phép được phép dùng (select ở màn I3).
 * Cố ý KHÔNG có NC (phi thương mại) và ND (cấm chỉnh sửa): sản phẩm cần cắt, nén, đổi cỡ ảnh.
 */
enum LicenseType: string
{
    case Cc0 = 'cc0';
    case CcBy = 'cc_by';
    case CcBySa = 'cc_by_sa';
    case PexelsLicense = 'pexels_license';
    case PixabayLicense = 'pixabay_license';
    /** "Tự tạo trong hệ thống": ảnh/âm thanh do chính Mimi Learn hoặc cô tạo. */
    case SelfMade = 'self_made';
}
