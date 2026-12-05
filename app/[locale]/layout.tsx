import type {Metadata, Viewport} from "next";
import type {ReactNode} from "react";
import {notFound} from "next/navigation";
import {hasLocale, NextIntlClientProvider} from "next-intl";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {localeMeta, routing} from "@/i18n/routing";
import {INDEXABLE, SITE_URL} from "@/lib/seo";
import {ThemeProvider} from "@/components/theme-provider";
import {TooltipProvider} from "@/components/ui/tooltip";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {akshar, mukta} from "@/lib/fonts";
import "../globals.css";

export function generateStaticParams() {
    return routing.locales.map((locale) => ({locale}));
}

type Props = {children: ReactNode; params: Promise<{locale: string}>};

export async function generateMetadata({params}: Omit<Props, "children">): Promise<Metadata> {
    const {locale} = await params;
    if (!hasLocale(routing.locales, locale)) return {};
    const t = await getTranslations({locale, namespace: "metadata"});

    return {
        metadataBase: new URL(SITE_URL),
        title: {default: t("title"), template: `%s | ${t("site_name")}`},
        description: t("description"),
        keywords: t("keywords"),
        applicationName: t("site_name"),
        icons: {icon: "/assets/brand_icons/Brand.png"},
        robots: {index: INDEXABLE, follow: INDEXABLE},
        openGraph: {siteName: t("site_name"), locale: localeMeta[locale].ogLocale, type: "website"},
    };
}

export const viewport: Viewport = {
    themeColor: [
        {media: "(prefers-color-scheme: light)", color: "#fbf9f6"},
        {media: "(prefers-color-scheme: dark)", color: "#100c0d"},
    ],
};

export default async function LocaleLayout({children, params}: Props) {
    const {locale} = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);

    return (
        // suppressHydrationWarning: next-themes sets the theme class before React hydrates
        <html lang={localeMeta[locale].hreflang} dir={localeMeta[locale].dir} className={`${akshar.variable} ${mukta.variable}`} suppressHydrationWarning>
            <body className="flex min-h-screen flex-col">
                <ThemeProvider>
                    <NextIntlClientProvider>
                        <TooltipProvider>
                            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
                                {locale === "ne" ? "मुख्य सामग्रीमा जानुहोस्" : "Skip to content"}
                            </a>
                            <SiteHeader/>
                            <main id="main" className="flex-1 pb-16">
                                {children}
                            </main>
                            <SiteFooter/>
                        </TooltipProvider>
                    </NextIntlClientProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
