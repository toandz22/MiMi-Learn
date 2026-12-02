import { Head, Link } from '@inertiajs/react';

import { Button, Card, MimiMascot } from '@/components/mimi';
import { PageContainer } from '@/components/teacher/page';
import { lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';

type Section = keyof typeof lang.teacher.comingSoon.sections;

/** Trang giữ chỗ cho mục thanh bên chưa làm (Bài của tôi, Ngân hàng từ vựng, Giao bài và kết quả). */
export default function ComingSoon({ section }: { section: Section }) {
    const t = lang.teacher.comingSoon;
    const name = t.sections[section] ?? t.title;

    return (
        <AppLayout breadcrumbs={[{ title: name, href: '#' }]}>
            <Head title={name} />
            <PageContainer>
                <Card className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 py-10 text-center">
                    <MimiMascot mood="sleep" size={140} />
                    <h1 className="text-mimi-text text-3xl font-extrabold">{name}</h1>
                    <p className="text-mimi-text font-extrabold">{t.title}</p>
                    <p className="text-mimi-text-muted text-lg">{t.text}</p>
                    <Button asChild>
                        <Link href={route('dashboard')}>{t.back}</Link>
                    </Button>
                </Card>
            </PageContainer>
        </AppLayout>
    );
}
