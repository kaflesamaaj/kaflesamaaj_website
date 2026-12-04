import type {Metadata} from "next";
import Image from "next/image";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {ArrowRight, BookOpen, Download, FileDown, FileText, GitBranch, Globe, Heart, Layers, Network, Plus, Search, Smartphone, UserPlus, Users} from "lucide-react";
import {Link} from "@/i18n/navigation";
import type {Locale} from "@/i18n/routing";
import {getBanshawaliVersions, getPost, getPublications} from "@/lib/content";
import {BANSHABALI_FORM_NOTICE, BANSHABALI_PAGE, BANSHABALI_URL} from "@/lib/navigation";
import {localizedUrl, pageMetadata, SITE_URL} from "@/lib/seo";
import {Container, SectionHeader} from "@/components/page-shell";
import {BanshabaliSection, banshabaliDownloads} from "@/components/home/sections";
import {cn} from "@/lib/utils";

/*
 * Digital Kafle Banshabali: the site's page about the family-tree app.
 *
 *   hero (the home page's Banshabali band, as h1) → what it is → what you can
 *   do (bento cards) → how it works (steps band) → downloads → FAQ → CTA.
 *
 * Every "Digital Banshabali" link on the site points here; the buttons on the
 * page open the app itself (BANSHABALI_URL). Copy lives in messages/*.json
 * under `banshabali_page`. Structured data: WebPage + BreadcrumbList + FAQPage.
 */

type Props = {params: Promise<{locale: Locale}>};

interface Faq {
    q: string;
    a: string;
}

interface Item {
    title: string;
    body: string;
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "banshabali_page"});
    return {
        ...pageMetadata({locale, path: BANSHABALI_PAGE, title: t("meta_title"), description: t("meta_description"), image: `${SITE_URL}/assets/banshabali/tree.webp`}),
        // The full title is already descriptive; skip the "| Kafle Samaaj" template.
        title: {absolute: t("meta_title")},
        keywords: t("keywords"),
    };
}

const HIGHLIGHT_ICONS = [Layers, Smartphone, Users];
const STEP_ICONS = [Globe, Search, GitBranch, UserPlus];

export default async function Page({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);
    const t = await getTranslations();

    const [versions, publications, form] = await Promise.all([getBanshawaliVersions(locale), getPublications(locale), getPost("notice", BANSHABALI_FORM_NOTICE, locale)]);
    const pdf = publications.find((p) => p.category === "banshawali");
    const downloads = banshabaliDownloads(versions, pdf, locale);
    const formHref = form ? `/notices/${BANSHABALI_FORM_NOTICE}` : undefined;

    const highlights = t.raw("banshabali_page.highlights") as Item[];
    const steps = t.raw("banshabali_page.steps") as Item[];
    const faq = t.raw("banshabali_page.faq") as Faq[];
    const digits = (n: number) => {
        const s = String(n).padStart(2, "0");
        return locale === "ne" ? s.replace(/\d/g, (d) => "०१२३४५६७८९"[+d]) : s;
    };

    const url = localizedUrl(BANSHABALI_PAGE, locale);
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${url}#page`,
                url,
                name: t("banshabali_page.meta_title"),
                description: t("banshabali_page.meta_description"),
                inLanguage: locale,
                primaryImageOfPage: `${SITE_URL}/assets/banshabali/tree.webp`,
                isPartOf: {"@type": "WebSite", name: t("metadata.site_name"), url: localizedUrl("/", locale)},
                publisher: {"@type": "Organization", name: t("metadata.site_name"), url: localizedUrl("/", locale)},
                about: {"@type": "Thing", name: t("banshabali_page.title"), sameAs: BANSHABALI_URL},
                breadcrumb: {"@id": `${url}#breadcrumb`},
            },
            {
                "@type": "BreadcrumbList",
                "@id": `${url}#breadcrumb`,
                itemListElement: [
                    {"@type": "ListItem", position: 1, name: t("nav.home"), item: localizedUrl("/", locale)},
                    {"@type": "ListItem", position: 2, name: t("nav.digital_banshabali"), item: url},
                ],
            },
            {
                "@type": "FAQPage",
                "@id": `${url}#faq`,
                mainEntity: faq.map((f) => ({"@type": "Question", name: f.q, acceptedAnswer: {"@type": "Answer", text: f.a}})),
            },
        ],
    };

    const features = [
        {key: "ancestors", icon: Search},
        {key: "branch", icon: GitBranch},
        {key: "add", icon: UserPlus, href: formHref},
        {key: "download", icon: FileDown, href: downloads.length ? "#downloads" : undefined},
        {key: "preserve", icon: Heart},
    ] as const;

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd).replace(/</g, "\\u003c")}}/>

            {/* 1 · Hero: the same band as on the home page, as this page's h1 */}
            <BanshabaliSection variant="page" versions={versions} pdf={pdf} formHref={formHref} locale={locale}/>

            {/* 2 · What it is: editorial split + three highlights */}
            <Container className="grid gap-x-16 gap-y-10 py-20 md:py-28 lg:grid-cols-12">
                <h2 className="text-h2 lg:col-span-4">{t("banshabali_page.intro_title")}</h2>
                <div className="flex flex-col gap-10 lg:col-span-8">
                    <div className="flex max-w-[62ch] flex-col gap-5">
                        <p className="text-lead text-foreground/85">{t("banshabali_page.intro_lead")}</p>
                        <p className="text-muted-foreground">{t("banshabali_page.intro_body")}</p>
                    </div>
                    <ul className="grid gap-3 sm:grid-cols-3">
                        {highlights.map((h, i) => {
                            const Icon = HIGHLIGHT_ICONS[i] ?? Layers;
                            return (
                                <li key={h.title} className="flex flex-col gap-4 rounded-2xl bg-surface p-5">
                                    <span className="grid size-11 place-items-center rounded-xl bg-icon text-primary">
                                        <Icon className="size-5" strokeWidth={1.75} aria-hidden/>
                                    </span>
                                    <span className="flex flex-col gap-1">
                                        <span className="text-body leading-(--lh-title) font-semibold">{h.title}</span>
                                        <span className="text-small text-muted-foreground">{h.body}</span>
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </Container>

            {/* 3 · What you can do: bento grid. The family tree leads, with the real tree view inside it. */}
            <Container className="flex flex-col gap-10 pb-20 md:pb-28">
                <SectionHeader eyebrow={t("banshabali_page.features_eyebrow")} title={t("banshabali_page.features_title")}/>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <li className="sm:col-span-2 lg:row-span-2">
                        <a href={BANSHABALI_URL} target="_blank" rel="noopener" className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft/75">
                            <div className="flex flex-col gap-3 p-7 md:p-9">
                                <span className="grid size-12 place-items-center rounded-xl bg-background/70 text-primary">
                                    <Network className="size-5" strokeWidth={1.75} aria-hidden/>
                                </span>
                                <h3 className="mt-2 text-h3 text-foreground">{t("banshabali_page.features.tree.title")}</h3>
                                <p className="max-w-lg text-foreground/75">{t("banshabali_page.features.tree.body")}</p>
                                <span className="mt-2 inline-flex items-center gap-1.5 text-small font-semibold text-primary group-hover:underline group-hover:underline-offset-4">
                                    {t("home.open_digital_banshabali")} <ArrowRight className="size-4" aria-hidden/>
                                </span>
                            </div>
                            <div className="mt-auto px-4 pb-4 md:px-6">
                                <Image src="/assets/banshabali/tree.webp" alt="" width={1708} height={1000} sizes="(min-width: 1024px) 60vw, 100vw" className="h-auto w-full mix-blend-multiply dark:hidden"/>
                                <Image src="/assets/banshabali/tree-dark.webp" alt="" width={1708} height={1000} sizes="(min-width: 1024px) 60vw, 100vw" className="hidden h-auto w-full dark:block"/>
                            </div>
                        </a>
                    </li>
                    {features.map(({key, icon: Icon, ...rest}) => {
                        const href = "href" in rest ? rest.href : undefined;
                        const body = (
                            <>
                                <span className="grid size-12 place-items-center rounded-xl bg-background text-primary group-hover:bg-primary group-hover:text-primary-foreground">
                                    <Icon className="size-5" strokeWidth={1.75} aria-hidden/>
                                </span>
                                <span className="mt-auto flex flex-col gap-1.5 pt-8">
                                    <span className="text-title">{t(`banshabali_page.features.${key}.title`)}</span>
                                    <span className="text-small text-muted-foreground">{t(`banshabali_page.features.${key}.body`)}</span>
                                </span>
                            </>
                        );
                        const cls = "group flex h-full min-h-52 flex-col rounded-[1.75rem] bg-surface p-6 md:p-7";
                        return (
                            <li key={key}>
                                {href ? (
                                    href.startsWith("#") ? (
                                        <a href={href} className={cn(cls, "hover:bg-surface-strong")}>
                                            {body}
                                        </a>
                                    ) : (
                                        <Link href={href} className={cn(cls, "hover:bg-surface-strong")}>
                                            {body}
                                        </Link>
                                    )
                                ) : (
                                    <div className={cls}>{body}</div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </Container>

            {/* 4 · How it works: full-bleed tonal band with numbered steps */}
            <section aria-labelledby="steps" className="bg-surface">
                <Container className="flex flex-col gap-12 py-20 md:py-28">
                    <SectionHeader id="steps" eyebrow={t("banshabali_page.steps_eyebrow")} title={t("banshabali_page.steps_title")}/>
                    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {steps.map((s, i) => {
                            const Icon = STEP_ICONS[i] ?? Search;
                            return (
                                <li key={s.title} className="flex flex-col rounded-[1.75rem] bg-background p-6 md:p-7">
                                    <div className="flex items-center justify-between">
                                        <span className="text-h1 leading-none font-semibold text-primary/25" aria-hidden>
                                            {digits(i + 1)}
                                        </span>
                                        <Icon className="size-6 text-primary" strokeWidth={1.75} aria-hidden/>
                                    </div>
                                    <h3 className="mt-10 text-title">{s.title}</h3>
                                    <p className="mt-2 text-small text-muted-foreground">{s.body}</p>
                                </li>
                            );
                        })}
                    </ol>
                </Container>
            </section>

            {/* 5 · Downloads */}
            {downloads.length > 0 && (
                <Container className="flex scroll-mt-24 flex-col gap-10 pt-20 md:pt-28">
                    <div id="downloads" className="scroll-mt-28">
                        <SectionHeader title={t("banshabali_page.downloads_title")} description={t("banshabali_page.downloads_description")}/>
                    </div>
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {downloads.map((d, i) => (
                            <li key={d.id}>
                                <div className="flex h-full flex-col gap-6 rounded-[1.75rem] bg-surface p-6 md:p-7">
                                    <div className="flex items-start justify-between gap-4">
                                        <span className="grid size-12 place-items-center rounded-xl bg-icon text-primary">
                                            <FileText className="size-5" strokeWidth={1.75} aria-hidden/>
                                        </span>
                                        {i === 0 && <span className="rounded-full bg-primary px-3 py-1 text-meta leading-none font-semibold text-primary-foreground">{t("home.latest_version")}</span>}
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <h3 className="text-title">{d.title}</h3>
                                        <p className="text-meta text-muted-foreground">{[d.date, d.size].filter(Boolean).join(" · ")}</p>
                                        {d.description && <p className="mt-1 line-clamp-3 text-small text-muted-foreground">{d.description}</p>}
                                    </div>
                                    {/* Reading (new tab, every version switchable there) comes first; downloading is secondary. */}
                                    <div className="mt-auto flex flex-wrap items-center gap-1">
                                        <Link href={d.readHref} target="_blank" className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-small font-semibold text-background hover:bg-foreground/85">
                                            <BookOpen className="size-4" aria-hidden/> {t("banshabali_page.read")}
                                        </Link>
                                        <a href={d.href} className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-small font-semibold text-foreground hover:bg-background/60">
                                            <Download className="size-4" aria-hidden/> {t("banshabali_page.download")}
                                        </a>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Container>
            )}

            {/* 6 · FAQ (also emitted as FAQPage structured data above) */}
            <Container className="grid gap-x-16 gap-y-10 py-20 md:py-28 lg:grid-cols-12">
                <div className="flex flex-col gap-4 lg:col-span-4">
                    <h2 id="faq" className="text-h2">{t("banshabali_page.faq_title")}</h2>
                    <p className="text-muted-foreground">{t("banshabali_page.faq_description")}</p>
                    <Link href="/contact" className="inline-flex w-fit items-center gap-1.5 text-small font-semibold text-primary hover:underline hover:underline-offset-4">
                        {t("nav.contact")} <ArrowRight className="size-4" aria-hidden/>
                    </Link>
                </div>
                <div className="flex flex-col gap-3 lg:col-span-8">
                    {faq.map((f, i) => (
                        <details key={f.q} open={i === 0} className="group rounded-[1.5rem] bg-surface open:bg-surface-strong">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 p-6 text-title [&::-webkit-details-marker]:hidden">
                                {f.q}
                                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-background text-primary group-open:bg-primary group-open:text-primary-foreground">
                                    <Plus className="size-4 group-open:rotate-45" aria-hidden/>
                                </span>
                            </summary>
                            <p className="max-w-[62ch] px-6 pb-6 text-foreground/80">{f.a}</p>
                        </details>
                    ))}
                </div>
            </Container>

            {/* 7 · Closing call to action */}
            <Container className="pb-8">
                <section className="bg-brand flex flex-col gap-8 rounded-[2rem] p-8 text-white md:flex-row md:items-center md:justify-between md:p-14">
                    <div className="flex max-w-xl flex-col">
                        <h2 className="text-h2">{t("banshabali_page.cta_title")}</h2>
                        <p className="mt-3 text-lead text-white/80">{t("banshabali_page.cta_description")}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2.5">
                        <a href={BANSHABALI_URL} target="_blank" rel="noopener" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-body font-semibold text-(--brand-to) hover:bg-white/90">
                            <Network className="size-4" aria-hidden/> {t("home.open_digital_banshabali")}
                        </a>
                        {formHref && (
                            <Link href={formHref} className="inline-flex h-12 items-center gap-2 rounded-full bg-white/15 px-6 text-body font-semibold text-white hover:bg-white/25">
                                <UserPlus className="size-4" aria-hidden/> {t("home.banshabali_form")}
                            </Link>
                        )}
                    </div>
                </section>
            </Container>
        </>
    );
}
