<!DOCTYPE html>
<html lang="vi">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="robots" content="noindex, nofollow">
        <meta name="referrer" content="no-referrer">
        <meta name="theme-color" content="#dc71a5">
        <title>{{ __('assignments.unavailable.title') }}</title>
        {{-- F2 (P1.12): không script, không tài nguyên ngoài, không token. Một bản responsive: điện thoại một cột, từ 1024px Mimi nằm trái và chữ nằm phải (F2L). --}}
        <style>
            *, *::before, *::after { box-sizing: border-box; }
            body { margin: 0; min-height: 100dvh; background: #FFF6FA; color: #1B2430; font-family: 'Nunito', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
            .page { min-height: 100dvh; max-width: 1440px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; padding: 24px 20px 28px; }
            .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 18px; }
            .logo { width: 32px; height: 32px; border-radius: 14px; background: #64BBB8; color: #1B2430; display: grid; place-items: center; font-size: 18px; box-shadow: 0 3px 0 #4A8A88, 0 9px 15px -4px rgba(143, 45, 95, .18); }
            .body { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; text-align: center; }
            .mimi { width: 150px; height: 150px; flex: none; transform-origin: 50% 100%; animation: sleep 3.2s ease-in-out infinite; }
            .text { display: flex; flex-direction: column; align-items: center; gap: 18px; }
            h1 { margin: 0; font-size: 28px; line-height: 1.2; font-weight: 800; }
            .hint { margin: 0; max-width: 300px; font-size: 17px; line-height: 1.55; color: #4A5565; }
            .button { display: inline-flex; align-items: center; justify-content: center; min-height: 58px; padding: 0 32px; border-radius: 999px; background: #fff; color: #1B2430; border: 2px solid #1B2430; font-size: 19px; font-weight: 800; text-decoration: none; white-space: nowrap; box-shadow: 0 4px 0 #18212C, 0 10px 16px -4px rgba(143, 45, 95, .18); }
            .note { margin: 0; font-size: 13px; line-height: 1.5; color: #4A5565; text-align: center; }
            .note-wide { display: none; }
            .button:focus-visible { outline: 4px solid #3D0F26; outline-offset: 3px; }
            .m-tail { transform-origin: 88px 100px; animation: tail 1.3s ease-in-out infinite; }
            .m-z { animation: zzz 2.4s ease-in-out infinite; }
            @keyframes sleep { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(1.03, .96); } }
            @keyframes tail { 0%, 100% { transform: rotate(-8deg); } 50% { transform: rotate(14deg); } }
            @keyframes zzz { 0% { transform: translate(0, 0) scale(.6); opacity: 0; } 30% { opacity: 1; } 100% { transform: translate(8px, -20px) scale(1.15); opacity: 0; } }
            @media (prefers-reduced-motion: reduce) { .mimi, .m-tail, .m-z { animation: none; } }
            @media (min-width: 1024px) {
                .page { padding: 24px 64px 36px; gap: 20px; }
                .brand { height: 56px; font-size: 20px; }
                .logo { width: 38px; height: 38px; border-radius: 16px; font-size: 20px; }
                .body { flex-direction: row; gap: 72px; text-align: left; }
                .mimi { width: 300px; height: 300px; }
                .text { align-items: flex-start; gap: 20px; max-width: 560px; }
                h1 { font-size: 48px; line-height: 1.15; }
                .hint { max-width: none; font-size: 22px; }
                .button { min-height: 64px; padding: 0 40px; font-size: 22px; }
                .note { font-size: 16px; text-align: left; }
                .note-wide { display: block; }
                .note-narrow { display: none; }
            }
        </style>
    </head>
    <body>
        <div class="page">
            <div class="brand"><span class="logo" aria-hidden="true">M</span><span>{{ config('app.name', 'Mimi Learn') }}</span></div>
            <main class="body">
                <div class="mimi">@include('partials.mimi-sleeping')</div>
                <div class="text">
                    <h1>{{ __('assignments.unavailable.title') }}</h1>
                    <p class="hint">{{ __('assignments.unavailable.text') }}</p>
                    {{-- "Thử mở lại" tải lại đúng địa chỉ hiện tại (không ghi token vào trang). --}}
                    <a class="button" href="" rel="nofollow">{{ __('assignments.unavailable.retry') }}</a>
                    {{-- Chú thích nằm cuối trang ở điện thoại, trong cột chữ ở laptop (canvas F2, F2L): hai bản, mỗi khung ẩn một. --}}
                    <p class="note note-wide">{{ __('assignments.unavailable.note') }}</p>
                </div>
            </main>
            <p class="note note-narrow">{{ __('assignments.unavailable.note') }}</p>
        </div>
    </body>
</html>
