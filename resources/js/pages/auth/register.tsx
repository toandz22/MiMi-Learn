import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

import AuthLink from '@/components/auth/auth-link';
import { Button, Checkbox, Input } from '@/components/mimi';
import { lang } from '@/lang';
import AuthLayout from '@/layouts/auth-layout';

type RegisterForm = {
    name: string;
    email: string;
    password: string;
    school: string;
    terms: boolean;
};

/** A3. Đăng ký cô giáo (vai trò `teacher` do server gán). */
export default function Register() {
    const t = lang.auth.register;
    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        name: '',
        email: '',
        password: '',
        school: '',
        terms: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title={t.title} description={t.description} panel="signUp">
            <Head title={t.pageTitle} />

            <form className="flex flex-col gap-5" onSubmit={submit} noValidate>
                <Input
                    label={t.name}
                    type="text"
                    autoComplete="name"
                    required
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    error={errors.name}
                />

                <Input
                    label={t.email}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
                />

                <Input
                    label={t.password}
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    hint={t.passwordHint}
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                />

                <Input
                    label={t.school}
                    type="text"
                    autoComplete="organization"
                    value={data.school}
                    onChange={(e) => setData('school', e.target.value)}
                    error={errors.school}
                />

                {/* Trang Điều khoản và Chính sách dữ liệu của trẻ chưa có (H3, pháp lý P0.05): tạm là chữ đậm, chưa phải liên kết. */}
                <Checkbox
                    label={
                        <span>
                            {t.termsPrefix} <strong className="text-mimi-link">{t.terms}</strong> {t.termsAnd}{' '}
                            <strong className="text-mimi-link">{t.childData}</strong>
                        </span>
                    }
                    checked={data.terms}
                    onChange={(e) => setData('terms', e.target.checked)}
                    error={errors.terms}
                />

                <Button type="submit" fullWidth disabled={processing}>
                    {processing && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                    {t.submit}
                </Button>

                <p className="text-mimi-text-muted text-center text-base">
                    {t.hasAccount} <AuthLink href={route('login')}>{t.login}</AuthLink>
                </p>
            </form>
        </AuthLayout>
    );
}
