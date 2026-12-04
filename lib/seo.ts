import type {Metadata} from "next";
import {getPathname} from "@/i18n/navigation";
import {localeMeta, routing, type Locale} from "@/i18n/routing";
import ne from "@/messages/ne.json";
import en from "@/messages/en.json";

/**
 * Public origin. NEXT_PUBLIC_SITE_URL wins; on Vercel without it, the project's
 * production domain; localhost only for local development.
 */
export const SITE_URL = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:1090")
).replace(/\/$/, "");

/** Only the production deploy may be indexed: Vercel preview/development deploys are noindex. */
export const INDEXABLE = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";

const SITE_NAME: Record<Locale, string> = {ne: ne.metadata.site_name, en: en.metadata.site_name};
// Shared when a page has no image of its own (a page's openGraph replaces the layout's, so it's set here).
const DEFAULT_IMAGE = {url: "/assets/banshabali/tree.webp", width: 1708, height: 1000};

/** Absolute URL of `path` in `locale`, e.g. ("/posts", "en") → https://…/en/posts */
export function localizedUrl(path: string, locale: Locale) {
    return SITE_URL + getPathname({href: path, locale});
}

/**
 * Canonical + hreflang alternates for a page that exists in every locale.
 * Search engines use these to serve the right language and to avoid treating
 * the Nepali and English versions as duplicate content.
 */
export function localeAlternates(path: string, locale: Locale): Metadata["alternates"] {
    const languages: Record<string, string> = {};
    for (const l of routing.locales) {
        languages[localeMeta[l].hreflang] = localizedUrl(path, l);
    }
    languages["x-default"] = localizedUrl(path, routing.defaultLocale);

    return {canonical: localizedUrl(path, locale), languages};
}

interface PageMetaInput {
    locale: Locale;
    path: string;
    title?: string;
    description?: string;
    image?: string;
}

/** Full per-page metadata: title, description, canonical, hreflang, Open Graph, Twitter. */
export function pageMetadata({locale, path, title, description, image}: PageMetaInput): Metadata {
    const url = localizedUrl(path, locale);
    return {
        title,
        description,
        alternates: localeAlternates(path, locale),
        openGraph: {
            type: "website",
            url,
            title,
            description,
            siteName: SITE_NAME[locale],
            locale: localeMeta[locale].ogLocale,
            alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => localeMeta[l].ogLocale),
            images: [image ? {url: image} : DEFAULT_IMAGE],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [image ?? DEFAULT_IMAGE.url],
        },
    };
}
