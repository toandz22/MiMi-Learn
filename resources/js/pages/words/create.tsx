import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { PageContainer, PageHeader } from '@/components/teacher/page';
import { type WordFormOptions, type WordFormVoice } from '@/components/words/types';
import { WordForm } from '@/components/words/word-form';
import { lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { recallWordListUrl } from '@/lib/word-list-url';

const t = lang.words.form;

/** C6. Cô thêm từ mới vào "Từ của cô": từ, hình, giọng đọc. */
export default function WordCreate({ options, voice }: { options: WordFormOptions; voice: WordFormVoice }) {
    const [listUrl, setListUrl] = useState<string>(route('words.index'));
    useEffect(() => setListUrl(recallWordListUrl(route('words.index'))), []);

    return (
        <AppLayout
            breadcrumbs={[
                { title: lang.words.title, href: route('words.index') },
                { title: t.createTitle, href: route('words.create') },
            ]}
        >
            <Head title={t.createTitle} />
            <PageContainer className="max-w-4xl">
                <div>
                    <Link href={listUrl} className="text-mimi-link hover:text-mimi-link-hover mimi-focus rounded-md text-base font-extrabold">
                        {t.back}
                    </Link>
                </div>
                <PageHeader title={t.createTitle} />
                <WordForm options={options} voice={voice} cancelHref={listUrl} />
            </PageContainer>
        </AppLayout>
    );
}
