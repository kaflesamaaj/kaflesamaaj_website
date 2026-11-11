import type {SVGProps} from "react";
import {getLocale, getTranslations} from "next-intl/server";
import {Mail, MapPin, Phone} from "lucide-react";
import {Link} from "@/i18n/navigation";
import {localeMeta, routing, type Locale} from "@/i18n/routing";
import {BANSHABALI_PAGE, MAIN_NAV, type NavLink} from "@/lib/navigation";
import {getSettings} from "@/lib/content";
import {BrandLogo} from "@/components/brand-logo";

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
            <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07"/>
        </svg>
    );
}

export async function SiteFooter() {
    const t = await getTranslations();
    const locale = (await getLocale()) as Locale;
    const settings = await getSettings(locale);

    // One column per header menu; Donate and the Digital Banshabali join the Organisation column.
    const columns: {key: string; title: string; items: NavLink[]}[] = MAIN_NAV.map((g) => ({
        key: g.key,
        title: t(`nav.${g.key}`),
        items: g.key === "organisation_group" ? [...g.items, {key: "donate", href: "/donate"}] : g.items,
    }));

    return (
        <footer className="mt-auto">
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:px-6 lg:grid-cols-12">
                <div className="flex flex-col gap-5 lg:col-span-4">
                    <Link href="/" aria-label={t("nav.home")} className="w-fit rounded-lg">
                        <BrandLogo label={t("metadata.site_name")} size={44}/>
                    </Link>
                    <p className="max-w-sm text-small text-muted-foreground">{t("footer.about_text")}</p>
                    <address className="flex flex-col gap-2.5 text-small not-italic">
                        {settings.phones.map((p) => (
                            <a key={p} href={`tel:${p}`} className="flex w-fit items-center gap-3 hover:text-primary">
                                <Phone className="size-4 text-muted-foreground"/> {p}
                            </a>
                        ))}
                        {settings.email && (
                            <a href={`mailto:${settings.email}`} className="flex w-fit items-center gap-3 hover:text-primary">
                                <Mail className="size-4 text-muted-foreground"/> {settings.email}
                            </a>
                        )}
                        {settings.address && (
                            <span className="flex items-center gap-3">
                                <MapPin className="size-4 text-muted-foreground"/> {settings.address}
                            </span>
                        )}
                    </address>
                </div>

                <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
                    {columns.map((col) => (
                        <div key={col.key} className="flex flex-col gap-4">
                            <h2 className="text-small font-semibold text-foreground">{col.title}</h2>
                            <ul className="flex flex-col gap-2.5 text-small">
                                {col.items.map((item) => (
                                    <li key={item.key}>
                                        <Link href={item.href} className="text-muted-foreground hover:text-primary">
                                            {t(`nav.${item.key}`)}
                                        </Link>
                                    </li>
                                ))}
                                {col.key === "organisation_group" && (
                                    <li>
                                        <Link href={BANSHABALI_PAGE} className="font-medium text-primary hover:underline">
                                            {t("nav.digital_banshabali")}
                                        </Link>
                                    </li>
                                )}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            <div>
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 pt-2 pb-8 text-meta text-muted-foreground md:px-6">
                    <p>
                        © {new Date().getFullYear()} {t("metadata.site_name")}. {t("footer.rights")}
                    </p>
                    <div className="flex items-center gap-4">
                        <ul className="flex gap-3" aria-label={t("language.label")}>
                            {routing.locales.map((l) => (
                                <li key={l}>
                                    <Link href="/" locale={l} hrefLang={localeMeta[l].hreflang} lang={localeMeta[l].hreflang} className={l === locale ? "font-semibold text-foreground" : "hover:text-foreground"}>
                                        {localeMeta[l].label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        {settings.facebookUrl && (
                            <a href={settings.facebookUrl} target="_blank" rel="noopener" aria-label={t("footer.facebook")} title={t("footer.facebook")} className="rounded-full p-2 hover:text-primary">
                                <FacebookIcon className="size-5"/>
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </footer>
    );
}
