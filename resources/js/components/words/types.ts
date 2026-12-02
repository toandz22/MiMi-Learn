import { type Accent } from '@/lib/speech';

/** Thẻ từ ở lưới C1 (khớp App\Support\Words\WordPresenter::card). */
export type WordCardData = {
    id: number;
    headword: string;
    /** Chính tả Mỹ, chỉ có khi khác chính tả Anh (color/colour). */
    spelling_us: string | null;
    ipa_gb: string | null;
    ipa_us: string | null;
    meaning_vi: string;
    topic: string | null;
    age_bands: string[];
    image_url: string | null;
    image_width: number | null;
    image_height: number | null;
    missing_image: boolean;
    is_own: boolean;
};

export type WordLicenseData = {
    type: 'cc0' | 'cc_by' | 'cc_by_sa' | 'pexels_license' | 'pixabay_license' | 'self_made';
    author: string | null;
    source: string | null;
    source_url: string | null;
    attribution_required: boolean;
    attribution_text: string | null;
};

/** Chi tiết từ ở C2 (khớp WordPresenter::detail). */
export type WordDetailData = WordCardData & {
    example_sentence: string | null;
    example_vi: string | null;
    unit: string | null;
    status: string;
    license: WordLicenseData | null;
};

export type WordFilterValues = {
    q: string;
    topic: string;
    age: string;
    unit: string;
    source: string;
};

export type FilterOption = { value: string; label: string };

export type WordListMeta = { current_page: number; last_page: number; per_page: number; total: number };

/** Từ nghe theo giọng: Anh–Mỹ đọc chính tả Mỹ nếu có. */
export function spokenText(word: Pick<WordCardData, 'headword' | 'spelling_us'>, accent: Accent): string {
    return accent === 'en-US' ? (word.spelling_us ?? word.headword) : word.headword;
}

/** IPA theo giọng đang nghe; thiếu IPA Mỹ thì dùng IPA Anh. */
export function ipaFor(word: Pick<WordCardData, 'ipa_gb' | 'ipa_us'>, accent: Accent): string | null {
    return accent === 'en-US' ? (word.ipa_us ?? word.ipa_gb) : word.ipa_gb;
}
