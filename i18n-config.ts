export const i18n = {
    defaultLocale: "ne",
    labels: {
        "ne": "नेपा",
        "en": "Eng"
    },
    emojis: {
        "ne": "🇳🇵",
        "en": "🇺🇸"
    },
    locales: ["ne", "en"],
} as const;

export type Locale = (typeof i18n)["locales"][number];
