import type {Metadata} from "next";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {getBanshabaliToday, getRoster, type RosterStatus} from "@/lib/content";
import {nepaliDigits} from "@/lib/digits";
import {pageMetadata} from "@/lib/seo";
import {Container, PageHeader} from "@/components/page-shell";
import {RosterBrowser} from "@/components/roster-browser";

type Props = {params: Promise<{locale: Locale}>; searchParams: Promise<{status?: string; q?: string}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "pages.committees"});
    return pageMetadata({locale, path: "/committees", title: t("title"), description: t("description")});
}

/** Every committee, grouped by level, with a current / former switch and search. Data: Banshabali roster/. */
export default async function Page({params, searchParams}: Props) {
    const {locale} = await params;
    const {status: rawStatus, q} = await searchParams;
    setRequestLocale(locale);
    const status: RosterStatus = rawStatus === "past" ? "past" : "current";

    const [t, groups, today] = await Promise.all([getTranslations(), getRoster(locale, status), getBanshabaliToday()]);
    const year = today ? (locale === "ne" ? nepaliDigits(today.bsYear) : today.bsYear) : "";

    return (
        <>
            <PageHeader title={t("pages.committees.title")} description={t("pages.committees.description")} crumbs={[{label: t("nav.committees")}]}/>
            <Container className="py-10 md:py-14">
                <RosterBrowser groups={groups} status={status} year={year} basePath="/committees" initialQuery={q ?? ""}/>
            </Container>
        </>
    );
}
