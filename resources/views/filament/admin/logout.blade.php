{{-- Nút "Đăng xuất" ở cuối thanh trên (thiết kế I1). POST tới đường dẫn đăng xuất của panel. --}}
<form method="POST" action="{{ filament()->getLogoutUrl() }}" class="mimi-admin-logout">
    @csrf
    <button type="submit">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5v16h5"/><path d="M15 8l4 4-4 4M19 12H9"/></svg>
        {{ __('admin.logout') }}
    </button>
</form>
