<!DOCTYPE html>
<html lang="vi">
    <head>
        <meta charset="utf-8">
        {{-- viewport-fit=cover: dùng hết màn hình điện thoại có tai thỏ. Không cho phóng to nhầm khi bé chạm đúp. --}}
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="robots" content="noindex, nofollow">
        <meta name="referrer" content="no-referrer">
        <meta name="theme-color" content="#dc71a5">
        <title>{{ $og['title'] ?? config('app.name', 'Mimi Learn') }}</title>
        @isset($og)
            {{-- Thẻ xem trước link trong Zalo/Messenger (Open Graph). Chỉ chữ chung: tên bài, không tên bé/lớp/cô. --}}
            <meta property="og:type" content="website">
            <meta property="og:site_name" content="{{ config('app.name', 'Mimi Learn') }}">
            <meta property="og:title" content="{{ $og['title'] }}">
            <meta property="og:description" content="{{ $og['description'] }}">
            <meta property="og:image" content="{{ $og['image'] }}">
            <meta property="og:image:width" content="1200">
            <meta property="og:image:height" content="630">
            <meta property="og:locale" content="vi_VN">
            <meta name="description" content="{{ $og['description'] }}">
        @endisset

        {{-- Bundle riêng của màn chơi: không Inertia, không script bên thứ ba. --}}
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/play/main.tsx'])
    </head>
    <body class="bg-mimi-pink-50 font-sans antialiased">
        <div id="play-root"></div>
        <script id="play-data" type="application/json">{!! json_encode($props, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR) !!}</script>
    </body>
</html>
