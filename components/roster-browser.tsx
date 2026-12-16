"use client";

import {useDeferredValue, useMemo, useState} from "react";
import {useLocale, useTranslations} from "next-intl";
import {ArrowRight, Search, X} from "lucide-react";
import {Link} from "@/i18n/navigation";
import type {Committee, CommitteeMember, RosterGroup, RosterStatus} from "@/lib/content";
import {matchesAll, normalize} from "@/lib/search";
import {nepaliDigits} from "@/lib/digits";
import {cn} from "@/lib/utils";
import {AreaGroups, formatTenure, MemberTile, postHref} from "@/components/people";

/**
 * Committee roster with a current / former switch and an instant search.
 *
 * The switch is a link (?status=past), so each view is server-rendered from
 * Banshabali and shareable; the search filters the loaded list in the browser
 * by name, post and committee, and keeps its text across the switch (?q=).
 * Members stay in the order editors set in Banshabali.
 *
 * Without a search the central committee is shown in full and the rest are
 * compact area cards, one level at a time, grouped by their parent area.
 * A search lists every matching member under their committee.
 */
export function RosterBrowser({
    groups,
    status,
    year,
    basePath,
    single = false,
    groupByPost = false,
    exclude,
    anchor,
    initialQuery = "",
}: {
    groups: RosterGroup[];
    status: RosterStatus;
    /** Current BS year, already in the page's digits ("२०८३"). */
    year: string;
    /** "/committees" or "/committees/<slug>": where the switch links to. */
    basePath: string;
    /** One committee's page: no group or committee headings. */
    single?: boolean;
    /** Inside each committee, group members under their post (अध्यक्ष, उपाध्यक्ष …), keeping the dragged order. */
    groupByPost?: boolean;
    /** A person's slug to leave out (the page's own person). */
    exclude?: string;
    /** Section id appended to the switch links, so they land back on this section. */
    anchor?: string;
    initialQuery?: string;
}) {
    const t = useTranslations("committees");
    const tm = useTranslations("members");
    const locale = useLocale();
    // Digits formatted here, not by ICU: Node and browsers disagree on Nepali numerals (hydration).
    const people = (count: number) => t("results", {count, n: locale === "ne" ? nepaliDigits(String(count)) : String(count)});
    const [query, setQuery] = useState(initialQuery);
    const deferred = useDeferredValue(query);
    const [level, setLevel] = useState<string | null>(null);

    // One normalized haystack per member: name, post, committee.
    const indexed = useMemo(
        () =>
            groups.map((g) => ({
                ...g,
                committees: g.committees.map((c) => ({
                    ...c,
                    members: c.members.filter((m) => m.person.slug !== exclude).map((m) => ({m, key: normalize(`${m.person.name} ${m.title} ${m.post} ${c.area ?? ""} ${c.title} ${m.person.slug}`)})),
                })),
            })),
        [groups, exclude],
    );

    const shown = useMemo(() => {
        const q = deferred.trim();
        return indexed
            .map((g) => ({
                ...g,
                committees: g.committees
                    .map((c) => ({...c, members: (q ? c.members.filter((i) => matchesAll(i.key, q)) : c.members).map((i) => i.m)}))
                    .filter((c) => c.members.length > 0),
            }))
            .filter((g) => g.committees.length > 0);
    }, [indexed, deferred]);

    const total = shown.reduce((n, g) => n + g.committees.reduce((k, c) => k + c.members.length, 0), 0);
    const loaded = indexed.some((g) => g.committees.some((c) => c.members.length > 0));
    const href = (s: RosterStatus) => {
        const params = new URLSearchParams();
        if (s === "past") params.set("status", "past");
        if (query.trim()) params.set("q", query.trim());
        const qs = params.toString();
        return `${basePath}${qs ? `?${qs}` : ""}${anchor ? `#${anchor}` : ""}`;
    };
    const tenureText = (key: "tenure_range" | "tenure_since" | "tenure_until", values: Record<string, string>) => t(key, values);
    const searching = deferred.trim() !== "";
    const areaLevels = shown.filter((g) => g.level !== "central");
    const activeLevel = areaLevels.find((g) => g.level === level) ?? areaLevels[0];

    const committeeBlock = (c: Committee, heading: "h2" | "h3") => {
        const Heading = heading;
        return (
            <div key={c.slug} className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <Heading id={`committee-${c.slug}`} className={heading === "h2" ? "text-h2" : "text-title"}>
                        {[c.area, c.title].filter(Boolean).join(" ")}
                        <span className="ml-2 text-small font-normal text-muted-foreground">{people(c.members.length)}</span>
                    </Heading>
                    <Link href={`/committees/${c.slug}${status === "past" ? "?status=past" : ""}`} className="inline-flex items-center gap-1 text-small font-semibold text-primary hover:underline hover:underline-offset-4">
                        {t("open_committee")} <ArrowRight className="size-4" aria-hidden/>
                    </Link>
                </div>
                <Tiles committee={c} byPost={groupByPost} tenureText={tenureText} late={tm("late")} successor={t("succeeded_by")} people={people}/>
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-10">
            {/* Toolbar: status switch + search */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <nav aria-label={t("tenure")} className="inline-flex w-fit rounded-full bg-surface p-1">
                    {(["current", "past"] as const).map((s) => (
                        <Link
                            key={s}
                            href={href(s)}
                            scroll={false}
                            aria-current={status === s ? "page" : undefined}
                            className={cn(
                                "inline-flex h-10 items-center rounded-full px-5 font-medium whitespace-nowrap transition-colors",
                                status === s ? "bg-foreground text-background" : "text-foreground/70 hover:text-foreground",
                            )}
                        >
                            {s === "current" ? t("status_current", {year}) : t("status_past")}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-4">
                    <label className="relative block w-full md:w-96">
                        <span className="sr-only">{t("search")}</span>
                        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden/>
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t("search")}
                            className="h-12 w-full rounded-full bg-surface pr-11 pl-12 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                aria-label={t("clear")}
                                className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-surface-strong hover:text-foreground"
                            >
                                <X className="size-4" aria-hidden/>
                            </button>
                        )}
                    </label>
                    <p className="hidden shrink-0 text-meta text-muted-foreground md:block" aria-live="polite">
                        {people(total)}
                    </p>
                </div>
            </div>

            {!loaded ? (
                <Empty>{status === "past" ? t("empty_past") : t("empty_current")}</Empty>
            ) : shown.length === 0 ? (
                <Empty>{t("no_results", {query: deferred})}</Empty>
            ) : single ? (
                <Tiles committee={shown[0].committees[0]} byPost={groupByPost} tenureText={tenureText} late={tm("late")} successor={t("succeeded_by")} people={people}/>
            ) : searching ? (
                <div className="flex flex-col gap-12">{shown.flatMap((g) => g.committees.map((c) => committeeBlock(c, "h3")))}</div>
            ) : (
                <div className="flex flex-col gap-16">
                    {shown
                        .filter((g) => g.level === "central")
                        .flatMap((g) => g.committees.map((c) => committeeBlock(c, "h2")))}

                    {activeLevel && (
                        <section aria-labelledby="by-area" className="flex flex-col gap-8">
                            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                <h2 id="by-area" className="text-h2">
                                    {t("by_area")}
                                </h2>
                                {areaLevels.length > 1 && (
                                    <div role="tablist" aria-label={t("by_area")} className="inline-flex w-fit flex-wrap rounded-full bg-surface p-1">
                                        {areaLevels.map((g) => (
                                            <button
                                                key={g.level}
                                                type="button"
                                                role="tab"
                                                aria-selected={g === activeLevel}
                                                onClick={() => setLevel(g.level)}
                                                className={cn(
                                                    "inline-flex h-10 items-center rounded-full px-5 font-medium whitespace-nowrap transition-colors",
                                                    g === activeLevel ? "bg-foreground text-background" : "text-foreground/70 hover:text-foreground",
                                                )}
                                            >
                                                {t(`levels.${g.level}`)}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <AreaGroups committees={activeLevel.committees} status={status} count={people} locale={locale}/>
                        </section>
                    )}
                </div>
            )}
        </div>
    );
}

function Tiles({
    committee,
    byPost,
    tenureText,
    late,
    successor,
    people,
}: {
    committee: Committee;
    byPost?: boolean;
    tenureText: Parameters<typeof formatTenure>[1];
    late: string;
    successor: string;
    people: (count: number) => string;
}) {
    // Under a post heading the tile needn't repeat the post.
    const grid = (members: CommitteeMember[]) => (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m) => (
                <li key={m.id}>
                    <MemberTile member={m} tenure={formatTenure(m.tenure, tenureText)} lateLabel={late} successorLabel={successor} showTitle={!byPost}/>
                </li>
            ))}
        </ul>
    );
    if (!byPost) return grid(committee.members);

    // Posts most senior first, each with its holders in the dragged order.
    const posts = new Map<string, CommitteeMember[]>();
    for (const m of committee.members) posts.set(m.title, [...(posts.get(m.title) ?? []), m]);
    return (
        <div className="flex flex-col gap-8">
            {[...posts].sort(([, a], [, b]) => a[0].rank - b[0].rank).map(([title, members]) => (
                <div key={title} className="flex flex-col gap-3">
                    <p className="text-small font-semibold text-foreground/80">
                        {/* The post heading opens that seat's history. */}
                        <Link href={postHref(members[0].postSlug, members[0].committeeSlug)} className="hover:text-primary hover:underline hover:underline-offset-4">
                            {title}
                        </Link>
                        {members.length > 1 && <span className="ml-2 font-normal text-muted-foreground">{people(members.length)}</span>}
                    </p>
                    {grid(members)}
                </div>
            ))}
        </div>
    );
}

function Empty({children}: {children: React.ReactNode}) {
    return <p className="rounded-3xl bg-surface px-6 py-16 text-center text-lead text-muted-foreground">{children}</p>;
}
