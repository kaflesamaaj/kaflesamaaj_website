import type {Metadata} from "next";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {Mail, MapPin, Phone} from "lucide-react";
import type {Locale} from "@/i18n/routing";
import {getSettings} from "@/lib/content";
import {pageMetadata} from "@/lib/seo";
import {Container, PageHeader} from "@/components/page-shell";
import {FacebookIcon} from "@/components/site-footer";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "pages.contact"});
    return pageMetadata({locale, path: "/contact", title: t("title"), description: t("description")});
}

export default async function Page({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);
    const t = await getTranslations();
    const s = await getSettings(locale);
    const mapHref = s.mapUrl || (s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : null);

    const tile = "flex flex-col items-start";
    const icon = "grid size-14 place-items-center rounded-2xl bg-icon text-primary";
    const action = "mt-5 inline-flex h-11 w-fit items-center rounded-full bg-primary px-5 text-small font-semibold text-primary-foreground hover:bg-primary/90";

    return (
        <>
            <PageHeader title={t("pages.contact.title")} description={t("pages.contact.description")} crumbs={[{label: t("nav.contact")}]}/>
            <Container className="grid gap-x-12 gap-y-14 py-12 sm:grid-cols-2 md:py-16 lg:grid-cols-3">
                {s.phones.length > 0 && (
                    <section className={tile}>
                        <span className={icon}>
                            <Phone className="size-6" aria-hidden/>
                        </span>
                        <h2 className="mt-5 text-small font-semibold text-muted-foreground">{t("contact.phone")}</h2>
                        <ul className="mt-1.5 flex flex-col gap-0.5">
                            {s.phones.map((p) => (
                                <li key={p}>
                                    <a href={`tel:${p}`} className="text-h3 hover:text-primary">
                                        {p}
                                    </a>
                                </li>
                            ))}
                        </ul>
                        <a href={`tel:${s.phones[0]}`} className={action}>
                            {t("contact.call")}
                        </a>
                    </section>
                )}
                {s.email && (
                    <section className={tile}>
                        <span className={icon}>
                            <Mail className="size-6" aria-hidden/>
                        </span>
                        <h2 className="mt-5 text-small font-semibold text-muted-foreground">{t("contact.email")}</h2>
                        <a href={`mailto:${s.email}`} className="mt-1.5 text-h3 break-all hover:text-primary">
                            {s.email}
                        </a>
                        <a href={`mailto:${s.email}`} className={action}>
                            {t("contact.write")}
                        </a>
                    </section>
                )}
                {s.address && (
                    <section className={tile}>
                        <span className={icon}>
                            <MapPin className="size-6" aria-hidden/>
                        </span>
                        <h2 className="mt-5 text-small font-semibold text-muted-foreground">{t("contact.address")}</h2>
                        <p className="mt-1.5 text-h3">{s.address}</p>
                        {mapHref && (
                            <a href={mapHref} target="_blank" rel="noopener" className={action}>
                                {t("contact.show_in_maps")}
                            </a>
                        )}
                    </section>
                )}
                {s.facebookUrl && (
                    <a href={s.facebookUrl} target="_blank" rel="noopener" className="flex w-fit items-center gap-3 hover:text-primary sm:col-span-2 lg:col-span-3">
                        <FacebookIcon className="size-8 text-[#1877f2]"/>
                        <span className="text-title">{t("footer.facebook")}</span>
                    </a>
                )}
            </Container>
        </>
    );
}
