import Image from "next/image";
import {Link} from "@/i18n/navigation";
import {ArrowRight} from "lucide-react";
import type {Committee, CommitteeMember, Person, RosterStatus, Tenure} from "@/lib/content";
import {cn} from "@/lib/utils";

/*
 * Presentational pieces for people and committees. No hooks, so they render on
 * the server and inside client components (components/roster-browser.tsx) alike.
 */

type TenureKey = "tenure_range" | "tenure_since" | "tenure_until";
/** The committees.tenure_* messages, passed in by the caller (server or client translator). */
export type TenureText = (key: TenureKey, values: Record<string, string>) => string;

/** "२०८० देखि", "२०७९ चैत ३० सम्म", "२०८० देखि २०८३ कात्तिक २४ सम्म" … */
export function formatTenure(tenure: Tenure | null | undefined, t: TenureText): string | null {
    if (!tenure) return null;
    const {start, end} = tenure;
    if (start && end) return t("tenure_range", {start, end});
    if (start) return t("tenure_since", {start});
    if (end) return t("tenure_until", {end});
    return null;
}

/** First letter of the name, as a grapheme (keeps a conjunct like "ख्" whole enough to read). */
const initial = (name: string) => {
    const first = name.trim().split(/\s+/)[0] ?? "";
    const seg = typeof Intl !== "undefined" && "Segmenter" in Intl ? [...new Intl.Segmenter(undefined, {granularity: "grapheme"}).segment(first)][0]?.segment : first[0];
    return seg ?? "";
};

/** Photo, or a calm monogram when Banshabali has no photo yet. */
export function PersonAvatar({person, className, sizes = "64px", priority}: {person: Pick<Person, "name" | "photo">; className?: string; sizes?: string; priority?: boolean}) {
    return (
        <span className={cn("relative grid shrink-0 place-items-center overflow-hidden bg-primary-soft text-primary-soft-foreground [container-type:size] [.bg-primary-soft_&]:bg-background/70", className)}>
            {person.photo?.url ? (
                <Image src={person.photo.url} alt="" fill sizes={sizes} priority={priority} className="object-cover"/>
            ) : (
                <span aria-hidden className="font-semibold leading-none select-none" style={{fontSize: "40cqmin"}}>
                    {initial(person.name)}
                </span>
            )}
        </span>
    );
}

/**
 * A post's page (every holder, on every committee). With a committee the page
 * opens filtered to that seat, so its line of holders is the first thing seen.
 */
export function postHref(postSlug: string, committeeSlug?: string | null) {
    return `/positions/${postSlug}${committeeSlug ? `?committee=${encodeURIComponent(committeeSlug)}` : ""}`;
}

/**
 * One seat on a committee, left-aligned: photo, name, post, tenure.
 * Leadership posts (नेतृत्व पद in Banshabali) are tinted. The whole card opens
 * the person (a stretched link on the name); the post, when `postLink` is on,
 * is its own link to that post's page.
 */
export function MemberTile({
    member,
    tenure,
    lateLabel,
    successorLabel,
    showTitle = true,
    postLink = true,
}: {
    member: CommitteeMember;
    tenure?: string | null;
    lateLabel: string;
    successorLabel: string;
    showTitle?: boolean;
    postLink?: boolean;
}) {
    const {person} = member;
    const titleClass = cn("truncate text-small font-medium", member.isLeadership ? "text-primary-soft-foreground" : "text-foreground/70");
    return (
        <div
            className={cn(
                "group relative flex h-full items-center gap-4 rounded-2xl p-3 pr-4 transition-[background-color,transform] duration-200 active:scale-[0.99]",
                member.isLeadership ? "bg-primary-soft hover:bg-primary-soft/70" : "bg-surface hover:bg-surface-strong",
            )}
        >
            <PersonAvatar person={person} className="size-16 rounded-xl"/>
            <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                <Link
                    href={`/people/${person.slug}`}
                    className="max-w-full truncate font-semibold leading-[var(--lh-title)] outline-none group-hover:text-primary after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                    {person.isDeceased && <span className="font-normal text-muted-foreground">{lateLabel} </span>}
                    {person.name}
                </Link>
                {showTitle &&
                    (postLink ? (
                        <Link href={postHref(member.postSlug, member.committeeSlug)} className={cn(titleClass, "relative z-10 max-w-full hover:text-primary hover:underline hover:underline-offset-4")}>
                            {member.title}
                        </Link>
                    ) : (
                        <span className={cn(titleClass, "max-w-full")}>{member.title}</span>
                    ))}
                {tenure && <span className="max-w-full truncate text-meta text-muted-foreground">{tenure}</span>}
                {member.successor && (
                    <span className="max-w-full truncate text-meta text-muted-foreground">
                        {successorLabel}: {member.successor.name}
                    </span>
                )}
            </span>
        </div>
    );
}

/**
 * One committee as a compact row: its area, who leads it, how many sit on it.
 * The whole card opens the committee.
 */
export function AreaCard({committee, status, count}: {committee: Committee; status: RosterStatus; count: string}) {
    const lead = committee.members.find((m) => m.isLeadership) ?? committee.members[0];
    return (
        <Link
            href={`/committees/${committee.slug}${status === "past" ? "?status=past" : ""}`}
            className="group flex h-full items-center gap-3 rounded-2xl bg-surface p-3 pr-4 transition-[background-color,transform] hover:bg-surface-strong active:scale-[0.99]"
        >
            {lead && <PersonAvatar person={lead.person} className="size-12 rounded-xl"/>}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate font-semibold group-hover:text-primary">{committee.area || committee.title}</span>
                {lead && <span className="truncate text-small text-muted-foreground">{lead.title}: {lead.person.name}</span>}
            </span>
            <span className="shrink-0 text-meta text-muted-foreground">{count}</span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden/>
        </Link>
    );
}

/** Committees grouped under their parent area (district → province, municipality → district), names sorted. */
export function byParentArea(committees: Committee[], locale: string): [string, Committee[]][] {
    const parent = (c: Committee) => (c.level === "local" ? [c.district, c.province] : c.level === "district" ? [c.province] : []).filter(Boolean).join(", ");
    const groups = new Map<string, Committee[]>();
    for (const c of [...committees].sort((a, b) => (a.area || a.title).localeCompare(b.area || b.title, locale))) {
        groups.set(parent(c), [...(groups.get(parent(c)) ?? []), c]);
    }
    return [...groups].sort(([a], [b]) => a.localeCompare(b, locale));
}

/** Area cards under their parent-area headings (`headings={false}` inside a parent's own page, where they repeat it). */
export function AreaGroups({committees, status, count, locale, headings = true}: {committees: Committee[]; status: RosterStatus; count: (n: number) => string; locale: string; headings?: boolean}) {
    return (
        <div className="flex flex-col gap-8">
            {byParentArea(committees, locale).map(([parent, items]) => (
                <div key={parent || "-"} className="flex flex-col gap-3">
                    {parent && headings && <h3 className="text-small font-semibold text-muted-foreground">{parent}</h3>}
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((c) => (
                            <li key={c.slug}>
                                <AreaCard committee={c} status={status} count={count(c.members.length)}/>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

/** Vertical timeline: a soft filled rail (not a border) behind the entries. */
export function Timeline({children}: {children: React.ReactNode}) {
    return (
        <ol className="relative flex flex-col">
            <span aria-hidden className="absolute top-2 bottom-2 left-1.25 w-0.5 rounded-full bg-surface-strong"/>
            {children}
        </ol>
    );
}

export function Marker({active, className}: {active?: boolean; className?: string}) {
    return <span aria-hidden className={cn("absolute top-1.5 left-0 size-3 rounded-full", active ? "bg-primary" : "bg-muted-foreground/35", className)}/>;
}

/**
 * One holder in a seat's line of succession. The whole card opens that person;
 * `self` (the page's own person) is highlighted instead of linked.
 */
export function HolderEntry({holder, self = false, tenure, late, detail}: {holder: CommitteeMember; self?: boolean; tenure: string | null; late: string; detail?: string | null}) {
    const isCurrent = holder.status !== "past";
    const name = `${holder.person.isDeceased ? `${late} ` : ""}${holder.person.name}`;
    const body = (
        <>
            <PersonAvatar person={holder.person} className="size-12 rounded-xl"/>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className={cn("font-semibold", !self && "group-hover:text-primary")}>{name}</span>
                    {isCurrent && <span className="rounded-full bg-primary px-2 py-0.5 text-meta font-medium text-primary-foreground">{holder.statusLabel}</span>}
                </span>
                <span className="text-small text-muted-foreground">{[holder.title, tenure].filter(Boolean).join(", ")}</span>
                {detail && <span className="text-meta text-muted-foreground">{detail}</span>}
            </span>
        </>
    );
    return (
        <li className="relative pb-3 pl-7 last:pb-0">
            {/* Centred on the card: 12px padding + half of the 48px photo, less half the dot. */}
            <Marker active={isCurrent} className="top-7.5"/>
            {self ? (
                <div aria-current="page" className="flex items-center gap-4 rounded-2xl bg-primary-soft p-3">
                    {body}
                </div>
            ) : (
                <Link href={`/people/${holder.person.slug}`} className="group flex items-center gap-4 rounded-2xl bg-surface p-3 transition-[background-color,transform] hover:bg-surface-strong active:scale-[0.99]">
                    {body}
                </Link>
            )}
        </li>
    );
}
