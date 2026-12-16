import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {ArrowRight, ArrowUpRight, CalendarDays, Mail, Phone, Users} from "lucide-react";
import type {Locale} from "@/i18n/routing";
import {Link} from "@/i18n/navigation";
import {getAllSlugs, getBanshabaliToday, getPerson, getRoster, getSeatHistory, type Role, type RosterStatus} from "@/lib/content";
import {nepaliDigits} from "@/lib/digits";
import {pageMetadata} from "@/lib/seo";
import {cn} from "@/lib/utils";
import {Container, PageHeader} from "@/components/page-shell";
import {formatTenure, HolderEntry, PersonAvatar, postHref, type TenureText, Timeline, Marker} from "@/components/people";
import {RosterBrowser} from "@/components/roster-browser";

type Props = {params: Promise<{locale: Locale; slug: string}>; searchParams: Promise<{status?: string; q?: string}>};

export async function generateStaticParams() {
    return (await getAllSlugs()).people.map((p) => ({slug: p.slug}));
}

const headline = (r?: Role) => (r ? [r.title, r.committee].filter(Boolean).join(", ") : undefined);
const seatKey = (r: Role) => `${r.committeeSlug}:${r.postSlug}`;
const LEGACY_POSTS = new Set(["founder", "life-member"]);

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale, slug} = await params;
    const p = await getPerson(decodeURIComponent(slug), locale);
    if (!p) return {};
    return pageMetadata({locale, path: `/people/${slug}`, title: p.name, description: headline(p.roles[0]), image: p.photo?.url});
}

/**
 * A person's page. Everything about them comes from the Kafle Banshabali
 * (name, photo, posts with tenure and handovers); the bio and public contact
 * are optional website extras from Sanity. The primary action is the full
 * profile in the Banshabali. Flat surfaces, no borders.
 */
export default async function Page({params, searchParams}: Props) {
    const {locale, slug} = await params;
    const {status: rawStatus, q} = await searchParams;
    const rosterStatus: RosterStatus = rawStatus === "past" ? "past" : "current";
    setRequestLocale(locale);
    const p = await getPerson(decodeURIComponent(slug), locale);
    if (!p) notFound();
    // The roster at the bottom: everyone else, so moving between people needs no trip back.
    const [t, roster, today] = await Promise.all([getTranslations(), getRoster(locale, rosterStatus), getBanshabaliToday()]);
    const year = today ? (locale === "ne" ? nepaliDigits(today.bsYear) : today.bsYear) : "";
    const tenureText: TenureText = (key, values) => t(`committees.${key}`, values);

    // API order: current first, then upcoming, then former (most recent first).
    const current = p.roles.filter((r) => r.status !== "past");
    // Founder and lifetime member are ticks in Banshabali; other posts outside any committee read as badges too.
    // shortcut: the old founder / life-member posts are skipped by slug; drop the filter once they are deleted in Banshabali.
    const badges = [
        ...(p.isFounder ? [{key: "founder", label: t("members.founder"), href: "/founders"}] : []),
        ...(p.isLifetimeMember ? [{key: "lifetime", label: t("members.lifetime_member"), href: "/members"}] : []),
        ...[...new Map(current.filter((r) => !r.committeeSlug && !LEGACY_POSTS.has(r.postSlug)).map((r) => [r.postSlug, r])).values()]
            .map((r) => ({key: r.postSlug, label: r.title, href: postHref(r.postSlug)})),
    ];
    const committeePosts = current.filter((r) => r.committeeSlug);

    // A limited seat (अध्यक्ष, महासचिव …) gets its whole history: the holder now and every predecessor.
    const seats = [...new Map(p.roles.filter((r) => r.committeeSlug && r.maxHolders).map((r) => [seatKey(r), r])).values()];
    const histories = await Promise.all(seats.map(async (r) => ({seat: r, holders: await getSeatHistory(r.committeeSlug!, r.postSlug, locale)})));
    // The person's own history: every finished post, latest first (API order), seat histories or not.
    const former = p.roles.filter((r) => r.status === "past" && !LEGACY_POSTS.has(r.postSlug));

    const home = committeePosts[0] ?? p.roles.find((r) => r.committeeSlug);
    const parent = home
        ? {label: home.committee ?? t("nav.committees"), href: `/committees/${home.committeeSlug}`}
        : p.isFounder
          ? {label: t("nav.founders"), href: "/founders"}
          : {label: t("nav.members"), href: "/members"};

    // The Banshabali instance this person lives in (its home page), for the source note.
    const banshabaliHome = new URL(p.profileUrl).origin;

    return (
        <>
            <PageHeader title={p.isDeceased ? `${t("members.late")} ${p.name}` : p.name} description={headline(committeePosts[0] ?? current[0])} crumbs={[parent, {label: p.name}]}>
                {badges.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                        {badges.map((b) => (
                            <li key={b.key}>
                                <Link href={b.href} className="inline-flex rounded-full bg-primary-soft px-3.5 py-1 text-small font-semibold text-primary-soft-foreground transition-colors hover:bg-primary hover:text-primary-foreground">
                                    {b.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </PageHeader>

            <Container className="grid items-start gap-10 py-10 md:py-14 lg:grid-cols-12 lg:gap-14">
                {/* Profile card */}
                {/* Profile card: flat, no background. Photo, name, ID, contact; the action last, the source note under it. */}
                <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:col-span-4">
                    <PersonAvatar person={p} priority sizes="(min-width: 1024px) 380px, 100vw" className={cn("w-full rounded-3xl", p.photo ? "aspect-4/5" : "aspect-3/2")}/>

                    <div className="flex flex-col gap-2">
                        <p className="text-h3">{p.isDeceased ? `${t("members.late")} ${p.name}` : p.name}</p>
                        <p className="flex items-baseline gap-2 text-small text-muted-foreground">
                            {t("members.banshabali_id")}
                            <span className="font-mono text-foreground tabular-nums">#{p.slug}</span>
                        </p>
                    </div>

                    {(p.phone || p.email) && (
                        <div className="flex flex-col gap-2">
                            {p.phone && (
                                <a href={`tel:${p.phone}`} className="inline-flex w-fit items-center gap-2 text-small font-medium hover:text-primary">
                                    <Phone className="size-4 text-muted-foreground" aria-hidden/> {p.phone}
                                </a>
                            )}
                            {p.email && (
                                <a href={`mailto:${p.email}`} className="inline-flex w-fit items-center gap-2 text-small font-medium break-all hover:text-primary">
                                    <Mail className="size-4 text-muted-foreground" aria-hidden/> {p.email}
                                </a>
                            )}
                        </div>
                    )}

                    <div className="flex flex-col gap-3">
                        <a
                            href={p.profileUrl}
                            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold whitespace-nowrap text-primary-foreground transition-[background-color,transform] hover:bg-primary/90 active:scale-[0.98]"
                        >
                            {t("members.banshabali_cta")} <ArrowUpRight className="size-5" aria-hidden/>
                        </a>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                            {t.rich("members.banshabali_note", {
                                link: (chunks) => (
                                    <a href={banshabaliHome} className="font-medium text-primary hover:underline hover:underline-offset-2">
                                        {chunks}
                                    </a>
                                ),
                            })}
                        </p>
                    </div>
                </aside>

                <div className="flex flex-col gap-14 lg:col-span-8">
                    {/* Current posts */}
                    {committeePosts.length > 0 && (
                        <section aria-labelledby="current" className="flex flex-col gap-5">
                            <h2 id="current" className="text-h3">
                                {t("members.current_posts")}
                            </h2>
                            <ul className="grid gap-3 sm:grid-cols-2">
                                {committeePosts.map((r) => (
                                    <li key={r.id} className={cn("flex flex-col gap-4 rounded-2xl p-5", r.isLeadership ? "bg-primary-soft" : "bg-surface")}>
                                        <div className="flex items-start justify-between gap-3">
                                            <Link href={postHref(r.postSlug, r.committeeSlug)} className="text-h3 hover:text-primary hover:underline hover:underline-offset-4">
                                                {r.title}
                                            </Link>
                                            {r.status === "upcoming" && <span className="shrink-0 rounded-full bg-background px-2.5 py-0.5 text-meta font-medium">{r.statusLabel}</span>}
                                        </div>
                                        <Link href={`/committees/${r.committeeSlug}`} className="group inline-flex w-fit items-center gap-2 font-medium hover:text-primary">
                                            <Users className="size-4 text-muted-foreground group-hover:text-primary" aria-hidden/> {r.committee}
                                        </Link>
                                        {formatTenure(r.tenure, tenureText) && (
                                            <p className="inline-flex items-center gap-2 text-small text-muted-foreground">
                                                <CalendarDays className="size-4" aria-hidden/> {formatTenure(r.tenure, tenureText)}
                                            </p>
                                        )}
                                        {r.remarks && <p className="text-small text-muted-foreground">{r.remarks}</p>}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Post history: who held each limited seat, this person included */}
                    {histories
                        .filter((h) => h.holders.length > 1)
                        .map(({seat, holders}) => (
                            <section key={seatKey(seat)} aria-labelledby={`history-${seat.id}`} className="flex flex-col gap-5">
                                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                                    <div className="flex flex-col gap-1">
                                        <h2 id={`history-${seat.id}`} className="text-h3">
                                            {t("members.post_history")}
                                        </h2>
                                        <p className="text-muted-foreground">
                                            <Link href={postHref(seat.postSlug)} className="font-medium text-foreground/80 hover:text-primary hover:underline hover:underline-offset-4">
                                                {seat.post}
                                            </Link>
                                            , {seat.committee}
                                        </p>
                                    </div>
                                    <Link href={postHref(seat.postSlug, seat.committeeSlug)} className="inline-flex items-center gap-1 text-small font-semibold text-primary hover:underline hover:underline-offset-4">
                                        {t("positions.history_link")} <ArrowRight className="size-4" aria-hidden/>
                                    </Link>
                                </div>
                                <Timeline>
                                    {holders.map((h) => (
                                        <HolderEntry key={h.id} holder={h} self={h.person.slug === p.slug} tenure={formatTenure(h.tenure, tenureText)} late={t("members.late")}/>
                                    ))}
                                </Timeline>
                            </section>
                        ))}

                    {/* Other former posts */}
                    {former.length > 0 && (
                        <section aria-labelledby="former" className="flex flex-col gap-5">
                            <h2 id="former" className="text-h3">
                                {t("members.former_posts")}
                            </h2>
                            <Timeline>
                                {former.map((r) => (
                                    <li key={r.id} className="relative flex flex-col gap-1.5 pb-8 pl-7 last:pb-0">
                                        <Marker/>
                                        <Link href={postHref(r.postSlug, r.committeeSlug)} className="w-fit text-title hover:text-primary hover:underline hover:underline-offset-4">
                                            {r.title}
                                        </Link>
                                        {r.committee && (
                                            <Link href={`/committees/${r.committeeSlug}?status=past`} className="w-fit text-small font-medium text-foreground/80 hover:text-primary">
                                                {r.committee}
                                            </Link>
                                        )}
                                        {formatTenure(r.tenure, tenureText) && <p className="text-small text-muted-foreground">{formatTenure(r.tenure, tenureText)}</p>}
                                        {r.successor && (
                                            <p className="text-small text-muted-foreground">
                                                {t("committees.succeeded_by")}:{" "}
                                                <Link href={`/people/${r.successor.slug}`} className="font-medium text-primary hover:underline hover:underline-offset-4">
                                                    {r.successor.name}
                                                </Link>
                                            </p>
                                        )}
                                        {r.remarks && <p className="text-small text-muted-foreground">{r.remarks}</p>}
                                    </li>
                                ))}
                            </Timeline>
                        </section>
                    )}

                    {p.roles.length === 0 && <p className="text-muted-foreground">{t("members.no_posts")}</p>}

                    {p.bio && (
                        <section aria-labelledby="bio" className="flex flex-col gap-4">
                            <h2 id="bio" className="text-h3">
                                {t("members.bio")}
                            </h2>
                            <p className="prose-content max-w-[65ch]">{p.bio}</p>
                        </section>
                    )}
                </div>
            </Container>

            {/* Everyone else, grouped by committee and post, with the same switch and search as /committees */}
            <section id="people" aria-labelledby="people-title" className="scroll-mt-24 pt-6 pb-16 md:pb-24">
                <Container className="flex flex-col gap-8">
                    <h2 id="people-title" className="text-h2">
                        {t("members.other_people")}
                    </h2>
                    <RosterBrowser groups={roster} status={rosterStatus} year={year} basePath={`/people/${p.slug}`} anchor="people" groupByPost exclude={p.slug} initialQuery={q ?? ""}/>
                </Container>
            </section>
        </>
    );
}
