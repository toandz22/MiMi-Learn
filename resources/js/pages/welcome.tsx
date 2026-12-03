import { Head, Link, usePage } from '@inertiajs/react';

import PhoneMock from '@/components/landing/phone-mock';
import { Badge, Button, Card, CardDescription, CardTitle, MimiMascot } from '@/components/mimi';
import { lang } from '@/lang';
import { type SharedData } from '@/types';

const t = lang.landing;

const anchors = [
    { id: t.features.id, label: t.nav.features },
    { id: t.how.id, label: t.nav.how },
    { id: t.home.id, label: t.nav.home },
] as const;

/** A1. Trang giới thiệu bản gọn, công khai. Một bản responsive: điện thoại 390px đến laptop 1440px. */
export default function Welcome() {
    const { auth, name } = usePage<SharedData>().props;
    const url = route('home');

    return (
        <>
            <Head title={t.meta.title}>
                <meta name="description" content={t.meta.description} />
                <meta property="og:type" content="website" />
                <meta property="og:site_name" content={name} />
                <meta property="og:locale" content={t.meta.ogLocale} />
                <meta property="og:title" content={`${t.meta.title} - ${name}`} />
                <meta property="og:description" content={t.meta.description} />
                <meta property="og:url" content={url} />
                <link rel="canonical" href={url} />
            </Head>

            <div className="bg-mimi-page text-mimi-text min-h-dvh">
                <header className="border-mimi-pink-border z-20 border-b-2 md:sticky md:top-0 bg-mimi-page/95 backdrop-blur">
                    <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
                        <Link href={route('home')} className="mimi-focus rounded-mimi-pill flex items-center gap-2">
                            <MimiMascot size={40} animated={false} label="" />
                            <span className="text-xl font-extrabold sm:text-2xl">{name}</span>
                        </Link>

                        <nav
                            aria-label={t.nav.label}
                            className="order-last flex w-full items-center gap-5 overflow-x-auto text-base font-extrabold md:order-none md:w-auto md:gap-8"
                        >
                            {anchors.map((anchor) => (
                                <a
                                    key={anchor.id}
                                    href={`#${anchor.id}`}
                                    className="mimi-focus hover:text-mimi-link rounded-sm py-2 whitespace-nowrap"
                                >
                                    {anchor.label}
                                </a>
                            ))}
                        </nav>

                        <div className="flex items-center gap-3 sm:gap-5">
                            {auth.user ? (
                                <Button asChild size="sm">
                                    <Link href={route('dashboard')}>{t.nav.dashboard}</Link>
                                </Button>
                            ) : (
                                <>
                                    <Link href={route('login')} className="mimi-focus hover:text-mimi-link rounded-sm py-2 text-base font-extrabold">
                                        {t.nav.login}
                                    </Link>
                                    <Button asChild size="sm">
                                        <Link href={route('register')}>{t.nav.tryFree}</Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main>
                    {/* Hero */}
                    <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:pt-16 lg:pb-24">
                        <div className="flex flex-col items-start gap-6">
                            <Badge className="text-sm sm:text-base">{t.hero.badge}</Badge>
                            <h1 className="text-[2.25rem] leading-[1.15] font-extrabold text-balance sm:text-5xl lg:text-[3.375rem]">
                                {t.hero.titleBefore}
                                <em className="bg-mimi-pink-50 text-mimi-link-hover rounded-mimi-field px-2 not-italic">{t.hero.titleEm}</em>
                            </h1>
                            <p className="text-mimi-text-muted max-w-xl text-lg sm:text-xl">{t.hero.text}</p>
                            <div className="flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
                                <Button asChild>
                                    <Link href={route('register')}>{t.hero.start}</Link>
                                </Button>
                                <Button asChild variant="secondary">
                                    <Link href={route('demo')}>{t.hero.demo}</Link>
                                </Button>
                            </div>
                            <p className="text-mimi-teal-ink text-base font-bold">{t.hero.free}</p>
                        </div>

                        <div className="pb-16 lg:pb-0">
                            <PhoneMock />
                        </div>
                    </section>

                    {/* Soạn một lần, dùng nhiều cách */}
                    <section id={t.features.id} aria-labelledby="features-title" className="scroll-mt-28 bg-white py-16">
                        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
                            <h2 id="features-title" className="text-3xl font-extrabold text-balance sm:text-4xl">
                                {t.features.title}
                            </h2>
                            <ul className="mt-8 grid gap-6 md:grid-cols-3">
                                {t.features.cards.map((card) => (
                                    <li key={card.key}>
                                        <Card tone="pink" className="h-full">
                                            <span aria-hidden="true" className="text-5xl">
                                                {card.emoji}
                                            </span>
                                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                                <CardTitle className="text-2xl">{card.title}</CardTitle>
                                                {card.soon && <Badge tone="neutral">{t.features.soon}</Badge>}
                                            </div>
                                            <CardDescription className="text-lg">{card.text}</CardDescription>
                                        </Card>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    {/* Từ bài soạn đến bé chơi */}
                    <section id={t.how.id} aria-labelledby="how-title" className="scroll-mt-28 py-16">
                        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
                            <h2 id="how-title" className="text-3xl font-extrabold text-balance sm:text-4xl">
                                {t.how.title}
                            </h2>
                            <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {t.how.steps.map((step, index) => (
                                    <li key={step.title}>
                                        <Card className="h-full">
                                            <div className="flex items-center gap-3">
                                                <span className="bg-mimi-pink text-mimi-ink shadow-mimi-btn-pink flex size-11 shrink-0 items-center justify-center rounded-full text-xl font-extrabold">
                                                    <span className="sr-only">{t.how.stepLabel} </span>
                                                    {index + 1}
                                                </span>
                                                <span aria-hidden="true" className="text-4xl">
                                                    {step.emoji}
                                                </span>
                                            </div>
                                            <CardTitle className="mt-4 text-2xl">{step.title}</CardTitle>
                                            <CardDescription className="text-lg">{step.text}</CardDescription>
                                        </Card>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </section>

                    {/* Chơi ở nhà, bé chọn phong cách mình thích: CHỈ 2 thẻ, không có thẻ "Trên lớp / TV". */}
                    <section id={t.home.id} aria-labelledby="home-title" className="bg-mimi-teal-50 scroll-mt-28 py-16">
                        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
                            <h2 id="home-title" className="text-3xl font-extrabold text-balance sm:text-4xl">
                                {t.home.title}
                            </h2>
                            <ul className="mt-8 grid gap-6 md:grid-cols-2">
                                {t.home.cards.map((card) => (
                                    <li key={card.key}>
                                        <Card className="h-full">
                                            <span aria-hidden="true" className="text-5xl">
                                                {card.emoji}
                                            </span>
                                            <CardTitle className="mt-4 text-2xl">{card.title}</CardTitle>
                                            <CardDescription className="text-lg">{card.text}</CardDescription>
                                        </Card>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    {/* CTA */}
                    <section aria-labelledby="cta-title" className="px-4 py-16 sm:px-6 lg:px-8">
                        <Card tone="pink" padding="lg" className="mx-auto flex max-w-[960px] flex-col items-center gap-5 text-center">
                            <MimiMascot mood="cheer" size={120} label="" />
                            <h2 id="cta-title" className="text-3xl font-extrabold text-balance sm:text-4xl">
                                {t.cta.title}
                            </h2>
                            <p className="text-mimi-text-muted text-lg">{t.cta.text}</p>
                            <Button asChild>
                                <Link href={route('register')}>{t.cta.button}</Link>
                            </Button>
                        </Card>
                    </section>
                </main>

                <footer aria-label={t.footer.label} className="border-mimi-pink-border border-t-2 bg-white">
                    <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 px-4 py-8 sm:px-6 md:flex-row lg:px-8">
                        <span className="flex items-center gap-2 text-lg font-extrabold">
                            <MimiMascot size={32} animated={false} label="" />
                            {name}
                        </span>
                        {/* Chữ giữ chỗ: các trang này làm ở mã việc sau, chưa là liên kết. */}
                        <ul className="text-mimi-text-muted flex flex-wrap justify-center gap-x-6 gap-y-2 text-base font-bold">
                            {t.footer.links.map((label) => (
                                <li key={label} title={t.footer.soonHint}>
                                    {label}
                                </li>
                            ))}
                        </ul>
                    </div>
                </footer>
            </div>
        </>
    );
}
