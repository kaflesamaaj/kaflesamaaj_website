import type {Metadata} from "next";
import type {Locale} from "@/i18n/routing";
import {ContentPage, contentPageMetadata} from "@/components/content-page";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
    return contentPageMetadata("history", (await params).locale);
}

export default async function Page({params}: Props) {
    return <ContentPage slug="history" locale={(await params).locale}/>;
}
