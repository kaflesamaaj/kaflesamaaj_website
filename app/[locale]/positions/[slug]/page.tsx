import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {getBanshabaliToday, getPostHolders, getPostOverview} from "@/lib/content";
import {nepaliDigits} from "@/lib/digits";
import {pageMetadata} from "@/lib/seo";
import {Container, PageHeader} from "@/components/page-shell";
import {PostHistoryBrowser, type PostView} from "@/components/post-history";

type Props = {params: Promise<{locale: Locale; slug: string}>; searchParams: Promise<{status?: string; committee?: string; q?: string}>};

export async function generateStaticParams() {
    return (await getPostOverview("ne")).map((p) => ({slug: p.slug}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale, slug} = await params;
    const data = await getPostHolders(slug, locale);
    if (!data) return {};
    const t = await getTranslations({locale, namespace: "positions"});
    return pageMetadata({locale, path: `/positions/${slug}`, title: data.post.title, description: t("post_description", {post: data.post.title})});
}

/**
 * One post (अध्यक्ष, सचिव …) and everyone who has held it, on every committee.
 * Data: Banshabali posts/<slug>/people/?status=all, filtered in the browser.
 * Reached from any post label on the site (home cards, committee tiles,
 * person pages), usually already narrowed to that committee's seat.
 */
export default async function Page({params, searchParams}: Props) {
    const {locale, slug} = await params;
    const {status: rawStatus, committee, q} = await searchParams;
    setRequestLocale(locale);
    const [data, today, t] = await Promise.all([getPostHolders(slug, locale), getBanshabaliToday(), getTranslations()]);
    if (!data) notFound();
    const {post, holders} = data;
    const year = today ? (locale === "ne" ? nepaliDigits(today.bsYear) : today.bsYear) : "";
    const status: PostView = rawStatus === "current" || rawStatus === "past" ? rawStatus : "all";
    const n = (v: number) => (locale === "ne" ? nepaliDigits(String(v)) : String(v));
    const holdersEver = new Set(holders.map((h) => h.person.slug)).size;

    return (
        <>
            <PageHeader title={post.title} description={t("positions.post_description", {post: post.title})} crumbs={[{label: t("nav.positions"), href: "/positions"}, {label: post.title}]}>
                <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
                    {post.isLeadership && <span className="rounded-full bg-primary-soft px-3 py-1 text-small font-semibold text-primary-soft-foreground">{t("committees.leadership")}</span>}
                    <span className="rounded-full bg-background px-3 py-1 text-small font-medium text-foreground">{t("positions.current_count", {n: n(post.currentHolders)})}</span>
                    <span className="rounded-full bg-background px-3 py-1 text-small font-medium text-foreground">{t("positions.ever_count", {n: n(holdersEver)})}</span>
                </p>
            </PageHeader>
            <Container className="py-10 md:py-14">
                <PostHistoryBrowser
                    post={post}
                    holders={holders}
                    year={year}
                    initialStatus={status}
                    initialCommittee={committee === "none" ? "" : (committee ?? null)}
                    initialQuery={q ?? ""}
                />
            </Container>
        </>
    );
}
