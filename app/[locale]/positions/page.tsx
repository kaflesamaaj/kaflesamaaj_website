import type {Metadata} from "next";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {ArrowRight} from "lucide-react";
import type {Locale} from "@/i18n/routing";
import {Link} from "@/i18n/navigation";
import {getPostOverview} from "@/lib/content";
import {nepaliDigits} from "@/lib/digits";
import {pageMetadata} from "@/lib/seo";
import {cn} from "@/lib/utils";
import {Container, EmptyState, PageHeader} from "@/components/page-shell";
import {PersonAvatar} from "@/components/people";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale} = await params;
    const t = await getTranslations({locale, namespace: "positions"});
    return pageMetadata({locale, path: "/positions", title: t("title"), description: t("description")});
}

/** Every post, most senior first, with a glimpse of who holds it now. Each opens the post's history. */
export default async function Page({params}: Props) {
    const {locale} = await params;
    setRequestLocale(locale);
    const [t, posts] = await Promise.all([getTranslations(), getPostOverview(locale)]);
    const n = (v: number) => (locale === "ne" ? nepaliDigits(String(v)) : String(v));

    return (
        <>
            <PageHeader title={t("positions.title")} description={t("positions.description")} crumbs={[{label: t("nav.positions")}]}/>
            <Container className="py-10 md:py-14">
                {posts.length === 0 ? (
                    <EmptyState>{t("positions.empty")}</EmptyState>
                ) : (
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.map((p) => (
                            <li key={p.slug}>
                                <Link
                                    href={`/positions/${p.slug}`}
                                    className={cn(
                                        "group flex h-full flex-col gap-5 rounded-2xl p-5 transition-[background-color,transform] duration-200 active:scale-[0.99]",
                                        p.isLeadership ? "bg-primary-soft hover:bg-primary-soft/70" : "bg-surface hover:bg-surface-strong",
                                    )}
                                >
                                    <span className="flex items-start justify-between gap-3">
                                        <span className="flex flex-col gap-1">
                                            <span className="text-h3 group-hover:text-primary">{p.title}</span>
                                            <span className="text-small text-muted-foreground">
                                                {p.currentHolders > 0 ? t("positions.current_count", {n: n(p.currentHolders)}) : t("positions.vacant")}
                                            </span>
                                        </span>
                                        <ArrowRight className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden/>
                                    </span>
                                    {p.holders.length > 0 && (
                                        <span className="mt-auto flex items-center">
                                            {p.holders.slice(0, 5).map((h, i) => (
                                                <PersonAvatar key={h.slug} person={h} className={cn("size-10 rounded-full ring-2 ring-background", i > 0 && "-ml-2")}/>
                                            ))}
                                            {p.currentHolders > 5 && <span className="ml-2 text-meta text-muted-foreground">+{n(p.currentHolders - 5)}</span>}
                                        </span>
                                    )}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </Container>
        </>
    );
}
