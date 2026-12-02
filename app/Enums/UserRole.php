<?php

declare(strict_types=1);

namespace App\Enums;

/** Vai trò tài khoản. Bé không có tài khoản nên không có vai trò "student". */
enum UserRole: string
{
    case Teacher = 'teacher';
    case Admin = 'admin';
}
