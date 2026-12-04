import type {Metadata} from "next";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {getAlbums, getBanshawaliVersions, getFamilyUpdates, getFeaturedCommittee, getPage, getPeopleSettings, getPost, getPosts, getPublications, getSettings} from "@/lib/content";
import {localizedUrl, pageMetadata, SITE_URL} from "@/lib/seo";
import {BANSHABALI_FORM_NOTICE} from "@/lib/navigation";
import {Container, SectionHeader, ViewAllLink} from "@/components/page-shell";
import {AlbumCard} from "@/components/cards";
import {AboutSection, BanshabaliSection, CommitteeSection, DonateBand, LatestHero, NoticesAndFamilyFeed} from "@/components/home/sections";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "metadata"});
    return {
        ...pageMetadata({locale, path: "/", title: t("title"), description: t("description")}),
        // The home page uses the full site title, not the "%s | Kafle Samaaj" template
        title: {absolute: t("title")},
    };
}

/** Slides in the full-screen hero (its "All news" button leads to the rest). */
const HERO_SLIDES = 5;

export default async function HomePage({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);
    const t = await getTranslations();

    const [settings, posts, notices, about, message, committee, publications, albums, form, versions, family] = await Promise.all([
        getSettings(locale),
        getPosts(locale, null, 24),
        getPosts(locale, "notice", 10),
        getPage("about", locale),
        getPage("president-message", locale),
        getFeaturedCommittee(locale),
        getPublications(locale),
        getAlbums(locale),
        getPost("notice", BANSHABALI_FORM_NOTICE, locale),
        getBanshawaliVersions(locale),
        getFamilyUpdates(locale),
    ]);

    // Each post appears once: the newest posts with a photo lead the hero, and the
    // notice board leaves out any notice already shown there.
    const hero = posts.filter((p) => p.mainImage?.url).slice(0, HERO_SLIDES);
    const inHero = new Set(hero.map((p) => p.slug));
    const noticeBoard = notices.filter((p) => !inHero.has(p.slug)).slice(0, 6);

    const organizationJsonLd = {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: t("metadata.site_name"),
        alternateName: locale === "ne" ? "Kafle Samaaj" : "काफ्ले समाज",
        url: localizedUrl("/", locale),
        logo: `${SITE_URL}/assets/brand_icons/Brand.png`,
        ...(settings.email ? {email: settings.email} : {}),
        ...(settings.phones[0] ? {telephone: settings.phones[0]} : {}),
        address: {"@type": "PostalAddress", addressLocality: settings.address ?? "Kathmandu", addressCountry: "NP"},
        ...(settings.facebookUrl ? {sameAs: [settings.facebookUrl]} : {}),
    };

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c")}}/>

            <LatestHero posts={hero} locale={locale}/>
            <BanshabaliSection versions={versions} locale={locale} pdf={publications.find((p) => p.category === "banshawali")} formHref={form ? `/notices/${BANSHABALI_FORM_NOTICE}` : undefined}/>
            <NoticesAndFamilyFeed notices={noticeBoard} family={family} locale={locale}/>
            <AboutSection about={about} message={message}/>
            <CommitteeSection committee={committee} count={(await getPeopleSettings()).homeCount}/>

            {albums.length > 0 && (
                <Container className="flex flex-col gap-10 pb-20 md:pb-28">
                    <SectionHeader title={t("home.gallery_title")} action={<ViewAllLink href="/gallery">{t("home.view_gallery")}</ViewAllLink>}/>
                    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                        {albums.slice(0, 4).map((a) => (
                            <li key={a.slug}>
                                <AlbumCard album={a}/>
                            </li>
                        ))}
                    </ul>
                </Container>
            )}

            <DonateBand settings={settings}/>
        </>
    );
}
