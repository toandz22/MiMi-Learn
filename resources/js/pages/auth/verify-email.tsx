import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Mail } from 'lucide-react';
import { FormEventHandler } from 'react';

import AuthNotice from '@/components/auth/auth-notice';
import { Button } from '@/components/mimi';
import { fmt, lang } from '@/lang';
import AuthLayout from '@/layouts/auth-layout';

interface VerifyEmailProps {
    status?: string;
    email: string;
}

/**
 * Xác nhận email: cô chưa xác nhận bị chuyển về đây khi vào khu vực của cô (middleware `verified`).
 * Có nút gửi lại email xác nhận.
 */
export default function VerifyEmail({ status, email }: VerifyEmailProps) {
    const t = lang.auth.verify;
    const { post, processing } = useForm({});

    const resend: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <AuthLayout title={t.title} description={t.description}>
            <Head title={t.pageTitle} />

            <div className="flex flex-col items-start gap-6">
                <span className="bg-mimi-pink-50 text-mimi-link-hover flex size-16 items-center justify-center rounded-full">
                    <Mail className="size-8" aria-label={t.mailIcon} role="img" />
                </span>

                <p className="text-mimi-text-muted text-lg">{fmt(t.text, { email })}</p>

                {status === 'verification-link-sent' && <AuthNotice>{t.resent}</AuthNotice>}

                <form onSubmit={resend} className="w-full">
                    <Button type="submit" fullWidth disabled={processing}>
                        {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                        {t.resend}
                    </Button>
                </form>

                <Button asChild variant="outline" size="md" fullWidth>
                    <Link method="post" href={route('logout')} as="button">
                        {t.logout}
                    </Link>
                </Button>
            </div>
        </AuthLayout>
    );
}
