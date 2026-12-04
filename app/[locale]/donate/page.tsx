import type {Metadata} from "next";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {Mail, Phone} from "lucide-react";
import type {Locale} from "@/i18n/routing";
import {getSettings} from "@/lib/content";
import {pageMetadata} from "@/lib/seo";
import {Container, PageHeader} from "@/components/page-shell";
import {BankCard} from "@/components/bank-card";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "pages.donate"});
    return pageMetadata({locale, path: "/donate", title: t("title"), description: t("description")});
}

export default async function Page({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);
    const t = await getTranslations();
    const s = await getSettings(locale);

    return (
        <>
            <PageHeader title={t("pages.donate.title")} description={t("pages.donate.description")} crumbs={[{label: t("nav.donate")}]}/>
            <Container className="grid gap-12 py-12 md:py-16 lg:grid-cols-12">
                <div className="flex flex-col gap-8 lg:col-span-7">
                    <p className="prose-content">{s.donationNote || t("donate.intro")}</p>

                    <BankCard bank={s.bank}/>
                </div>

                <aside className="flex flex-col gap-4 lg:col-span-4 lg:col-start-9">
                    <h2 className="text-h3">{t("donate.after_title")}</h2>
                    <p className="text-small text-muted-foreground">{t("donate.after_description")}</p>
                    <ul className="flex flex-col gap-2">
                        {s.email && (
                            <li>
                                <a href={`mailto:${s.email}`} className="flex w-fit items-center gap-3 py-1 font-medium hover:text-primary">
                                    <Mail className="size-5 text-primary" aria-hidden/> {s.email}
                                </a>
                            </li>
                        )}
                        {s.phones.map((p) => (
                            <li key={p}>
                                <a href={`tel:${p}`} className="flex w-fit items-center gap-3 py-1 font-medium hover:text-primary">
                                    <Phone className="size-5 text-primary" aria-hidden/> {p}
                                </a>
                            </li>
                        ))}
                    </ul>
                </aside>
            </Container>
        </>
    );
}
