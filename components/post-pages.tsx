import type {Metadata} from "next";
import Image from "next/image";
import {notFound} from "next/navigation";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {Download, ExternalLink, FileText, ImageIcon} from "lucide-react";
import type {Locale} from "@/i18n/routing";
import type {PostType} from "@/content/types";
import {getAllSlugs, getPost, getPosts} from "@/lib/content";
import {formatDate} from "@/lib/dates";
import {pageMetadata} from "@/lib/seo";
import {Container, EmptyState, PageHeader, SectionHeader, ViewAllLink} from "@/components/page-shell";
import {NoticeFeature, NoticeRow, NoticeTile, POST_ROUTES, PostCard} from "@/components/cards";
import {PortableBody} from "@/components/portable-body";
import {TranslationNote} from "@/components/translation-note";

/*
 * News, notices and articles share one list template and one detail template.
 * Notices are shown as a dense, date-first list; news and articles as cards.
 */

const KEYS = {news: "news", notice: "notices", article: "articles"} as const;
const RELATED = {news: "related_news", notice: "related_notices", article: "related_articles"} as const;

export async function postListMetadata(type: PostType, locale: Locale): Promise<Metadata> {
    const t = await getTranslations({locale, namespace: `pages.${KEYS[type]}`});
    return pageMetadata({locale, path: POST_ROUTES[type], title: t("title"), description: t("description")});
}

export async function PostListPage({type, locale}: {type: PostType; locale: Locale}) {
    setRequestLocale(locale);
    const t = await getTranslations();
    const posts = await getPosts(locale, type);
    const key = KEYS[type];

    return (
        <>
            <PageHeader title={t(`pages.${key}.title`)} description={t(`pages.${key}.description`)} crumbs={[{label: t("nav.updates_group")}, {label: t(`nav.${key}`)}]}/>
            <Container className="py-10 md:py-14">
                {posts.length === 0 ? (
                    <EmptyState>{t("posts.empty")}</EmptyState>
                ) : type === "notice" ? (
                    <div className="flex flex-col gap-3">
                        <NoticeFeature post={posts[0]} locale={locale}/>
                        {posts.length > 1 && (
                            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {posts.slice(1).map((p) => (
                                    <li key={p.slug}>
                                        <NoticeTile post={p} locale={locale}/>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col gap-12">
                        <PostCard post={posts[0]} locale={locale} featured/>
                        {posts.length > 1 && (
                            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                                {posts.slice(1).map((p) => (
                                    <li key={p.slug}>
                                        <PostCard post={p} locale={locale}/>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
            </Container>
        </>
    );
}

export async function postStaticParams(type: PostType) {
    const {posts} = await getAllSlugs();
    return posts.filter((p) => p.postType === type).map((p) => ({slug: p.slug}));
}

export async function postDetailMetadata(type: PostType, slug: string, locale: Locale): Promise<Metadata> {
    const post = await getPost(type, slug, locale);
    if (!post) return {};
    return {
        ...pageMetadata({locale, path: `${POST_ROUTES[type]}/${slug}`, title: post.title, description: post.seoDescription ?? post.excerpt ?? undefined, image: post.mainImage?.url}),
    };
}

function attachmentIcon(mime?: string | null, url?: string) {
    if (mime?.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(url ?? "")) return ImageIcon;
    return FileText;
}

export async function PostDetailPage({type, slug, locale}: {type: PostType; slug: string; locale: Locale}) {
    setRequestLocale(locale);
    const post = await getPost(type, slug, locale);
    if (!post) notFound();
    const t = await getTranslations();
    const key = KEYS[type];
    const others = (await getPosts(locale, type, 6)).filter((p) => p.slug !== slug).slice(0, 4);

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": type === "news" ? "NewsArticle" : "Article",
        headline: post.title,
        datePublished: post.publishedAt,
        ...(post.author ? {author: {"@type": "Person", name: post.author}} : {}),
        ...(post.mainImage?.url ? {image: [post.mainImage.url]} : {}),
        inLanguage: post.bodyLocale,
    };

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd).replace(/</g, "\\u003c")}}/>
            <PageHeader title={post.title} crumbs={[{label: t(`nav.${key}`), href: POST_ROUTES[type]}, {label: post.title}]}>
                <p className="flex flex-wrap gap-x-5 gap-y-1 text-small text-muted-foreground">
                    <span>
                        {t("posts.published")}: <time dateTime={post.publishedAt} className="font-medium text-foreground">{formatDate(post.publishedAt, locale)}</time>
                    </span>
                    {post.author && (
                        <span>
                            {t("posts.by")}: <span className="font-medium text-foreground">{post.author}</span>
                        </span>
                    )}
                </p>
            </PageHeader>

            <Container className="grid gap-12 py-10 md:py-14 lg:grid-cols-12">
                <article className="lg:col-span-8" lang={post.bodyLocale}>
                    <TranslationNote locale={locale} bodyLocale={post.bodyLocale}/>

                    {post.attachments.length > 0 && (
                        <section aria-labelledby="attachments" className="bg-tint mb-10 rounded-[1.5rem] p-5 md:p-6">
                            <h2 id="attachments" className="mb-2 text-title">
                                {t("posts.attachments")}
                            </h2>
                            <ul className="flex flex-col gap-2">
                                {post.attachments.map((a) => {
                                    const Icon = attachmentIcon(a.mimeType, a.url);
                                    return (
                                        <li key={a.url} className="flex flex-wrap items-center gap-3 py-2">
                                            <Icon className="size-5 shrink-0 text-primary" aria-hidden/>
                                            <span className="min-w-0 flex-1 font-medium">{a.title}</span>
                                            <span className="flex gap-2">
                                                <a href={a.url} target="_blank" rel="noopener" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-small font-semibold hover:bg-background/70">
                                                    <ExternalLink className="size-4" aria-hidden/> {t("posts.open")}
                                                </a>
                                                <a href={a.url} download className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-small font-semibold text-background hover:bg-foreground/85">
                                                    <Download className="size-4" aria-hidden/> {t("posts.download")}
                                                </a>
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    )}

                    {post.mainImage?.url && (
                        <a href={post.mainImage.url} target="_blank" rel="noopener" className="mb-8 block">
                            <Image
                                src={post.mainImage.url}
                                alt={post.mainImage.alt ?? post.title}
                                width={1200}
                                height={800}
                                priority
                                sizes="(min-width: 1024px) 60vw, 100vw"
                                className="h-auto max-h-[40rem] w-full rounded-[1.5rem] object-contain"
                            />
                        </a>
                    )}
                    <PortableBody value={post.body}/>
                </article>

                {others.length > 0 && (
                    <aside className="flex flex-col gap-4 lg:col-span-4">
                        <SectionHeader title={t(`posts.${RELATED[type]}`)}/>
                        <ul className="flex flex-col">
                            {others.map((p) => (
                                <li key={p.slug}>
                                    <NoticeRow post={p} locale={locale}/>
                                </li>
                            ))}
                        </ul>
                        <div>
                            <ViewAllLink href={POST_ROUTES[type]}>{t("common.view_all")}</ViewAllLink>
                        </div>
                    </aside>
                )}
            </Container>
        </>
    );
}
