import type {Metadata} from "next";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {Mail} from "lucide-react";
import type {Locale} from "@/i18n/routing";
import {Link} from "@/i18n/navigation";
import {getMembers} from "@/lib/content";
import {pageMetadata} from "@/lib/seo";
import {Container, PageHeader} from "@/components/page-shell";
import {MembersDirectory} from "@/components/members-directory";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "pages.members"});
    return pageMetadata({locale, path: "/members", title: t("title"), description: t("description")});
}

export default async function Page({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);
    const t = await getTranslations();
    const members = await getMembers(locale, "members");

    return (
        <>
            <PageHeader title={t("pages.members.title")} description={t("pages.members.description")} crumbs={[{label: t("nav.members")}]}/>
            <Container className="flex flex-col gap-14 py-10 md:py-14">
                <MembersDirectory members={members}/>
                <aside className="bg-tint flex flex-col items-start gap-4 rounded-[2rem] p-6 md:flex-row md:items-center md:justify-between md:p-10">
                    <div>
                        <h2 className="text-h3">{t("members.join_title")}</h2>
                        <p className="text-foreground/75">{t("members.join_description")}</p>
                    </div>
                    <Link href="/contact" className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 font-semibold text-background hover:bg-foreground/85">
                        <Mail className="size-4" aria-hidden/> {t("nav.contact")}
                    </Link>
                </aside>
            </Container>
        </>
    );
}
