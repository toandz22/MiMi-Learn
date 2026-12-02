import { Head, Link } from '@inertiajs/react';

import { Badge, Button, Card, CardTitle, MimiMascot } from '@/components/mimi';
import { ageBandLabel } from '@/components/teacher/age-band';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { fmt, lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';

type Props = {
    classrooms: { id: number; name: string; age_band: string | null; students_count: number; latest_assignment: string | null }[];
};

const t = lang.teacher.classes;

/** B2. Danh sách lớp. Không có khối "bé tự nhập tên": bé luôn chọn tên từ danh sách lớp. */
export default function ClassesIndex({ classrooms }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: t.indexTitle, href: route('classes.index') }]}>
            <Head title={t.indexTitle} />
            <PageContainer>
                <PageHeader
                    title={t.indexTitle}
                    description={t.indexSubtitle}
                    actions={
                        <Button asChild>
                            <Link href={route('classes.create')}>{t.create}</Link>
                        </Button>
                    }
                />

                {classrooms.length === 0 ? (
                    <Card className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 py-10 text-center">
                        <MimiMascot mood="idle" size={120} />
                        <p className="text-mimi-text text-xl font-extrabold">{t.emptyTitle}</p>
                        <p className="text-mimi-text-muted text-base">{t.emptyText}</p>
                        <Button asChild>
                            <Link href={route('classes.create')}>{t.create}</Link>
                        </Button>
                    </Card>
                ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {classrooms.map((classroom) => (
                            <li key={classroom.id}>
                                <Card className="flex h-full flex-col gap-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <CardTitle className="min-w-0 break-words">{classroom.name}</CardTitle>
                                        {classroom.age_band && <Badge tone="teal">{ageBandLabel(classroom.age_band)}</Badge>}
                                    </div>
                                    <p className="text-mimi-text text-base font-bold">
                                        {fmt(t.studentsCount, { count: String(classroom.students_count) })}
                                    </p>
                                    <p className="text-mimi-text-muted text-sm">
                                        {classroom.latest_assignment
                                            ? fmt(t.latestAssignment, { title: classroom.latest_assignment })
                                            : t.noAssignment}
                                    </p>
                                    <Button asChild size="md" variant="outline" className="mt-auto self-start">
                                        <Link href={route('classes.show', classroom.id)}>{t.open}</Link>
                                    </Button>
                                </Card>
                            </li>
                        ))}
                    </ul>
                )}
            </PageContainer>
        </AppLayout>
    );
}
