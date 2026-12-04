<!DOCTYPE html>
<html lang="vi">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="robots" content="noindex, nofollow">
        <meta name="referrer" content="no-referrer">
        <meta name="theme-color" content="#dc71a5">
        <title>{{ __('assignments.unavailable.title') }}</title>
        {{-- Trang F2 tối thiểu (P1.11): không script, không tài nguyên ngoài, không token. Bản đầy đủ có Mimi ngủ ở P1.12. --}}
        <style>
            body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 24px; box-sizing: border-box; background: #FFF6FA; color: #1B2430; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
            main { width: 100%; max-width: 440px; text-align: center; background: #fff; border: 2px solid #F0D5E3; border-radius: 28px; padding: 32px 24px; box-sizing: border-box; box-shadow: 0 4px 0 #DCC3D0; }
            h1 { margin: 0 0 12px; font-size: 28px; font-weight: 800; }
            p { margin: 0 0 20px; font-size: 18px; line-height: 1.5; }
            .note { font-size: 14px; color: #4A5565; margin: 20px 0 0; }
            a.button { display: inline-flex; align-items: center; justify-content: center; min-height: 54px; padding: 0 32px; border-radius: 999px; background: #DC71A5; color: #3D0F26; font-size: 18px; font-weight: 800; text-decoration: none; box-shadow: 0 4px 0 #A2537A; }
        </style>
    </head>
    <body>
        <main>
            <h1>{{ __('assignments.unavailable.title') }}</h1>
            <p>{{ __('assignments.unavailable.text') }}</p>
            {{-- "Thử mở lại" tải lại đúng địa chỉ hiện tại (không ghi token vào trang). --}}
            <a class="button" href="" rel="nofollow">{{ __('assignments.unavailable.retry') }}</a>
            <p class="note">{{ __('assignments.unavailable.note') }}</p>
        </main>
    </body>
</html>
