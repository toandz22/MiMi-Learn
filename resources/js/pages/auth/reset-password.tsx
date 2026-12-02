import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

import AuthLink from '@/components/auth/auth-link';
import { Button, Input } from '@/components/mimi';
import { lang } from '@/lang';
import AuthLayout from '@/layouts/auth-layout';

interface ResetPasswordProps {
    token: string;
    email: string;
}

type ResetPasswordForm = {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
};

/** Đặt mật khẩu mới từ link trong email (không có trên canvas, dùng phong cách A2–A4). */
export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const t = lang.auth.reset;
    const { data, setData, post, processing, errors, reset } = useForm<ResetPasswordForm>({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout title={t.title} description={t.description}>
            <Head title={t.pageTitle} />

            <form className="flex flex-col gap-5" onSubmit={submit} noValidate>
                <Input
                    label={t.email}
                    type="email"
                    autoComplete="email"
                    readOnly
                    value={data.email}
                    className="[&_input]:bg-mimi-gray-100"
                    error={errors.email}
                />

                <Input
                    label={t.password}
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    autoFocus
                    hint={t.passwordHint}
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                />

                <Input
                    label={t.passwordConfirmation}
                    type="password"
                    autoComplete="new-password"
                    required
                    value={data.password_confirmation}
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                    error={errors.password_confirmation}
                />

                <Button type="submit" fullWidth disabled={processing}>
                    {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                    {t.submit}
                </Button>

                <p className="text-center text-base">
                    <AuthLink href={route('login')}>{t.back}</AuthLink>
                </p>
            </form>
        </AuthLayout>
    );
}
