<!DOCTYPE html>
<html lang="vi">
    <head>
        <meta charset="utf-8">
        {{-- viewport-fit=cover: dùng hết màn hình điện thoại có tai thỏ. Không cho phóng to nhầm khi bé chạm đúp. --}}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="robots" content="noindex, nofollow">
        <meta name="referrer" content="no-referrer">
        <meta name="theme-color" content="#dc71a5">
        <title>{{ config('app.name', 'Mimi Learn') }}</title>

        {{-- Bundle riêng của màn chơi: không Inertia, không script bên thứ ba. --}}
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/play/main.tsx'])
    </head>
    <body class="bg-mimi-pink-50 font-sans antialiased">
        <div id="play-root"></div>
        <script id="play-data" type="application/json">{!! json_encode($props, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR) !!}</script>
    </body>
</html>
