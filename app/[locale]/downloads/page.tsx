import {permanentRedirect} from "next/navigation";
import type {Locale} from "@/i18n/routing";

// Downloads now live under Publications.
export default async function Page({params}: {params: Promise<{locale: Locale}>}) {
    permanentRedirect(`/${(await params).locale}/publications`);
}
