import {permanentRedirect} from "next/navigation";
import type {Locale} from "@/i18n/routing";

// "Posts" was split into News, Notices and Articles.
export default async function Page({params}: {params: Promise<{locale: Locale}>}) {
    permanentRedirect(`/${(await params).locale}/news`);
}
