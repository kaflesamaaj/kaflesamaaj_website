import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {getAllSlugs, getBanshabaliToday, getCommittee, type RosterStatus} from "@/lib/content";
import {nepaliDigits} from "@/lib/digits";
import {pageMetadata} from "@/lib/seo";
import {Container, PageHeader} from "@/components/page-shell";
import {RosterBrowser} from "@/components/roster-browser";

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

    const [c, today, t] = await Promise.all([getCommittee(slug, locale, status), getBanshabaliToday(), getTranslations()]);
    if (!c) notFound();
    const year = today ? (locale === "ne" ? nepaliDigits(today.bsYear) : today.bsYear) : "";
    const title = [c.area, c.title].filter(Boolean).join(" ");

    return (
        <>
            <PageHeader title={title} description={c.description} crumbs={[{label: t("nav.committees"), href: "/committees"}, {label: title}]}>
                <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
                    <span className="rounded-full bg-background px-3 py-1 text-small font-medium text-foreground">{t(`committees.levels.${c.level}`)}</span>
                    <span>{t("committees.members_count", {count: c.memberCount})}</span>
                </p>
            </PageHeader>
            <Container className="py-10 md:py-14">
                <RosterBrowser groups={[{level: c.level, label: c.levelLabel, committees: [c]}]} status={status} year={year} basePath={`/committees/${slug}`} single initialQuery={q ?? ""}/>
            </Container>
        </>
    );
}
