import { Head, Link } from '@inertiajs/react';

import { Button, Card, MimiMascot } from '@/components/mimi';
import { lang } from '@/lang';

const t = lang.landing.demoSoon;

/** "Xem bé chơi thử" của A1: trang "Sắp có" công khai. Màn chơi thử (F4 không cần link thật) làm ở P1.12. */
export default function DemoSoon() {
    return (
        <>
            <Head title={t.title} />
            <main className="bg-mimi-page text-mimi-text flex min-h-dvh items-center justify-center px-4 py-10">
                <Card padding="lg" className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
                    <MimiMascot mood="sleep" size={140} />
                    <h1 className="text-3xl font-extrabold">{t.title}</h1>
                    <p className="font-extrabold">{t.heading}</p>
                    <p className="text-mimi-text-muted text-lg">{t.text}</p>
                    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                        <Button asChild variant="outline" size="md">
                            <Link href={route('home')}>{t.back}</Link>
                        </Button>
                        <Button asChild size="md">
                            <Link href={route('register')}>{t.start}</Link>
                        </Button>
                    </div>
                </Card>
            </main>
        </>
    );
}
