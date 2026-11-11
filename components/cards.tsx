import Image from "next/image";
import {getTranslations} from "next-intl/server";
import {ArrowRight, ArrowUpRight, FileText, Images, Paperclip, UserRound} from "lucide-react";
import {Link} from "@/i18n/navigation";
import type {Locale} from "@/i18n/routing";
import type {AlbumSummary, Person, PostSummary} from "@/lib/content";
import {dateParts, formatDate} from "@/lib/dates";
import {cn} from "@/lib/utils";

export const POST_ROUTES = {news: "/news", notice: "/notices", article: "/articles"} as const;

/**
 * Flat accent tones (app/globals.css), in the order lists cycle through them
 * so neighbours never share a colour. Purple stays for the brand moments.
 */
export const TONES = ["tone-sky", "tone-marigold", "tone-jade", "tone-berry", "tone-leaf", "tone-vermilion"] as const;
export type Tone = (typeof TONES)[number];
export const toneAt = (i: number): Tone => TONES[i % TONES.length];

/**
 * Compact notice row: date tile + title. Built for scanning a list quickly.
 * The title leads; the date is a quiet tonal tile so it orders the list
 * without competing with what the notice is about.
 */
export async function NoticeRow({post, locale}: {post: PostSummary; locale: Locale}) {
    const t = await getTranslations("common");
    const d = dateParts(post.publishedAt, locale);
    return (
        <Link href={`${POST_ROUTES[post.postType]}/${post.slug}`} className="group flex items-start gap-4 py-3.5">
            <span className="flex w-15 shrink-0 flex-col items-center rounded-xl bg-surface py-2.5">
                <span className="text-h3 leading-none font-semibold text-primary">{d.day}</span>
                <span className="mt-1.5 text-meta leading-tight font-medium text-foreground/80">{d.month}</span>
                <span className="text-meta leading-tight text-muted-foreground">{d.year}</span>
            </span>
            <span className="flex min-w-0 flex-col gap-1 pt-1.5">
                <span className="line-clamp-2 text-body leading-[var(--lh-title)] font-semibold group-hover:text-primary group-hover:underline group-hover:underline-offset-4">{post.title}</span>
                {post.attachmentCount > 0 && (
                    <span className="flex items-center gap-1.5 text-meta text-muted-foreground">
                        <Paperclip className="size-3.5" aria-hidden/> {t("files", {count: post.attachmentCount})}
                    </span>
                )}
            </span>
        </Link>
    );
}

/*
 * Notice board. Flat: blocks of tone, no borders or shadows. The date is set
 * like a calendar page (a big day numeral over month and year), which makes
 * the board scannable at a glance and gives it its character.
 */

/** The newest notice: a large tonal card with the date as a calendar page. */
export async function NoticeFeature({post, locale}: {post: PostSummary; locale: Locale}) {
    const t = await getTranslations();
    const d = dateParts(post.publishedAt, locale);
    return (
        <Link href={`${POST_ROUTES[post.postType]}/${post.slug}`} className="group grid gap-6 rounded-[1.75rem] bg-primary-soft p-6 text-primary-soft-foreground hover:bg-primary-soft/70 sm:grid-cols-[1fr_auto] sm:gap-10 md:p-8">
            <div className="flex min-w-0 flex-col">
                <span className="w-fit rounded-full bg-primary px-3 py-1 text-meta leading-none font-semibold text-primary-foreground">{t("home.latest_notice")}</span>
                <h3 className="mt-5 line-clamp-3 text-h3 text-foreground group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{post.title}</h3>
                {post.excerpt && <p className="mt-3 line-clamp-2 text-small text-foreground/70">{post.excerpt}</p>}
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <span className="inline-flex items-center gap-1.5 text-small font-semibold text-primary">
                        {t("home.read_notice")} <ArrowRight className="size-4" aria-hidden/>
                    </span>
                    {post.attachmentCount > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-background/70 px-3 py-1 text-meta font-medium text-foreground/80">
                            <Paperclip className="size-3.5" aria-hidden/> {t("common.files", {count: post.attachmentCount})}
                        </span>
                    )}
                </div>
            </div>
            <time dateTime={post.publishedAt} className="order-first flex items-baseline gap-3 sm:order-none sm:flex-col sm:items-end sm:gap-1 sm:text-right">
                <span className="text-display leading-none text-primary">{d.day}</span>
                <span className="flex gap-1.5 text-small font-semibold sm:flex-col sm:gap-0">
                    <span>{d.month}</span>
                    <span className="font-medium opacity-70">{d.year}</span>
                </span>
            </time>
        </Link>
    );
}

/**
 * Older notices: a tonal tile, date on top, title anchored to the bottom.
 * With a `tone` the tile takes that accent's flat tint and a solid arrow dot.
 */
export async function NoticeTile({post, locale, tone}: {post: PostSummary; locale: Locale; tone?: Tone}) {
    const t = await getTranslations("common");
    const d = dateParts(post.publishedAt, locale);
    return (
        <Link
            href={`${POST_ROUTES[post.postType]}/${post.slug}`}
            className={cn("group flex h-full min-h-44 flex-col gap-6 rounded-2xl p-5", tone ? [tone, "bg-tone-soft hover:bg-tone-soft/70"] : "bg-surface hover:bg-surface-strong")}
        >
            <div className="flex items-start justify-between gap-4">
                <time dateTime={post.publishedAt} className="flex items-center gap-2.5">
                    <span className={cn("text-h2 leading-none font-semibold", tone ? "text-tone-ink" : "text-primary")}>{d.day}</span>
                    <span className="flex flex-col text-meta leading-tight">
                        <span className={cn("font-semibold", tone ? "text-tone-ink" : "text-foreground/80")}>{d.month}</span>
                        <span className={tone ? "text-tone-ink/75" : "text-muted-foreground"}>{d.year}</span>
                    </span>
                </time>
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", tone ? "bg-tone text-tone-fg" : "bg-background text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground")}>
                    <ArrowUpRight className="size-4" aria-hidden/>
                </span>
            </div>
            <div className="mt-auto flex flex-col gap-2">
                <h3 className={cn("line-clamp-3 text-body leading-(--lh-title) font-semibold", tone ? "group-hover:underline group-hover:underline-offset-4" : "group-hover:text-primary")}>{post.title}</h3>
                {post.attachmentCount > 0 && (
                    <span className={cn("flex items-center gap-1.5 text-meta", tone ? "text-tone-ink/80" : "text-muted-foreground")}>
                        <Paperclip className="size-3.5" aria-hidden/> {t("files", {count: post.attachmentCount})}
                    </span>
                )}
            </div>
        </Link>
    );
}

/** News / article card with image on top. Featured: larger image, h3 title, three lines of excerpt. */
export function PostCard({post, locale, featured = false}: {post: PostSummary; locale: Locale; featured?: boolean}) {
    return (
        <Link href={`${POST_ROUTES[post.postType]}/${post.slug}`} className={cn("group flex flex-col rounded-2xl", featured ? "gap-5" : "gap-4")}>
            <div className={cn("relative w-full overflow-hidden rounded-2xl bg-surface", featured ? "aspect-[16/10]" : "aspect-[3/2]")}>
                {post.mainImage?.url ? (
                    <Image src={post.mainImage.url} alt={post.mainImage.alt ?? ""} fill sizes={featured ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"} className="object-cover"/>
                ) : (
                    <div className="grid h-full place-items-center bg-icon text-primary/50">
                        <FileText className="size-10" aria-hidden/>
                    </div>
                )}
            </div>
            <div className={cn("flex flex-col", featured ? "gap-2.5" : "gap-1.5")}>
                <time dateTime={post.publishedAt} className="text-meta font-medium text-muted-foreground">
                    {formatDate(post.publishedAt, locale)}
                </time>
                <h3 className={cn("group-hover:text-primary", featured ? "text-h3" : "text-title")}>{post.title}</h3>
                {post.excerpt && <p className={cn("text-muted-foreground", featured ? "line-clamp-3 max-w-[62ch] text-body" : "line-clamp-2 text-small")}>{post.excerpt}</p>}
            </div>
        </Link>
    );
}

/**
 * Person tile: photo, name, role. The whole card opens the person's page (a
 * stretched link on the name); with `roleHref` the role is its own link, to
 * that post's history. With a `tone` the photo sits on a flat disc of that
 * accent, offset like a shadow, and the role takes its ink.
 */
export function PersonCard({person, role, roleHref, size = "md", tone}: {person: Person; role?: string | null; roleHref?: string; size?: "md" | "lg"; tone?: Tone}) {
    const disc = size === "lg" ? "size-36" : "size-28";
    const roleClass = cn("text-small font-medium", tone ? "text-tone-ink" : "text-primary");
    return (
        <div className={cn("group relative flex flex-col items-center gap-4 rounded-2xl px-2 py-4 text-center", tone)}>
            <span className={cn("relative block", disc)}>
                {tone && <span aria-hidden className="absolute inset-0 translate-x-2 translate-y-2 rounded-full bg-tone group-hover:translate-x-3 group-hover:translate-y-3"/>}
                <span className={cn("relative block overflow-hidden rounded-full", disc, tone ? "bg-tone-soft" : "bg-icon")}>
                    {person.photo?.url ? (
                        <Image src={person.photo.url} alt="" fill sizes={size === "lg" ? "144px" : "112px"} className="object-cover"/>
                    ) : (
                        <UserRound className={cn("absolute inset-0 m-auto size-1/2", tone ? "text-tone-ink/60" : "text-primary/50")} aria-hidden/>
                    )}
                </span>
            </span>
            <span className="flex flex-col items-center gap-0.5">
                <Link
                    href={`/people/${person.slug}`}
                    className={cn(
                        "font-semibold outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring",
                        tone ? "group-hover:underline group-hover:underline-offset-4" : "group-hover:text-primary",
                        size === "lg" ? "text-title" : "text-body leading-[var(--lh-title)]",
                    )}
                >
                    {person.name}
                </Link>
                {role &&
                    (roleHref ? (
                        <Link href={roleHref} className={cn(roleClass, "relative z-10 rounded-full px-2 underline-offset-4 hover:underline")}>
                            {role}
                        </Link>
                    ) : (
                        <span className={roleClass}>{role}</span>
                    ))}
            </span>
        </div>
    );
}

export async function AlbumCard({album}: {album: AlbumSummary}) {
    const t = await getTranslations("gallery");
    return (
        <Link href={`/gallery/${album.slug}`} className="group flex flex-col gap-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
                {album.cover?.url && <Image src={album.cover.url} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover group-hover:opacity-90"/>}
            </div>
            <div className="flex flex-col gap-1">
                <h3 className="text-title group-hover:text-primary">{album.title}</h3>
                <p className="flex items-center gap-1.5 text-meta text-muted-foreground">
                    <Images className="size-4" aria-hidden/> {t("photos", {count: album.photoCount})}
                </p>
            </div>
        </Link>
    );
}
