/** Hình mèo trên thẻ "Bài sẽ giao" (vẽ lại từ canvas E1). Trang trí, không mang nghĩa. */
export function ActivityThumb({ size = 72 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true" className="flex-none">
            <polygon points="14,30 20,8 34,22" fill="#F2A65A" />
            <polygon points="66,30 60,8 46,22" fill="#F2A65A" />
            <circle cx="40" cy="44" r="26" fill="#F2A65A" />
            <circle cx="31" cy="42" r="3.5" fill="#1B2430" />
            <circle cx="49" cy="42" r="3.5" fill="#1B2430" />
            <polygon points="36,52 44,52 40,57" fill="#E8574A" />
            <path d="M40 57V61M40 61Q35 65 31 62M40 61Q45 65 49 62" stroke="#1B2430" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
    );
}
