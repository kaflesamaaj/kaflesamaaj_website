import type {Metadata} from "next";
import type {Locale} from "@/i18n/routing";
import {PostListPage, postListMetadata} from "@/components/post-pages";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    return postListMetadata("notice", (await params).locale);
}

export default async function Page({params}: Props) {
    return <PostListPage type="notice" locale={(await params).locale}/>;
}
