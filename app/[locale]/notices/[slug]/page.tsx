import type {Metadata} from "next";
import type {Locale} from "@/i18n/routing";
import {PostDetailPage, postDetailMetadata, postStaticParams} from "@/components/post-pages";

type Props = {params: Promise<{locale: Locale; slug: string}>};

export function generateStaticParams() {
    return postStaticParams("notice");
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
    const {locale, slug} = await params;
    return postDetailMetadata("notice", decodeURIComponent(slug), locale);
}

export default async function Page({params}: Props) {
    const {locale, slug} = await params;
    return <PostDetailPage type="notice" slug={decodeURIComponent(slug)} locale={locale}/>;
}
