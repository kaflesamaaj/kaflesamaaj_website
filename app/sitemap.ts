import type {MetadataRoute} from "next";
import {localeMeta, routing} from "@/i18n/routing";
import {localizedUrl} from "@/lib/seo";
import {getAllSlugs, getPostOverview} from "@/lib/content";
import {POST_ROUTES} from "@/components/cards";

const STATIC_PATHS = [
    "/",
    "/about",
    "/introduction",
    "/history",
    "/founders",
    "/notices",
    "/news",
    "/articles",
    "/committees",
    "/positions",
    "/members",
    "/publications",
    "/gallery",
    "/donate",
    "/contact",
    "/digital-kafle-banshabali",
];

/** One entry per page and language, each listing its other-language alternates (hreflang). */
function entry(path: string, lastModified?: string): MetadataRoute.Sitemap {
    const languages = Object.fromEntries(routing.locales.map((l) => [localeMeta[l].hreflang, localizedUrl(path, l)]));
    return routing.locales.map((locale) => ({
        url: localizedUrl(path, locale),
        lastModified,
        alternates: {languages},
    }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [s, posts] = await Promise.all([getAllSlugs(), getPostOverview("ne")]);
    return [
        ...STATIC_PATHS.flatMap((p) => entry(p)),
        ...s.posts.flatMap((p) => entry(`${POST_ROUTES[p.postType]}/${p.slug}`, p._updatedAt)),
        ...posts.flatMap((p) => entry(`/positions/${p.slug}`)),
        ...s.committees.flatMap((c) => entry(`/committees/${c.slug}`, c._updatedAt)),
        ...s.people.flatMap((p) => entry(`/people/${p.slug}`, p._updatedAt)),
        ...s.albums.flatMap((a) => entry(`/gallery/${a.slug}`, a._updatedAt)),
    ];
}
