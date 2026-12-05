import Image from "next/image";
import {getTranslations} from "next-intl/server";
import {ArrowRight, Download, Heart, Network, Quote} from "lucide-react";
import {Link} from "@/i18n/navigation";
import type {Locale} from "@/i18n/routing";
import {BANSHABALI_PAGE, BANSHABALI_URL} from "@/lib/navigation";
import {cn} from "@/lib/utils";
import {BanshawaliBook} from "@/components/banshawali-book";
import type {BanshawaliVersion, Committee, FamilyFeedData, Page, PostSummary, Publication, Settings} from "@/lib/content";
import {formatDate, formatYear} from "@/lib/dates";
import {viewablePdfUrl} from "@/lib/pdf-url";
import {Container, SectionHeader, ViewAllLink} from "@/components/page-shell";
import {NoticeFeature, NoticeTile, PersonCard, POST_ROUTES} from "@/components/cards";
import {NewsHero, type NewsSlide} from "@/components/home/news-hero";
import {FamilyFeed} from "@/components/home/family-feed";
import {BankCard} from "@/components/bank-card";
import {postHref} from "@/components/people";

/*
 * Landing page, top to bottom:
 *   full-screen news hero → Banshabali feature (the main call to action,
 *   right under the fold) → notices + family feed → about (editorial
 *   split) → committee → photos → donate.
 * Each post appears once: notices shown in the hero are left off the board.
 * Static (code): section copy, decoration. From the CMS: posts, about/
 * president text, committee, publications, gallery, bank details. From the
 * Banshabali API: the family feed (deaths and births).
 * Backgrounds are only used where they carry meaning (hero photo, family
 * feed panel, Banshabali, Donate); everything else sits on the page colour.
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

/** Two columns: the notice board, and the family feed (condolences and congratulations). */
export async function NoticesAndFamilyFeed({notices, family, locale}: {notices: PostSummary[]; family: FamilyFeedData; locale: Locale}) {
    const t = await getTranslations();
    // No births or deaths to show: the notice board takes the full width instead of leaving a blank column.
    const hasFamily = family.items.length > 0;
    return (
        <Container className="grid items-start gap-16 py-20 md:py-28 lg:grid-cols-12 lg:gap-x-16">
            <section aria-labelledby="notices" className={`flex flex-col gap-8 ${hasFamily ? "lg:col-span-7" : "lg:col-span-12"}`}>
                <SectionHeader id="notices" title={t("home.latest_notices")} action={<ViewAllLink href="/notices">{t("home.view_all_notices")}</ViewAllLink>}/>
                {notices.length > 0 ? (
                    <div className="flex flex-col gap-3">
                        <NoticeFeature post={notices[0]} locale={locale}/>
                        {notices.length > 1 && (
                            <ul className={`grid gap-3 sm:grid-cols-2 ${hasFamily ? "" : "lg:grid-cols-4"}`}>
                                {notices.slice(1, 5).map((n) => (
                                    <li key={n.slug}>
                                        <NoticeTile post={n} locale={locale}/>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ) : (
                    <p className="text-muted-foreground">{t("posts.empty")}</p>
                )}
            </section>

            {hasFamily && <FamilyFeed data={family} locale={locale}/>}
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

export interface DownloadVersion {
    id: string;
    title: string;
    description?: string | null;
    /** Already formatted for the current locale. */
    date: string;
    year: string;
    size?: string;
    /** Download link (secondary action). */
    href: string;
    /** What the reader loads. */
    file: string;
    /** The reader, opened on this version. */
    readHref: string;
}

const readHref = (id: string) => `${BANSHABALI_PAGE}/read?v=${encodeURIComponent(id)}`;

/** Every Banshabali PDF, newest first: CMS versions, or the PDF in Publications before any exist. */
export function banshabaliDownloads(versions: BanshawaliVersion[], pdf: Publication | undefined, locale: Locale): DownloadVersion[] {
    if (versions.length) {
        return versions.map((v) => ({id: v.id, title: v.title, description: v.description, date: formatDate(v.publishedAt, locale), year: formatYear(v.publishedAt, locale), size: fileSize(v.size, locale), href: asDownload(v.fileUrl), file: viewablePdfUrl(v.fileUrl), readHref: readHref(v.id)}));
    }
    return pdf ? [{id: pdf.slug, title: pdf.title, description: pdf.description, date: formatDate(pdf.publishedAt, locale), year: formatYear(pdf.publishedAt, locale), href: pdf.fileUrl, file: viewablePdfUrl(pdf.fileUrl), readHref: readHref(pdf.slug)}] : [];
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
    const secondary = "inline-flex h-11 items-center rounded-full px-4 text-small font-semibold text-foreground hover:bg-background/60";
    const imageAlt = isPage ? t("banshabali_page.tree_alt") : "";
    return (
        // Full-bleed band: under the home hero it butts straight onto it; the content keeps to the page grid.
        <section aria-labelledby="banshabali" className="bg-tint relative isolate overflow-hidden">
            {/* Clicks pass through the empty right half to the tree link behind it. */}
            <Container className={cn("pointer-events-none flex flex-col", isPage ? "pt-24 pb-10 md:pt-32 lg:pb-44" : "py-14 md:py-20")}>
                <div className="pointer-events-auto flex flex-col lg:max-w-xl">
                    <BanshawaliBook spine={t("home.banshabali_title")} href={downloads[0]?.readHref} label={t("home.read_banshabali")} className="-mt-3 -ml-7"/>
                    {isPage && <p className="eyebrow mt-4">{t("banshabali_page.eyebrow")}</p>}
                    <Heading id="banshabali" className={cn("text-h1", isPage ? "mt-3" : "mt-4")}>{isPage ? t("banshabali_page.title") : t("home.banshabali_title")}</Heading>
                    <p className="mt-4 max-w-md text-lead text-foreground/75">{isPage ? t("banshabali_page.lead") : t("home.banshabali_description")}</p>

                    <a href={BANSHABALI_URL} target="_blank" rel="noopener" className="mt-8 inline-flex h-12 w-fit items-center gap-2 rounded-full bg-foreground px-6 text-small font-semibold text-background hover:bg-foreground/85">
                        <Network className="size-4" aria-hidden/> {t("home.open_digital_banshabali")}
                    </a>

                    {downloads.length > 0 && (
                        <ul id="downloads" aria-label={t("banshabali_page.downloads_title")} className="mt-8 grid scroll-mt-28 gap-3 sm:grid-cols-2">
                            {downloads.map((d) => (
                                // The whole card opens the reader (new tab) via the title's stretched link; download sits above it.
                                <li key={d.id} className="relative flex flex-col gap-6 rounded-2xl bg-background/70 p-5 shadow-sm hover:bg-background hover:shadow-md motion-safe:transition-[background-color,box-shadow]">
                                    <div className="flex flex-col gap-2">
                                        <Link href={d.readHref} target="_blank" title={d.title} className="text-h2 font-extrabold after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring">
                                            {d.year ? t("banshabali_page.version", {year: d.year}) : d.title}
                                        </Link>
                                        {d.size && <p className="text-meta text-muted-foreground">{d.size}</p>}
                                    </div>
                                    {/* Left-aligned so the label grows into free space without reflowing the card. */}
                                    <a href={d.href} className={cn(expandable, "relative mt-auto w-fit bg-surface text-foreground hover:bg-surface-strong")}>
                                        <Download className="size-4 shrink-0" aria-hidden/>
                                        <span className={expandableLabel}>{t("banshabali_page.download")}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}

                    {formHref && (
                        <Link href={formHref} className={cn(secondary, "mt-6 -ml-4 w-fit")}>
                            {t("home.banshabali_form")}
                        </Link>
                    )}
                    {!isPage && (
                        <Link href={BANSHABALI_PAGE} className="mt-4 inline-flex w-fit items-center gap-1.5 text-small font-semibold text-primary hover:underline hover:underline-offset-4">
                            {t("home.banshabali_learn_more")} <ArrowRight className="size-4" aria-hidden/>
                        </Link>
                    )}
                </div>
            </Container>
            {/* The tree fills the band's right side, fading into the copy (below it on small screens); it opens the profile it shows. On the page it starts below the fixed header. */}
            <a
                href={TREE_PROFILE_URL}
                target="_blank"
                rel="noopener"
                aria-label={t("home.open_tree_profile")}
                className={cn(
                    "relative -z-10 block h-80 [mask-image:linear-gradient(to_bottom,transparent,black_40%)] sm:h-[28rem] lg:absolute lg:right-0 lg:bottom-0 lg:h-auto lg:w-[58%] lg:[mask-image:linear-gradient(to_left,black_45%,transparent)]",
                    isPage ? "lg:top-24" : "lg:top-0",
                )}
            >
                {/* tree-dark.webp: same screenshot with inverted lightness and a transparent background */}
                <Image src="/assets/banshabali/tree.webp" alt={imageAlt} fill priority={isPage} sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover object-left-top mix-blend-multiply dark:hidden"/>
                <Image src="/assets/banshabali/tree-dark.webp" alt={imageAlt} fill sizes="(min-width: 1024px) 58vw, 100vw" className="hidden object-cover object-left-top dark:block"/>
            </a>
        </section>
    );
}

/** The person highlighted in the tree screenshot (public/assets/banshabali/tree.webp). */
const TREE_PROFILE_URL = `${BANSHABALI_URL}/ne/person/detail/152`;

/* Icon-only action whose label slides out on hover or keyboard focus (the label stays in the accessible name). */
const expandable = "group/action inline-flex h-10 items-center rounded-full px-3 text-small font-semibold";
const expandableLabel = "max-w-0 overflow-hidden whitespace-nowrap opacity-0 group-hover/action:ml-2 group-hover/action:max-w-40 group-hover/action:opacity-100 group-focus-visible/action:ml-2 group-focus-visible/action:max-w-40 group-focus-visible/action:opacity-100 motion-safe:transition-all motion-safe:duration-300";

export async function CommitteeSection({committee, count = 5}: {committee: Committee | null; count?: number}) {
    const t = await getTranslations("home");
    if (!committee?.members.length) return null;
    return (
        <Container className="flex flex-col gap-10 py-20 md:py-28">
            <SectionHeader title={committee.title} action={<ViewAllLink href={`/committees/${committee.slug}`}>{t("view_committee")}</ViewAllLink>}/>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {committee.members.slice(0, count).map((m) => (
                    <li key={m.person.slug}>
                        <PersonCard person={m.person} role={m.role} roleHref={postHref(m.postSlug, m.committeeSlug)}/>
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
