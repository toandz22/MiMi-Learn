import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import AuthLink from '@/components/auth/auth-link';
import AuthNotice from '@/components/auth/auth-notice';
import { Button, Checkbox, Input } from '@/components/mimi';
import { lang } from '@/lang';
import AuthLayout from '@/layouts/auth-layout';
import { authMimi } from '@/lib/auth-mimi';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

/** A2. Đăng nhập. */
export default function Login({ status, canResetPassword }: LoginProps) {
    const t = lang.auth.login;
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });
    // Mimi che mắt khi cô đang nhập mật khẩu.
    const [hiding, setHiding] = useState(false);

    const mimi = authMimi({ greeting: lang.auth.mimi.greetSignIn, processing, hasErrors: Object.keys(errors).length > 0 });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title={t.title} description={t.description} coverEyes={hiding} panel="signIn" {...mimi}>
            <Head title={t.pageTitle} />

            <form className="flex flex-col gap-5" onSubmit={submit} noValidate>
                {status && <AuthNotice>{status}</AuthNotice>}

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

                <div className="flex flex-col gap-2">
                    <Input
                        label={t.password}
                        onFocus={() => setHiding(true)}
                        onBlur={() => setHiding(false)}
                        type="password"
                        autoComplete="current-password"
                        required
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        error={errors.password}
                    />
                    {canResetPassword && (
                        <AuthLink href={route('password.request')} className="self-end py-2 text-base">
                            {t.forgot}
                        </AuthLink>
                    )}
                </div>

                <Checkbox label={t.remember} checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} />

                <Button type="submit" fullWidth disabled={processing}>
                    {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                    {t.submit}
                </Button>

                <p className="text-mimi-text-muted text-center text-base">
                    {t.noAccount} <AuthLink href={route('register')}>{t.register}</AuthLink>
                </p>
                <p className="text-center text-base">
                    <AuthLink href={route('home')}>{t.backToLanding}</AuthLink>
                </p>
            </form>
        </AuthLayout>
    );
}
