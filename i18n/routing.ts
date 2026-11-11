import {defineRouting} from "next-intl/routing";

export const routing = defineRouting({
    locales: ["ne", "en"],
    defaultLocale: "ne",
    // Every URL carries its language (/ne/…, /en/…) so each language version
    // is a distinct, crawlable URL with its own hreflang alternates.
    localePrefix: "always",
    // Nepali is the primary language of the site: "/" always goes to /ne
    // instead of guessing from the browser's Accept-Language header.
    localeDetection: false,
    // hreflang alternates are emitted as <link> tags (lib/seo.ts) and in sitemap.xml
    alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];

/** Per-locale metadata used for SEO tags and the language switcher. */
export const localeMeta: Record<Locale, {label: string; short: string; hreflang: string; ogLocale: string; dir: "ltr" | "rtl"}> = {
    ne: {label: "नेपाली", short: "ने", hreflang: "ne", ogLocale: "ne_NP", dir: "ltr"},
    en: {label: "English", short: "EN", hreflang: "en", ogLocale: "en_US", dir: "ltr"},
};

export const TIME_ZONE = "Asia/Kathmandu";
