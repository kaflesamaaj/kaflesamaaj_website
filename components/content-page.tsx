import type {Metadata} from "next";
import Image from "next/image";
import {notFound} from "next/navigation";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {Link} from "@/i18n/navigation";
import {getPage} from "@/lib/content";
import {pageMetadata} from "@/lib/seo";
import {Container, PageHeader} from "@/components/page-shell";
import {PortableBody} from "@/components/portable-body";
import {TranslationNote} from "@/components/translation-note";

/** The pages grouped under "About" — they share the sidebar below. */
const ABOUT_PAGES = [
    {slug: "about", href: "/about", key: "about"},
    {slug: "introduction", href: "/introduction", key: "introduction"},
    {slug: "history", href: "/history", key: "history"},
] as const;

type Slug = (typeof ABOUT_PAGES)[number]["slug"];

export async function contentPageMetadata(slug: Slug, locale: Locale): Promise<Metadata> {
    const page = await getPage(slug, locale);
    const t = await getTranslations({locale, namespace: "pages"});
    const href = ABOUT_PAGES.find((p) => p.slug === slug)!.href;
    return pageMetadata({locale, path: href, title: page?.title, description: page?.excerpt ?? t(`${slug}.description`), image: page?.mainImage?.url});
}

/** Long-form article page (About, Introduction, History). */
export async function ContentPage({slug, locale}: {slug: Slug; locale: Locale}) {
    setRequestLocale(locale);
    const page = await getPage(slug, locale);
    if (!page) notFound();
    const t = await getTranslations();

    return (
        <>
            <PageHeader title={page.title} description={t(`pages.${slug}.description`)} crumbs={[{label: t("nav.about_group")}, {label: t(`nav.${slug}`)}]}/>
            <Container className="grid gap-10 py-10 md:py-14 lg:grid-cols-12">
                <aside className="lg:col-span-3">
                    <nav aria-label={t("nav.about_group")} className="lg:sticky lg:top-24">
                        <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
                            {ABOUT_PAGES.map((p) => (
                                <li key={p.slug} className="shrink-0">
                                    <Link
                                        href={p.href}
                                        aria-current={p.slug === slug ? "page" : undefined}
                                        className="block rounded-full px-4 py-2 font-medium whitespace-nowrap text-foreground/70 hover:text-foreground aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-soft-foreground"
                                    >
                                        {t(`nav.${p.key}`)}
                                    </Link>
                                </li>
                            ))}
                            <li className="shrink-0">
                                <Link href="/founders" className="block rounded-full px-4 py-2 font-medium whitespace-nowrap text-foreground/70 hover:text-foreground">
                                    {t("nav.founders")}
                                </Link>
                            </li>
                        </ul>
                    </nav>
                </aside>
                <article className="lg:col-span-9" lang={page.bodyLocale}>
                    <TranslationNote locale={locale} bodyLocale={page.bodyLocale}/>
                    {page.mainImage?.url && (
                        <Image
                            src={page.mainImage.url}
                            alt={page.mainImage.alt ?? ""}
                            width={1200}
                            height={700}
                            priority
                            sizes="(min-width: 1024px) 68ch, 100vw"
                            className="mb-10 h-auto max-h-[28rem] w-full max-w-[68ch] rounded-[1.5rem] object-cover"
                        />
                    )}
                    <PortableBody value={page.body}/>
                    {page.signature && <p className="mt-8 font-semibold">{page.signature}</p>}
                </article>
            </Container>
        </>
    );
}
