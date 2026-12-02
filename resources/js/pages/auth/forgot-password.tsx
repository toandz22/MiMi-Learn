import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Mail } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import AuthLink from '@/components/auth/auth-link';
import { Button, Input } from '@/components/mimi';
import { fmt, lang } from '@/lang';
import AuthLayout from '@/layouts/auth-layout';
import { authMimi } from '@/lib/auth-mimi';

/**
 * A4. Quên mật khẩu, hai trạng thái: (1) chưa gửi, (2) đã gửi.
 * Trạng thái (2) LUÔN hiện khi server nhận yêu cầu, dù email có tồn tại hay không (không lộ email đã đăng ký).
 */
export default function ForgotPassword() {
    const t = lang.auth.forgot;
    const [sentTo, setSentTo] = useState<string | null>(null);
    const { data, setData, post, processing, errors } = useForm<{ email: string }>({ email: '' });

    const mimi = authMimi({
        greeting: lang.auth.mimi.greetForgot,
        processing,
        hasErrors: Object.keys(errors).length > 0,
        done: sentTo !== null,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'), {
            onSuccess: () => setSentTo(data.email.trim()),
        });
    };

    if (sentTo !== null) {
        return (
            <AuthLayout title={t.sentTitle} {...mimi}>
                <Head title={t.pageTitle} />

                <div className="flex flex-col items-start gap-6">
                    <span className="bg-mimi-pink-50 text-mimi-link-hover flex size-16 items-center justify-center rounded-full">
                        <Mail className="size-8" aria-label={t.mailIcon} role="img" />
                    </span>
                    <p className="text-mimi-text-muted text-lg" role="status">
                        {fmt(t.sentText, { email: sentTo })}
                    </p>
                    <Button asChild fullWidth>
                        <Link href={route('login')}>{t.sentBack}</Link>
                    </Button>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title={t.title} description={t.description} {...mimi}>
            <Head title={t.pageTitle} />

            <form className="flex flex-col gap-5" onSubmit={submit} noValidate>
                <Input
                    label={t.email}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoFocus
                    required
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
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
