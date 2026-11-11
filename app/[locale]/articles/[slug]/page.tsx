import type {Metadata} from "next";
import type {Locale} from "@/i18n/routing";
import {PostDetailPage, postDetailMetadata, postStaticParams} from "@/components/post-pages";

type Props = {params: Promise<{locale: Locale; slug: string}>};

export function generateStaticParams() {
    return postStaticParams("article");
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale, slug} = await params;
    return postDetailMetadata("article", decodeURIComponent(slug), locale);
}

export default async function Page({params}: Props) {
    const {locale, slug} = await params;
    return <PostDetailPage type="article" slug={decodeURIComponent(slug)} locale={locale}/>;
}
