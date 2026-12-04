import type {Metadata} from "next";
import type {Locale} from "@/i18n/routing";
import {PostListPage, postListMetadata} from "@/components/post-pages";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    return postListMetadata("article", (await params).locale);
}

export default async function Page({params}: Props) {
    return <PostListPage type="article" locale={(await params).locale}/>;
}
