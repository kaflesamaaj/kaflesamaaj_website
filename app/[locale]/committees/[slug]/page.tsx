import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import type {CommitteeLevel} from "@/content/types";
import {getAllSlugs, getBanshabaliToday, getCommittee, getRoster, type RosterStatus} from "@/lib/content";
import {nepaliDigits} from "@/lib/digits";
import {pageMetadata} from "@/lib/seo";
import {Container, PageHeader} from "@/components/page-shell";
import {RosterBrowser} from "@/components/roster-browser";
import {AreaGroups} from "@/components/people";

/** The level whose committees sit inside a committee of this level. */
const BELOW: Partial<Record<CommitteeLevel, CommitteeLevel>> = {central: "provincial", provincial: "district", district: "local"};

type Props = {params: Promise<{locale: Locale; slug: string}>; searchParams: Promise<{status?: string; q?: string}>};

export async function generateStaticParams() {
    return (await getAllSlugs()).committees.map((c) => ({slug: c.slug}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale, slug} = await params;
    const c = await getCommittee(slug, locale);
    if (!c) return {};
    const title = [c.area, c.title].filter(Boolean).join(" ");
    return pageMetadata({locale, path: `/committees/${slug}`, title, description: c.description ?? c.members.map((m) => `${m.person.name} (${m.title})`).slice(0, 6).join(", ")});
}

export default async function Page({params, searchParams}: Props) {
    const {locale, slug} = await params;
    const {status: rawStatus, q} = await searchParams;
    setRequestLocale(locale);
    const status: RosterStatus = rawStatus === "past" ? "past" : "current";

    const [c, today, t, roster] = await Promise.all([getCommittee(slug, locale, status), getBanshabaliToday(), getTranslations(), getRoster(locale, status)]);
    if (!c) notFound();
    const year = today ? (locale === "ne" ? nepaliDigits(today.bsYear) : today.bsYear) : "";
    const title = [c.area, c.title].filter(Boolean).join(" ");
    // Where it sits: a municipal committee's district and province, a district committee's province.
    const place = (c.level === "local" ? [c.district, c.province] : c.level === "district" ? [c.province] : []).filter(Boolean).join(", ");
    // The committees inside this one's area, one level down.
    const below = BELOW[c.level];
    const inside = (roster.find((g) => g.level === below)?.committees ?? []).filter(
        (k) => c.level === "central" || (c.area && (c.level === "provincial" ? k.province : k.district) === c.area),
    );
    const count = (n: number) => t("committees.members_count", {count: n});

    return (
        <>
            <PageHeader title={title} description={c.description} crumbs={[{label: t("nav.committees"), href: "/committees"}, {label: title}]}>
                <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
                    <span className="rounded-full bg-background px-3 py-1 text-small font-medium text-foreground">{t(`committees.levels.${c.level}`)}</span>
                    {place && <span className="rounded-full bg-background px-3 py-1 text-small">{place}</span>}
                    <span className="px-1 text-small">{count(c.memberCount)}</span>
                </p>
            </PageHeader>
            <Container className="flex flex-col gap-16 py-10 md:py-14">
                <RosterBrowser groups={[{level: c.level, label: c.levelLabel, committees: [c]}]} status={status} year={year} basePath={`/committees/${slug}`} single groupByPost initialQuery={q ?? ""}/>
                {below && inside.length > 0 && (
                    <section aria-labelledby="inside" className="flex flex-col gap-6">
                        <h2 id="inside" className="text-h2">
                            {t(`committees.levels.${below}`)}
                        </h2>
                        <AreaGroups committees={inside} status={status} count={count} locale={locale} headings={false}/>
                    </section>
                )}
            </Container>
        </>
    );
}
