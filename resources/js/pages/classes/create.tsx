import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { type FormEventHandler, useMemo } from 'react';

import { Button, Card, Input, Select, Textarea } from '@/components/mimi';
import { ageBandOptions } from '@/components/teacher/age-band';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { RosterPreview } from '@/components/teacher/roster-preview';
import { lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { parseRoster } from '@/lib/roster';

const t = lang.teacher.classes;

/** B4. Tạo lớp và thêm bé: bên trái form, bên phải xem trước danh sách (xếp dọc trên điện thoại). */
export default function ClassesCreate({ ageBands }: { ageBands: string[] }) {
    const { data, setData, post, processing, errors } = useForm({ name: '', age_band: '', students: '' });
    const roster = useMemo(() => parseRoster(data.students), [data.students]);

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('classes.store'));
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: t.indexTitle, href: route('classes.index') },
                { title: t.createTitle, href: route('classes.create') },
            ]}
        >
            <Head title={t.createTitle} />
            <PageContainer>
                <PageHeader title={t.createTitle} />

                <form onSubmit={submit} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
                    <Card className="flex min-w-0 flex-col gap-5">
                        <Input
                            label={t.name}
                            placeholder={t.namePlaceholder}
                            maxLength={100}
                            required
                            autoFocus
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            error={errors.name}
                        />
                        <Select
                            label={t.ageBand}
                            placeholder={t.ageBandPlaceholder}
                            options={ageBandOptions(ageBands)}
                            required
                            value={data.age_band}
                            onChange={(e) => setData('age_band', e.target.value)}
                            error={errors.age_band}
                        />
                        <Textarea
                            label={t.students}
                            placeholder={t.studentsPlaceholder}
                            hint={t.studentsHint}
                            rows={10}
                            value={data.students}
                            onChange={(e) => setData('students', e.target.value)}
                            error={errors.students}
                        />
                        <div className="flex flex-col-reverse gap-3 sm:flex-row">
                            <Button asChild variant="outline" size="md">
                                <Link href={route('classes.index')}>{t.cancel}</Link>
                            </Button>
                            <Button type="submit" size="md" disabled={processing}>
                                {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                                {t.save}
                            </Button>
                        </div>
                    </Card>

                    <RosterPreview roster={roster} />
                </form>
            </PageContainer>
        </AppLayout>
    );
}
