import { Head, Link } from '@inertiajs/react';

import { PageContainer, PageHeader } from '@/components/teacher/page';
import { type WordFormData, type WordFormOptions, type WordFormVoice } from '@/components/words/types';
import { WordForm } from '@/components/words/word-form';
import { useImageProcessingPoll } from '@/hooks/use-image-processing-poll';
import { lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';

const t = lang.words.form;

type Props = { word: WordFormData; options: WordFormOptions; voice: WordFormVoice };

/** C6 ở chế độ sửa: cùng form với thêm từ, điền sẵn dữ liệu của từ (chỉ từ của chính cô). */
export default function WordEdit({ word, options, voice }: Props) {
    // Ảnh đang xử lý thì hỏi lại để khung hình tự cập nhật.
    useImageProcessingPoll(word.image_state === 'processing', ['word']);

    return (
        <AppLayout
            breadcrumbs={[
                { title: lang.words.title, href: route('words.index') },
                { title: word.headword, href: route('words.show', word.id) },
                { title: t.editTitle, href: route('words.edit', word.id) },
            ]}
        >
            <Head title={`${t.editTitle} ${word.headword}`} />
            <PageContainer className="max-w-4xl">
                <div>
                    <Link
                        href={route('words.show', word.id)}
                        className="text-mimi-link hover:text-mimi-link-hover mimi-focus rounded-md text-base font-extrabold"
                    >
                        ← {word.headword}
                    </Link>
                </div>
                <PageHeader title={`${t.editTitle}: ${word.headword}`} />
                <WordForm key={word.id} word={word} options={options} voice={voice} cancelHref={route('words.show', word.id)} />
            </PageContainer>
        </AppLayout>
    );
}
