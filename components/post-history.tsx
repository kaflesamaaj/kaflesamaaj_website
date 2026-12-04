"use client";

import {useDeferredValue, useEffect, useMemo, useState} from "react";
import {usePathname} from "next/navigation";
import {useLocale, useTranslations} from "next-intl";
import {ArrowRight, Search, X} from "lucide-react";
import {Link} from "@/i18n/navigation";
import type {CommitteeMember, PostInfo} from "@/lib/content";
import {matchesAll, normalize} from "@/lib/search";
import {nepaliDigits} from "@/lib/digits";
import {cn} from "@/lib/utils";
import {formatTenure, HolderEntry, MemberTile, Timeline} from "@/components/people";

export type PostView = "all" | "current" | "past";

/**
 * Everyone who has held one post, with three filters that work instantly in
 * the browser and are mirrored into the URL (?status=, ?committee=, ?q=), so a
 * view can be shared and the back button returns to it:
 *
 *   • status: full history (default), current, or former holders;
 *   • committee: one seat, e.g. the central committee's अध्यक्ष ("none" = outside committees);
 *   • search: name, committee or area.
 *
 * Limited seats (अध्यक्ष, महासचिव …) read as a line of succession, newest on
 * top; open posts (सदस्य …) as a grid. Every holder opens their person page.
 */
export function PostHistoryBrowser({
    post,
    holders,
    year,
    initialStatus,
    initialCommittee,
    initialQuery,
}: {
    post: PostInfo;
    holders: CommitteeMember[];
    /** Current BS year, already in the page's digits. */
    year: string;
    initialStatus: PostView;
    /** Committee slug, "" for posts outside committees, null for all. */
    initialCommittee: string | null;
    initialQuery: string;
}) {
    const t = useTranslations("positions");
    const tc = useTranslations("committees");
    const tm = useTranslations("members");
    const locale = useLocale();
    const pathname = usePathname();
    const digits = (n: number) => (locale === "ne" ? nepaliDigits(String(n)) : String(n));
    const people = (count: number) => tc("results", {count, n: digits(count)});
    const tenureText = (key: "tenure_range" | "tenure_since" | "tenure_until", values: Record<string, string>) => tc(key, values);

    // Committees this post exists on, in Banshabali's order ("" = outside any committee).
    const committees = useMemo(() => {
        const seen = new Map<string, {slug: string; label: string; count: number}>();
        for (const h of holders) {
            const slug = h.committeeSlug ?? "";
            const entry = seen.get(slug) ?? {slug, label: h.committee ?? t("no_committee"), count: 0};
            entry.count += 1;
            seen.set(slug, entry);
        }
        return [...seen.values()];
    }, [holders, t]);

    const [status, setStatus] = useState<PostView>(initialStatus);
    const [committee, setCommittee] = useState<string | null>(committees.some((c) => c.slug === initialCommittee) ? initialCommittee : null);
    const [query, setQuery] = useState(initialQuery);
    const deferred = useDeferredValue(query);

    // Keep the URL in step without a server round trip.
    useEffect(() => {
        const params = new URLSearchParams();
        if (status !== "all") params.set("status", status);
        if (committee !== null) params.set("committee", committee || "none");
        if (deferred.trim()) params.set("q", deferred.trim());
        const qs = params.toString();
        window.history.replaceState(window.history.state, "", `${pathname}${qs ? `?${qs}` : ""}`);
    }, [status, committee, deferred, pathname]);

    const indexed = useMemo(() => holders.map((h) => ({h, key: normalize(`${h.person.name} ${h.committee ?? ""} ${h.person.slug} ${h.remarks ?? ""}`)})), [holders]);

    const counts = useMemo(() => {
        const inScope = holders.filter((h) => committee === null || (h.committeeSlug ?? "") === committee);
        return {all: inScope.length, current: inScope.filter((h) => h.status !== "past").length, past: inScope.filter((h) => h.status === "past").length};
    }, [holders, committee]);

    const groups = useMemo(() => {
        const q = deferred.trim();
        const out = new Map<string, {slug: string; label: string; members: CommitteeMember[]}>();
        for (const {h, key} of indexed) {
            const slug = h.committeeSlug ?? "";
            if (committee !== null && slug !== committee) continue;
            if (status === "current" && h.status === "past") continue;
            if (status === "past" && h.status !== "past") continue;
            if (q && !matchesAll(key, q)) continue;
            const g = out.get(slug) ?? {slug, label: h.committee ?? t("no_committee"), members: []};
            g.members.push(h);
            out.set(slug, g);
        }
        return [...out.values()];
    }, [indexed, committee, status, deferred, t]);

    const total = groups.reduce((n, g) => n + g.members.length, 0);
    // One seat picked: its heading is already in the chip row.
    const single = committee !== null || committees.length === 1;

    const chip = (active: boolean) =>
        cn(
            "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 font-medium whitespace-nowrap transition-colors",
            active ? "bg-foreground text-background" : "bg-surface text-foreground/75 hover:bg-surface-strong hover:text-foreground",
        );
    const count = (n: number, active: boolean) => <span className={cn("text-meta tabular-nums", active ? "opacity-70" : "text-muted-foreground")}>{digits(n)}</span>;

    return (
        <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-4">
                {/* Status switch + search */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div role="group" aria-label={tc("tenure")} className="inline-flex w-fit max-w-full overflow-x-auto rounded-full bg-surface p-1">
                        {(["all", "current", "past"] as const).map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => setStatus(s)}
                                aria-pressed={status === s}
                                className={cn(
                                    "inline-flex h-10 items-center gap-2 rounded-full px-4 font-medium whitespace-nowrap transition-colors md:px-5",
                                    status === s ? "bg-foreground text-background" : "text-foreground/70 hover:text-foreground",
                                )}
                            >
                                {s === "all" ? t("status_all") : s === "current" ? tc("status_current", {year}) : tc("status_past")}
                                {count(counts[s], status === s)}
                            </button>
                        ))}
                    </div>

                    <label className="relative block w-full md:w-80">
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
                                aria-label={tc("clear")}
                                className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-surface-strong hover:text-foreground"
                            >
                                <X className="size-4" aria-hidden/>
                            </button>
                        )}
                    </label>
                </div>

                {/* Committee filter: only when the post exists on more than one */}
                {committees.length > 1 && (
                    <div role="group" aria-label={t("filter_committee")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
                        <button type="button" onClick={() => setCommittee(null)} aria-pressed={committee === null} className={chip(committee === null)}>
                            {t("all_committees")}
                        </button>
                        {committees.map((c) => (
                            <button key={c.slug || "none"} type="button" onClick={() => setCommittee(c.slug)} aria-pressed={committee === c.slug} className={chip(committee === c.slug)}>
                                {c.label}
                                {count(c.count, committee === c.slug)}
                            </button>
                        ))}
                    </div>
                )}

                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <p className="text-meta text-muted-foreground" aria-live="polite">
                        {people(total)}
                    </p>
                    {single && groups[0]?.slug && (
                        <Link href={`/committees/${groups[0].slug}`} className="inline-flex items-center gap-1 text-small font-semibold text-primary hover:underline hover:underline-offset-4">
                            {groups[0].label} <ArrowRight className="size-4" aria-hidden/>
                        </Link>
                    )}
                </div>
            </div>

            {total === 0 ? (
                <p className="rounded-3xl bg-surface px-6 py-16 text-center text-lead text-muted-foreground">{deferred.trim() ? tc("no_results", {query: deferred}) : t("empty")}</p>
            ) : (
                <div className="flex flex-col gap-14">
                    {groups.map((g) => (
                        <section key={g.slug || "none"} aria-label={g.label} className="flex flex-col gap-5">
                            {!single && (
                                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                                    <h2 className="text-title">
                                        {g.label}
                                        <span className="ml-2 text-small font-normal text-muted-foreground">{people(g.members.length)}</span>
                                    </h2>
                                    <span className="flex flex-wrap gap-x-4 gap-y-1">
                                        <button type="button" onClick={() => setCommittee(g.slug)} className="text-small font-semibold text-foreground/70 hover:text-foreground hover:underline hover:underline-offset-4">
                                            {t("only_this")}
                                        </button>
                                        {g.slug && (
                                            <Link href={`/committees/${g.slug}`} className="inline-flex items-center gap-1 text-small font-semibold text-primary hover:underline hover:underline-offset-4">
                                                {tc("open_committee")} <ArrowRight className="size-4" aria-hidden/>
                                            </Link>
                                        )}
                                    </span>
                                </div>
                            )}
                            {post.maxHolders ? (
                                // A limited seat: who held it, one after another.
                                <Timeline>
                                    {g.members.map((h) => (
                                        <HolderEntry
                                            key={h.id}
                                            holder={h}
                                            tenure={formatTenure(h.tenure, tenureText)}
                                            late={tm("late")}
                                            detail={h.successor ? `${tc("succeeded_by")}: ${h.successor.name}` : h.remarks}
                                        />
                                    ))}
                                </Timeline>
                            ) : (
                                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {g.members.map((h) => (
                                        <li key={h.id}>
                                            <MemberTile member={h} tenure={formatTenure(h.tenure, tenureText)} lateLabel={tm("late")} successorLabel={tc("succeeded_by")} postLink={false}/>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}
