import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {getAlbum, getAllSlugs} from "@/lib/content";
import {formatDate} from "@/lib/dates";
import {pageMetadata} from "@/lib/seo";
import {Container, PageHeader} from "@/components/page-shell";
import {PhotoGrid} from "@/components/photo-grid";

type Props = {params: Promise<{locale: Locale; slug: string}>};

export async function generateStaticParams() {
    return (await getAllSlugs()).albums.map((a) => ({slug: a.slug}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale, slug} = await params;
    const a = await getAlbum(decodeURIComponent(slug), locale);
    if (!a) return {};
    return pageMetadata({locale, path: `/gallery/${slug}`, title: a.title, description: a.description ?? undefined, image: a.cover?.url});
}

export default async function Page({params}: Props) {
    const {locale, slug} = await params;
    setRequestLocale(locale);
    const a = await getAlbum(decodeURIComponent(slug), locale);
    if (!a) notFound();
    const t = await getTranslations();

    return (
        <>
            <PageHeader title={a.title} description={a.description} crumbs={[{label: t("nav.gallery"), href: "/gallery"}, {label: a.title}]}>
                <p className="text-muted-foreground">
                    {t("gallery.photos", {count: a.photoCount})}
                    {a.date && ` · ${formatDate(a.date, locale)}`}
                </p>
            </PageHeader>
            <Container className="py-10 md:py-14">
                <PhotoGrid photos={a.images} title={a.title}/>
            </Container>
        </>
    );
}
