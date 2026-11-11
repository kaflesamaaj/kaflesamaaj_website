import Image from "next/image";
import {getTranslations} from "next-intl/server";
import {ArrowRight, BookOpen, ChevronRight, FileText, Heart, Images, Network, Phone, Quote, Users, UsersRound} from "lucide-react";
import {Link} from "@/i18n/navigation";
import type {Locale} from "@/i18n/routing";
import {BANSHABALI_PAGE, BANSHABALI_URL} from "@/lib/navigation";
import {cn} from "@/lib/utils";
import {BanshawaliBook} from "@/components/banshawali-book";
import type {BanshawaliVersion, Committee, Page, PostSummary, Publication, Settings} from "@/lib/content";
import {formatDate} from "@/lib/dates";
import {BanshawaliDownloads, type DownloadVersion} from "@/components/home/banshawali-downloads";
import {Container, SectionHeader, ViewAllLink} from "@/components/page-shell";
import {NoticeFeature, NoticeTile, PersonCard, POST_ROUTES, toneAt} from "@/components/cards";
import {NewsHero, type NewsSlide} from "@/components/home/news-hero";
import {BankCard} from "@/components/bank-card";
import {postHref} from "@/components/people";

/*
 * Landing page, top to bottom:
 *   full-screen news hero → Banshabali feature (the main call to action,
 *   right under the fold) → notices + quick actions → about (editorial
 *   split) → committee → photos → donate.
 * Each post appears once: notices shown in the hero are left off the board.
 * Static (code): section copy, quick actions, decoration. From the CMS:
 * posts, about/president text, committee, publications, gallery, bank details.
 * Backgrounds are only used where they carry meaning (hero photo, quick-action
 * panel, Banshabali, Donate); everything else sits on the page colour.
 *
 * Type follows the scale in app/globals.css: h1 (the Banshabali feature) →
 * h2 (hero slide titles and every other section) → h3/title (long slide
 * titles, cards and panels) → lead → body → small/meta.
 */

const KIND_KEY = {news: "nav.news", notice: "nav.notices", article: "nav.articles"} as const;

/**
 * Full-screen showcase of the latest posts that have a photo (news first in
 * practice, but notices and articles qualify too). The interactive part and
 * the image-derived gradient live in the client component.
 */
export async function LatestHero({posts, locale}: {posts: PostSummary[]; locale: Locale}) {
    const t = await getTranslations();
    const slides: NewsSlide[] = posts
        .filter((p) => p.mainImage?.url)
        .map((p) => ({
            href: `${POST_ROUTES[p.postType]}/${p.slug}`,
            title: p.title,
            excerpt: p.excerpt,
            date: formatDate(p.publishedAt, locale),
            dateTime: p.publishedAt,
            kind: t(KIND_KEY[p.postType]),
            image: {url: p.mainImage!.url, alt: p.mainImage!.alt, lqip: p.mainImage!.lqip},
        }));
    return (
        <>
            {/* The page's h1: the hero shows posts, so the site name is given to assistive tech and search engines here */}
            <h1 className="sr-only">{t("metadata.title")}</h1>
            <NewsHero slides={slides} viewAllHref="/news" viewAllLabel={t("home.view_all_news")}/>
        </>
    );
}

/** Each destination keeps its own flat colour, so the panel reads at a glance. */
const QUICK = [
    {key: "committees", href: "/committees", icon: Users, tone: "tone-sky"},
    {key: "members", href: "/members", icon: UsersRound, tone: "tone-jade"},
    {key: "publications", href: "/publications", icon: BookOpen, tone: "tone-marigold"},
    {key: "gallery", href: "/gallery", icon: Images, tone: "tone-berry"},
    {key: "contact", href: "/contact", icon: Phone, tone: "tone-leaf"},
    {key: "donate", href: "/donate", icon: Heart, tone: "tone-vermilion"},
] as const;

/**
 * A short run of flat colour bars, after the five colours of the prayer flags
 * (blue, white → marigold here so it shows on white, red, green, yellow).
 */
function FlagStrip({className}: {className?: string}) {
    return (
        <span aria-hidden className={cn("flex gap-1.5", className)}>
            {["bg-(--sky)", "bg-(--marigold)", "bg-(--vermilion)", "bg-(--leaf)", "bg-(--berry)"].map((c) => (
                <span key={c} className={cn("h-1.5 w-7 rounded-full", c)}/>
            ))}
        </span>
    );
}

/** Two columns: the notice board, and a panel of the most used destinations. */
export async function NoticesAndActions({notices, locale}: {notices: PostSummary[]; locale: Locale}) {
    const t = await getTranslations();
    return (
        <Container className="grid items-start gap-16 py-20 md:py-28 lg:grid-cols-12 lg:gap-x-16">
            <section aria-labelledby="notices" className="flex flex-col gap-8 lg:col-span-7">
                <SectionHeader id="notices" title={t("home.latest_notices")} action={<ViewAllLink href="/notices">{t("home.view_all_notices")}</ViewAllLink>}/>
                {notices.length > 0 ? (
                    <div className="flex flex-col gap-3">
                        <NoticeFeature post={notices[0]} locale={locale}/>
                        {notices.length > 1 && (
                            <ul className="grid gap-3 sm:grid-cols-2">
                                {notices.slice(1, 5).map((n, i) => (
                                    <li key={n.slug}>
                                        <NoticeTile post={n} locale={locale} tone={toneAt(i)}/>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ) : (
                    <p className="text-muted-foreground">{t("posts.empty")}</p>
                )}
            </section>

            <nav aria-labelledby="quick-actions" className="rounded-[1.75rem] bg-surface p-5 md:p-7 lg:sticky lg:top-24 lg:col-span-5">
                <h2 id="quick-actions" className="px-3 text-h3">{t("home.quick_actions")}</h2>
                <ul className="mt-4 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
                    {QUICK.map(({key, href, icon: Icon, tone}) => (
                        <li key={key}>
                            <Link href={href} className={cn("group flex items-center gap-4 rounded-2xl p-3 hover:bg-background", tone)}>
                                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-tone-soft text-tone-ink group-hover:bg-tone group-hover:text-tone-fg">
                                    <Icon className="size-5" strokeWidth={1.75} aria-hidden/>
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col">
                                    <span className="text-body leading-(--lh-title) font-semibold group-hover:text-tone-ink">{t(`nav.${key}`)}</span>
                                    <span className="text-small text-muted-foreground">{t(`home.quick_desc.${key}`)}</span>
                                </span>
                                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden/>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </Container>
    );
}


/**
 * Editorial split. The section title and its link hold a narrow left column;
 * the excerpt runs across the wide column at h3 size but regular weight, so
 * it reads as a statement without out-ranking the bold title. The
 * President's message, when there is one, follows as a quieter tonal card.
 */
export async function AboutSection({about, message}: {about: Page | null; message: Page | null}) {
    const t = await getTranslations();
    if (!about && !message) return null;
    return (
        <Container className="py-20 md:py-28">
            <section aria-labelledby="about" className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
                <div className="flex flex-col gap-6 lg:col-span-4">
                    <div className="flex flex-col gap-5">
                        <FlagStrip/>
                        <h2 id="about" className="text-h2">{t("home.about_title")}</h2>
                    </div>
                    {about && (
                        <Link href="/about" className="hidden w-fit items-center gap-1.5 text-small font-semibold text-primary hover:underline hover:underline-offset-4 lg:inline-flex">
                            {t("common.read_more")} <ArrowRight className="size-4" aria-hidden/>
                        </Link>
                    )}
                </div>
                <div className="flex flex-col gap-10 lg:col-span-8 lg:pt-1.5">
                    {about && (
                        <div className="flex flex-col gap-6">
                            <p className="line-clamp-6 max-w-[48ch] text-h3 leading-[calc(var(--lh-h3)+0.12)] font-normal text-foreground/80">{about.excerpt}</p>
                            <Link href="/about" className="inline-flex w-fit items-center gap-1.5 text-small font-semibold text-primary hover:underline hover:underline-offset-4 lg:hidden">
                                {t("common.read_more")} <ArrowRight className="size-4" aria-hidden/>
                            </Link>
                        </div>
                    )}
                    {message && (
                        <figure className="tone-marigold flex max-w-2xl flex-col rounded-3xl bg-tone-soft p-7 md:p-9">
                            <span className="grid size-12 place-items-center rounded-full bg-tone text-tone-fg">
                                <Quote className="size-5" strokeWidth={2} aria-hidden/>
                            </span>
                            <figcaption className="eyebrow mt-5 text-tone-ink!">{t("home.president_message")}</figcaption>
                            <blockquote className="mt-3 line-clamp-6 text-foreground/85">{message.excerpt}</blockquote>
                            {message.signature && <p className="mt-6 text-small font-semibold text-tone-ink">— {message.signature}</p>}
                        </figure>
                    )}
                </div>
            </section>
        </Container>
    );
}

/** Sanity serves a file as a download (with its original name) when "?dl=" is added. */
const asDownload = (url: string) => `${url}?dl=`;

function fileSize(bytes: number | null | undefined, locale: Locale) {
    if (!bytes) return undefined;
    return `${new Intl.NumberFormat(locale === "ne" ? "ne-NP" : "en-GB", {maximumFractionDigits: 0}).format(bytes / 1e6)} MB`;
}

/** Every downloadable Banshabali, newest first: CMS versions, or the PDF in Publications before any exist. */
export function banshabaliDownloads(versions: BanshawaliVersion[], pdf: Publication | undefined, locale: Locale): DownloadVersion[] {
    if (versions.length) {
        return versions.map((v) => ({id: v.id, title: v.title, description: v.description, date: formatDate(v.publishedAt, locale), size: fileSize(v.size, locale), href: asDownload(v.fileUrl)}));
    }
    return pdf ? [{id: pdf.slug, title: pdf.title, description: pdf.description, date: formatDate(pdf.publishedAt, locale), href: pdf.fileUrl}] : [];
}

/**
 * The Banshabali band. On the home page it is a section (h2) under the news
 * hero, with a link to the Digital Banshabali page. On that page it is the
 * hero itself (h1), so it clears the fixed header and carries the page's copy.
 */
export async function BanshabaliSection({versions, pdf, formHref, locale, variant = "home"}: {versions: BanshawaliVersion[]; pdf?: Publication; formHref?: string; locale: Locale; variant?: "home" | "page"}) {
    const t = await getTranslations();
    const downloads = banshabaliDownloads(versions, pdf, locale);
    const isPage = variant === "page";
    const Heading = isPage ? "h1" : "h2";
    const secondary = "inline-flex h-12 items-center gap-2 rounded-full px-5 text-small font-semibold text-foreground hover:bg-background/60";
    return (
        // Full-bleed band: under the home hero it butts straight onto it; the content keeps to the page grid.
        <section aria-labelledby="banshabali" className="bg-tint overflow-hidden">
            <Container className={cn("grid items-center gap-10 lg:grid-cols-12 lg:gap-14", isPage ? "pt-24 pb-14 md:pt-32 md:pb-20" : "py-14 md:py-20")}>
                <div className="flex flex-col lg:col-span-5">
                    <BanshawaliBook spine={t("home.banshabali_title")} href={downloads[0]?.href} label={t("home.download_banshabali")} className="-mt-3 -ml-7"/>
                    {isPage && <p className="eyebrow mt-4">{t("banshabali_page.eyebrow")}</p>}
                    <Heading id="banshabali" className={cn("text-h1", isPage ? "mt-3" : "mt-4")}>{isPage ? t("banshabali_page.title") : t("home.banshabali_title")}</Heading>
                    <p className="mt-4 max-w-md text-lead text-foreground/75">{isPage ? t("banshabali_page.lead") : t("home.banshabali_description")}</p>
                    <div className="mt-8 flex flex-wrap gap-2">
                        <a href={BANSHABALI_URL} target="_blank" rel="noopener" className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-small font-semibold text-background hover:bg-foreground/85">
                            <Network className="size-4" aria-hidden/> {t("home.open_digital_banshabali")}
                        </a>
                        <BanshawaliDownloads versions={downloads}/>
                        {formHref && (
                            <Link href={formHref} className={secondary}>
                                <FileText className="size-4" aria-hidden/> {t("home.banshabali_form")}
                            </Link>
                        )}
                    </div>
                    {!isPage && (
                        <Link href={BANSHABALI_PAGE} className="mt-6 inline-flex w-fit items-center gap-1.5 text-small font-semibold text-primary hover:underline hover:underline-offset-4">
                            {t("home.banshabali_learn_more")} <ArrowRight className="size-4" aria-hidden/>
                        </Link>
                    )}
                </div>
                <div className="lg:col-span-7">
                    {/* tree-dark.webp: same screenshot with inverted lightness and a transparent background */}
                    <Image src="/assets/banshabali/tree.webp" alt={isPage ? t("banshabali_page.tree_alt") : ""} width={1708} height={1000} priority={isPage} sizes="(min-width: 1024px) 55vw, 100vw" className="h-auto w-full mix-blend-multiply dark:hidden"/>
                    <Image src="/assets/banshabali/tree-dark.webp" alt={isPage ? t("banshabali_page.tree_alt") : ""} width={1708} height={1000} sizes="(min-width: 1024px) 55vw, 100vw" className="hidden h-auto w-full dark:block"/>
                </div>
            </Container>
        </section>
    );
}

export async function CommitteeSection({committee, count = 5}: {committee: Committee | null; count?: number}) {
    const t = await getTranslations("home");
    if (!committee?.members.length) return null;
    return (
        <Container className="flex flex-col gap-10 py-20 md:py-28">
            <SectionHeader title={committee.title} action={<ViewAllLink href={`/committees/${committee.slug}`}>{t("view_committee")}</ViewAllLink>}/>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {committee.members.slice(0, count).map((m, i) => (
                    <li key={m.person.slug}>
                        <PersonCard person={m.person} role={m.role} roleHref={postHref(m.postSlug, m.committeeSlug)} tone={toneAt(i)}/>
                    </li>
                ))}
            </ul>
        </Container>
    );
}

export async function DonateBand({settings}: {settings: Settings}) {
    const t = await getTranslations();
    return (
        <Container className="pt-4 pb-8">
            {/*
              Flat vermilion band: the pitch on the left, the same bank card as
              the Donate page on the right (full details + copy), with marigold
              and berry discs breaking out of the corners as decoration.
            */}
            <section aria-labelledby="donate" className="tone-vermilion relative isolate grid items-center gap-8 overflow-hidden rounded-4xl bg-tone p-6 text-tone-fg md:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
                <span aria-hidden className="absolute -top-10 -right-10 -z-10 size-20 rounded-full bg-(--marigold) md:-top-20 md:-right-20 md:size-56"/>
                <span aria-hidden className="absolute -bottom-20 left-1/3 -z-10 hidden size-40 rounded-full bg-(--berry) lg:block"/>
                <div className="flex flex-col lg:col-span-5">
                    <h2 id="donate" className="text-h2">{t("home.donate_title")}</h2>
                    <p className="mt-3 text-lead opacity-85">{t("home.donate_description")}</p>
                    <Link href="/donate" className="mt-8 inline-flex h-12 w-fit items-center gap-2 rounded-full bg-background px-6 text-body font-semibold text-tone-ink hover:bg-tone-soft">
                        <Heart className="size-4" aria-hidden/> {t("nav.donate")}
                    </Link>
                </div>
                <BankCard bank={settings.bank} id="donate-bank" className="lg:col-span-7"/>
            </section>
        </Container>
    );
}
