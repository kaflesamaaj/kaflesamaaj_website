import type {Metadata} from "next";
import type {Locale} from "@/i18n/routing";
import {ContentPage, contentPageMetadata} from "@/components/content-page";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    return contentPageMetadata("introduction", (await params).locale);
}

export default async function Page({params}: Props) {
    return <ContentPage slug="introduction" locale={(await params).locale}/>;
}
