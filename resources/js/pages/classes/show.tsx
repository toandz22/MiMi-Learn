import { Head, Link, router, useForm } from '@inertiajs/react';
import { LoaderCircle, Pencil, Trash2 } from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

import { Badge, Button, Card, Input, MimiMascot, Modal, Select, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/mimi';
import { ageBandLabel, ageBandOptions } from '@/components/teacher/age-band';
import { Avatar } from '@/components/teacher/avatar-letter';
import { PageContainer, PageHeader } from '@/components/teacher/page';
import { fmt, lang } from '@/lang';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/format';

type StudentRow = {
    id: number;
    display_name: string;
    code: string | null;
    played: number;
    average_percent: number | null;
    last_played_at: string | null;
};
type AssignmentRow = { id: number; title: string; due_at: string | null; is_active: boolean; played: number; total: number };

type Props = {
    classroom: { id: number; name: string; age_band: string | null };
    ageBands: string[];
    students: StudentRow[];
    assigned_count: number;
    assignments: AssignmentRow[];
};

const t = lang.teacher.classes;

/** B3. Chi tiết lớp: ba tab Học sinh, Bài đã giao, Link của lớp. */
export default function ClassesShow({ classroom, ageBands, students, assigned_count, assignments }: Props) {
    const [editing, setEditing] = useState<StudentRow | null>(null);
    const [deleting, setDeleting] = useState<StudentRow | null>(null);
    const [editingClass, setEditingClass] = useState(false);
    const [deletingClass, setDeletingClass] = useState(false);
    const [busy, setBusy] = useState(false);

    const openAssignments = assignments.filter((a) => a.is_active).length;

    const confirmDeleteStudent = () => {
        if (!deleting) return;
        setBusy(true);
        router.delete(route('classes.students.destroy', [classroom.id, deleting.id]), {
            preserveScroll: true,
            onSuccess: () => setDeleting(null),
            onFinish: () => setBusy(false),
        });
    };

    const confirmDeleteClass = () => {
        setBusy(true);
        router.delete(route('classes.destroy', classroom.id), { onFinish: () => setBusy(false) });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: t.indexTitle, href: route('classes.index') },
                { title: classroom.name, href: route('classes.show', classroom.id) },
            ]}
        >
            <Head title={classroom.name} />
            <PageContainer>
                <PageHeader
                    title={classroom.name}
                    description={fmt(t.showSubtitle, { students: String(students.length), assignments: String(openAssignments) })}
                    actions={
                        <>
                            <Button asChild size="md">
                                <Link href={route('classes.students.create', classroom.id)}>{t.addStudent}</Link>
                            </Button>
                            <Button asChild size="md" variant="secondary">
                                {/* E1 chưa làm (P1.11): tạm tới trang "Sắp có". */}
                                <Link href={route('assignments.create', { classroom: classroom.id })}>{t.assignNew}</Link>
                            </Button>
                        </>
                    }
                />

                <div className="flex flex-wrap items-center gap-3">
                    {classroom.age_band && <Badge tone="teal">{ageBandLabel(classroom.age_band)}</Badge>}
                    <Button size="sm" variant="outline" onClick={() => setEditingClass(true)}>
                        <Pencil aria-hidden="true" className="size-4" />
                        {t.editClass}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setDeletingClass(true)}>
                        <Trash2 aria-hidden="true" className="size-4" />
                        {t.deleteClass}
                    </Button>
                </div>

                <Tabs defaultValue="students">
                    <TabsList>
                        <TabsTrigger value="students">{t.tabs.students}</TabsTrigger>
                        <TabsTrigger value="assignments">{t.tabs.assignments}</TabsTrigger>
                        <TabsTrigger value="link">{t.tabs.link}</TabsTrigger>
                    </TabsList>

                    <TabsContent value="students" className="flex flex-col gap-4">
                        <Card padding="none" className="overflow-hidden">
                            {students.length === 0 ? (
                                <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
                                    <MimiMascot mood="idle" size={100} />
                                    <p className="text-mimi-text text-lg font-extrabold">{t.studentsEmptyTitle}</p>
                                    <p className="text-mimi-text-muted text-base">{t.studentsEmptyText}</p>
                                </div>
                            ) : (
                                <>
                                    <table className="hidden w-full text-left md:table">
                                        <thead>
                                            <tr className="text-mimi-text-muted border-mimi-pink-border bg-mimi-pink-50 border-b-2 text-sm">
                                                <th className="px-5 py-3 font-extrabold">{t.table.name}</th>
                                                <th className="px-3 py-3 font-extrabold">{t.table.code}</th>
                                                <th className="px-3 py-3 font-extrabold">{t.table.played}</th>
                                                <th className="px-3 py-3 font-extrabold">{t.table.average}</th>
                                                <th className="px-3 py-3 font-extrabold">{t.table.last}</th>
                                                <th className="px-5 py-3 text-right font-extrabold">
                                                    <span className="sr-only">{t.table.actions}</span>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {students.map((student) => (
                                                <tr key={student.id} className="border-mimi-pink-border border-b last:border-b-0">
                                                    <td className="px-5 py-3">
                                                        <span className="flex items-center gap-3">
                                                            <Avatar name={student.display_name} />
                                                            <span className="text-mimi-text font-bold">{student.display_name}</span>
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-3">{student.code && <Badge tone="neutral">{student.code}</Badge>}</td>
                                                    <td className="px-3 py-3 font-bold">
                                                        {student.played > 0 ? `${student.played}/${assigned_count}` : t.table.none}
                                                    </td>
                                                    <td className="px-3 py-3 font-bold">
                                                        {student.average_percent === null ? t.table.none : `${student.average_percent}%`}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        {student.last_played_at ? formatDate(student.last_played_at) : t.table.notPlayed}
                                                    </td>
                                                    <td className="px-5 py-3">
                                                        <StudentActions student={student} onEdit={setEditing} onDelete={setDeleting} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>

                                    <ul className="flex flex-col md:hidden">
                                        {students.map((student) => (
                                            <li
                                                key={student.id}
                                                className="border-mimi-pink-border flex items-center gap-3 border-b px-4 py-3 last:border-b-0"
                                            >
                                                <Avatar name={student.display_name} />
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-mimi-text truncate font-bold">
                                                        {student.display_name} {student.code && <Badge tone="neutral">{student.code}</Badge>}
                                                    </p>
                                                    <p className="text-mimi-text-muted text-sm">
                                                        {student.played > 0
                                                            ? `${student.played}/${assigned_count} · ${student.average_percent ?? 0}% · ${student.last_played_at ? formatDate(student.last_played_at) : ''}`
                                                            : t.table.notPlayed}
                                                    </p>
                                                </div>
                                                <StudentActions student={student} onEdit={setEditing} onDelete={setDeleting} />
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            )}
                        </Card>
                        <p className="text-mimi-text-muted text-sm">{t.privacyNote}</p>
                    </TabsContent>

                    <TabsContent value="assignments">
                        <Card>
                            {assignments.length === 0 ? (
                                <p className="text-mimi-text-muted text-base">{t.assignmentsEmpty}</p>
                            ) : (
                                <ul className="flex flex-col gap-3">
                                    {assignments.map((a) => (
                                        <li
                                            key={a.id}
                                            className="rounded-mimi-field border-mimi-pink-border flex flex-wrap items-center justify-between gap-2 border-2 p-4"
                                        >
                                            <div>
                                                <p className="text-mimi-text font-extrabold">{a.title}</p>
                                                <p className="text-mimi-text-muted text-sm">
                                                    {a.due_at ? formatDate(a.due_at) : lang.teacher.dashboard.assignments.noDue} · {a.played}/
                                                    {a.total}
                                                </p>
                                            </div>
                                            <Badge tone={a.is_active ? 'teal' : 'neutral'}>
                                                {a.is_active ? t.assignmentActive : t.assignmentClosed}
                                            </Badge>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </TabsContent>

                    <TabsContent value="link">
                        <Card>
                            <p className="text-mimi-text font-extrabold">{t.linkTitle}</p>
                            <p className="text-mimi-text-muted mt-1 text-base">{t.linkText}</p>
                            {openAssignments === 0 ? (
                                <Button asChild size="md" className="mt-4">
                                    <Link href={route('assignments.create', { classroom: classroom.id })}>{t.assignNew}</Link>
                                </Button>
                            ) : (
                                <ul className="mt-4 flex flex-col gap-3">
                                    {assignments
                                        .filter((a) => a.is_active)
                                        .map((a) => (
                                            <li
                                                key={a.id}
                                                className="rounded-mimi-field border-mimi-pink-border flex flex-wrap items-center justify-between gap-2 border-2 p-4"
                                            >
                                                <div>
                                                    <p className="text-mimi-text font-extrabold">{a.title}</p>
                                                    <p className="text-mimi-text-muted text-sm">
                                                        {a.due_at ? formatDate(a.due_at) : lang.teacher.dashboard.assignments.noDue}
                                                    </p>
                                                </div>
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={route('assignments.share', a.id)}>{t.linkSend}</Link>
                                                </Button>
                                            </li>
                                        ))}
                                </ul>
                            )}
                        </Card>
                    </TabsContent>
                </Tabs>
            </PageContainer>

            <EditStudentModal student={editing} classroomId={classroom.id} onClose={() => setEditing(null)} />

            <Modal
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
                title={t.deleteStudentTitle}
                description={deleting ? fmt(t.deleteStudentText, { name: deleting.display_name }) : undefined}
                footer={
                    <>
                        <Button variant="outline" size="md" onClick={() => setDeleting(null)}>
                            {t.cancel}
                        </Button>
                        <Button variant="danger" size="md" disabled={busy} onClick={confirmDeleteStudent}>
                            {t.deleteStudentConfirm}
                        </Button>
                    </>
                }
            />

            <EditClassModal open={editingClass} classroom={classroom} ageBands={ageBands} onClose={() => setEditingClass(false)} />

            <Modal
                open={deletingClass}
                onOpenChange={setDeletingClass}
                title={t.deleteClassTitle}
                description={fmt(t.deleteClassText, { name: classroom.name })}
                footer={
                    <>
                        <Button variant="outline" size="md" onClick={() => setDeletingClass(false)}>
                            {t.cancel}
                        </Button>
                        <Button variant="danger" size="md" disabled={busy} onClick={confirmDeleteClass}>
                            {t.deleteClassConfirm}
                        </Button>
                    </>
                }
            />
        </AppLayout>
    );
}

function StudentActions({ student, onEdit, onDelete }: { student: StudentRow; onEdit: (s: StudentRow) => void; onDelete: (s: StudentRow) => void }) {
    const iconButton = 'mimi-focus text-mimi-link hover:bg-mimi-pink-50 grid size-11 cursor-pointer place-items-center rounded-full';

    return (
        <div className="flex justify-end gap-1">
            <button
                type="button"
                className={iconButton}
                aria-label={fmt(t.editStudent, { name: student.display_name })}
                onClick={() => onEdit(student)}
            >
                <Pencil aria-hidden="true" className="size-5" />
            </button>
            <button
                type="button"
                className={iconButton}
                aria-label={fmt(t.deleteStudent, { name: student.display_name })}
                onClick={() => onDelete(student)}
            >
                <Trash2 aria-hidden="true" className="size-5" />
            </button>
        </div>
    );
}

function EditStudentModal({ student, classroomId, onClose }: { student: StudentRow | null; classroomId: number; onClose: () => void }) {
    return (
        <Modal open={student !== null} onOpenChange={(open) => !open && onClose()} title={t.editStudentTitle}>
            {student && <EditStudentForm key={student.id} student={student} classroomId={classroomId} onClose={onClose} />}
        </Modal>
    );
}

function EditStudentForm({ student, classroomId, onClose }: { student: StudentRow; classroomId: number; onClose: () => void }) {
    const { data, setData, patch, processing, errors } = useForm({ display_name: student.display_name });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        patch(route('classes.students.update', [classroomId, student.id]), { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <Input
                label={t.editStudentLabel}
                hint={t.studentsHint}
                autoFocus
                value={data.display_name}
                onChange={(e) => setData('display_name', e.target.value)}
                error={errors.display_name}
            />
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="outline" size="md" onClick={onClose}>
                    {t.cancel}
                </Button>
                <Button type="submit" size="md" disabled={processing}>
                    {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                    {t.editStudentSave}
                </Button>
            </div>
        </form>
    );
}

function EditClassModal({
    open,
    classroom,
    ageBands,
    onClose,
}: {
    open: boolean;
    classroom: Props['classroom'];
    ageBands: string[];
    onClose: () => void;
}) {
    return (
        <Modal open={open} onOpenChange={(next) => !next && onClose()} title={t.editClassTitle}>
            {open && <EditClassForm classroom={classroom} ageBands={ageBands} onClose={onClose} />}
        </Modal>
    );
}

function EditClassForm({ classroom, ageBands, onClose }: { classroom: Props['classroom']; ageBands: string[]; onClose: () => void }) {
    const { data, setData, patch, processing, errors } = useForm({ name: classroom.name, age_band: classroom.age_band ?? '' });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        patch(route('classes.update', classroom.id), { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <Input label={t.name} maxLength={100} autoFocus value={data.name} onChange={(e) => setData('name', e.target.value)} error={errors.name} />
            <Select
                label={t.ageBand}
                options={ageBandOptions(ageBands)}
                value={data.age_band}
                onChange={(e) => setData('age_band', e.target.value)}
                error={errors.age_band}
            />
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="outline" size="md" onClick={onClose}>
                    {t.cancel}
                </Button>
                <Button type="submit" size="md" disabled={processing}>
                    {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                    {t.editStudentSave}
                </Button>
            </div>
        </form>
    );
}
