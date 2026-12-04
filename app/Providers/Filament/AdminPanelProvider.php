<?php

declare(strict_types=1);

namespace App\Providers\Filament;

use App\Filament\Pages\Dashboard;
use App\Filament\Pages\Measurement;
use Filament\FontProviders\LocalFontProvider;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\Support\Enums\MaxWidth;
use Filament\View\PanelsRenderHook;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\HtmlString;
use Illuminate\View\Middleware\ShareErrorsFromSession;

/**
 * Trang Admin (quản trị hệ thống) ở /admin: tách hẳn khỏi trang cô giáo (Inertia + React).
 * Chỉ tài khoản role=admin chưa bị khóa vào được (User::canAccessPanel); cô giáo nhận 403.
 */
class AdminPanelProvider extends PanelProvider
{
    /** Màu thương hiệu, khai báo một chỗ (khớp token mimi-pink của design system). */
    private const BRAND_PINK = '#dc71a5';

    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->login()
            ->brandName(__('admin.brand'))
            ->colors(['primary' => Color::hex(self::BRAND_PINK)])
            // Giao diện theo thiết kế I1–I3: thanh trên ngang màu navy, một cột nội dung rộng, chỉ có chế độ sáng.
            // Phông Nunito tự host (resources/css/fonts.css), không gọi CDN phông bên thứ ba.
            ->font('Mimi Sans', provider: LocalFontProvider::class)
            ->topNavigation()
            ->maxContentWidth(MaxWidth::Full)
            ->darkMode(false)
            ->brandLogo(fn () => view('filament.admin.brand'))
            ->renderHook(PanelsRenderHook::HEAD_END, fn () => Vite::withEntryPoints(['resources/css/admin.css'])->toHtml())
            ->renderHook(PanelsRenderHook::TOPBAR_END, fn () => view('filament.admin.logout'))
            // Với thanh trên ngang, Filament lưu trạng thái ngăn kéo menu là "mở" nên trên điện thoại nó bung sẵn: đóng khi màn hẹp.
            ->renderHook(PanelsRenderHook::SCRIPTS_AFTER, fn () => new HtmlString(
                "<script>document.addEventListener('alpine:initialized',()=>{if(window.matchMedia('(max-width: 1023px)').matches){window.Alpine.store('sidebar').close()}})</script>",
            ))
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\\Filament\\Resources')
            ->pages([Dashboard::class, Measurement::class])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\\Filament\\Widgets')
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}
