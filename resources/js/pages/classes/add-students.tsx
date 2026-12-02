import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { type FormEventHandler, useMemo } from 'react';

import { Button, Card, Textarea } from '@/components/mimi';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { RosterPreview } from '@/components/teacher/roster-preview';
import { fmt, lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { parseRoster } from '@/lib/roster';

type Props = {
    classroom: { id: number; name: string; age_band: string | null };
    existing: { display_name: string; code: string | null }[];
};

const t = lang.teacher.classes;

/** B4 ở chế độ thêm bé vào lớp đã có (nút `Thêm bé` ở B3): chỉ còn ô danh sách và xem trước. */
export default function AddStudents({ classroom, existing }: Props) {
    const { data, setData, post, processing, errors } = useForm({ students: '' });
    const roster = useMemo(
        () => parseRoster(data.students, { names: existing.map((s) => s.display_name), codes: existing.map((s) => s.code) }),
        [data.students, existing],
    );

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('classes.students.store', classroom.id));
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: t.indexTitle, href: route('classes.index') },
                { title: classroom.name, href: route('classes.show', classroom.id) },
                { title: t.addStudentsTitle, href: route('classes.students.create', classroom.id) },
            ]}
        >
            <Head title={t.addStudentsTitle} />
            <PageContainer>
                <PageHeader
                    title={t.addStudentsTitle}
                    description={fmt(t.addStudentsSubtitle, { name: classroom.name, count: String(existing.length) })}
                />

                <form onSubmit={submit} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
                    <Card className="flex min-w-0 flex-col gap-5">
                        <Textarea
                            label={t.students}
                            placeholder={t.studentsPlaceholder}
                            hint={t.studentsHint}
                            rows={10}
                            autoFocus
                            value={data.students}
                            onChange={(e) => setData('students', e.target.value)}
                            error={errors.students}
                        />
                        <div className="flex flex-col-reverse gap-3 sm:flex-row">
                            <Button asChild variant="outline" size="md">
                                <Link href={route('classes.show', classroom.id)}>{t.cancel}</Link>
                            </Button>
                            <Button type="submit" size="md" disabled={processing}>
                                {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                                {t.addStudentsSave}
                            </Button>
                        </div>
                    </Card>

                    <RosterPreview roster={roster} />
                </form>
            </PageContainer>
        </AppLayout>
    );
}
