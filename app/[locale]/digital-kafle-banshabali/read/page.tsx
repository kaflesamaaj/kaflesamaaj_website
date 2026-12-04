import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {getBanshawaliVersions, getPublications} from "@/lib/content";
import {BANSHABALI_PAGE} from "@/lib/navigation";
import {banshabaliDownloads} from "@/components/home/sections";
import {PdfReader} from "@/components/pdf-reader";

type Props = {params: Promise<{locale: Locale}>; searchParams: Promise<{v?: string}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "reader"});
    // A viewer for files the Digital Banshabali page already describes: kept out of search results.
    return {title: t("title"), robots: {index: false, follow: true}};
}

/** The Banshabali PDFs in an inline reader, one tab per version (?v=<id>). Opened in a new tab. */
export default async function Page({params, searchParams}: Props) {
    const {locale} = await params;
    const {v} = await searchParams;
    setRequestLocale(locale);
    const [versions, publications] = await Promise.all([getBanshawaliVersions(locale), getPublications(locale)]);
    const files = banshabaliDownloads(versions, publications.find((p) => p.category === "banshawali"), locale);
    if (!files.length) notFound();
    return <PdfReader versions={files} initialId={files.some((f) => f.id === v) ? v! : files[0].id} backHref={BANSHABALI_PAGE}/>;
}
