import type {Metadata} from "next";
import {getTranslations, setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {getMembers} from "@/lib/content";
import {pageMetadata} from "@/lib/seo";
import {Container, EmptyState, PageHeader} from "@/components/page-shell";
import {PersonCard} from "@/components/cards";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "pages.founders"});
    return pageMetadata({locale, path: "/founders", title: t("title"), description: t("description")});
}

export default async function Page({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);
    const t = await getTranslations();
    const founders = await getMembers(locale, "founders");

    return (
        <>
            <PageHeader title={t("pages.founders.title")} description={t("pages.founders.description")} crumbs={[{label: t("nav.about_group"), href: "/about"}, {label: t("nav.founders")}]}/>
            <Container className="py-10 md:py-14">
                {founders.length === 0 ? (
                    <EmptyState>{t("posts.empty")}</EmptyState>
                ) : (
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {founders.map((p) => (
                            <li key={p.slug}>
                                <PersonCard person={p} role={t("members.founder")} size="lg"/>
                            </li>
                        ))}
                    </ul>
                )}
            </Container>
        </>
    );
}
