import type {Metadata} from "next";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {getAlbums} from "@/lib/content";
import {pageMetadata} from "@/lib/seo";
import {Container, EmptyState, PageHeader} from "@/components/page-shell";
import {AlbumCard} from "@/components/cards";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "pages.gallery"});
    return pageMetadata({locale, path: "/gallery", title: t("title"), description: t("description")});
}

export default async function Page({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);
    const t = await getTranslations();
    const albums = await getAlbums(locale);

    return (
        <>
            <PageHeader title={t("pages.gallery.title")} description={t("pages.gallery.description")} crumbs={[{label: t("nav.gallery")}]}/>
            <Container className="py-10 md:py-14">
                {albums.length === 0 ? (
                    <EmptyState>{t("posts.empty")}</EmptyState>
                ) : (
                    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                        {albums.map((a) => (
                            <li key={a.slug}>
                                <AlbumCard album={a}/>
                            </li>
                        ))}
                    </ul>
                )}
            </Container>
        </>
    );
}
