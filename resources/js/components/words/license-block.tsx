import { Card } from '@/components/mimi';
import { fmt, lang } from '@/lang';

import { type WordLicenseData } from './types';

const t = lang.words.license;

/**
 * Khối "Nguồn hình" ở C2 (nguyên tắc 3): loại giấy phép, tác giả, nguồn và đoạn ghi nguồn khi giấy phép bắt buộc (CC BY…).
 * Liên kết nguồn đã được máy chủ lọc chỉ còn http(s); mở ở tab mới, không gửi referrer.
 */
export function LicenseBlock({ license }: { license: WordLicenseData | null }) {
    if (license === null) {
        return (
            <Card tone="pink" className="p-4 sm:p-4">
                <h2 className="text-mimi-text text-base font-extrabold">{t.title}</h2>
                <p className="text-mimi-text-muted mt-1 text-base">{lang.words.detail.noImage}</p>
            </Card>
        );
    }

    return (
        <Card tone="pink" className="p-4 sm:p-4">
            <h2 className="text-mimi-text text-base font-extrabold">{t.title}</h2>
            <p className="text-mimi-text mt-1 text-base font-semibold">{t[license.type]}</p>
            <div className="text-mimi-text-muted mt-2 flex flex-col gap-1 text-sm">
                {license.author && <p>{fmt(t.author, { author: license.author })}</p>}
                {(license.source || license.source_url) && (
                    <p>
                        {license.source && <span>{fmt(t.source, { source: license.source })}</span>}
                        {license.source_url && (
                            <>
                                {license.source && ' · '}
                                <a
                                    href={license.source_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-mimi-link mimi-focus rounded-sm font-bold underline"
                                >
                                    {t.viewSource}
                                </a>
                            </>
                        )}
                    </p>
                )}
                {license.attribution_required && (
                    <>
                        {license.attribution_text && (
                            <p className="text-mimi-text font-semibold">{fmt(t.attribution, { text: license.attribution_text })}</p>
                        )}
                        <p>{t.attributionNote}</p>
                    </>
                )}
            </div>
        </Card>
    );
}
