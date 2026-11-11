import type {Metadata} from "next";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import type {DocumentCategory} from "@/content/types";
import {getPublications} from "@/lib/content";
import {formatDate} from "@/lib/dates";
import {pageMetadata} from "@/lib/seo";
import {Container, EmptyState, PageHeader} from "@/components/page-shell";
import {PublicationsBrowser, type PublicationItem} from "@/components/publications-browser";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "pages.publications"});
    return pageMetadata({locale, path: "/publications", title: t("title"), description: t("description")});
}

const ORDER: DocumentCategory[] = ["constitution", "banshawali", "archive", "folklore", "inscription", "smarika", "gotriya", "other"];

export default async function Page({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);
    const t = await getTranslations();
    const docs = await getPublications(locale);

    const items: PublicationItem[] = docs
        .sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category))
        .map((d) => ({
            slug: d.slug,
            category: d.category,
            title: d.title,
            description: d.description,
            date: d.publishedAt ? formatDate(d.publishedAt, locale) : null,
            coverUrl: d.cover?.url ?? null,
            fileUrl: d.fileUrl,
            isImage: !!d.mimeType?.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(d.fileUrl),
        }));
    const categories = ORDER.filter((c) => items.some((i) => i.category === c));

    return (
        <>
            <PageHeader title={t("pages.publications.title")} description={t("pages.publications.description")} crumbs={[{label: t("nav.publications")}]}/>
            <Container className="py-10 md:py-14">{items.length ? <PublicationsBrowser items={items} categories={categories}/> : <EmptyState>{t("posts.empty")}</EmptyState>}</Container>
        </>
    );
}
