import type {Metadata} from "next";
import {getPathname} from "@/i18n/navigation";
import {localeMeta, routing, type Locale} from "@/i18n/routing";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:1090").replace(/\/$/, "");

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
            locale: localeMeta[locale].ogLocale,
            alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => localeMeta[l].ogLocale),
            ...(image ? {images: [{url: image}]} : {}),
        },
        twitter: {
            card: image ? "summary_large_image" : "summary",
            title,
            description,
            ...(image ? {images: [image]} : {}),
        },
    };
}
