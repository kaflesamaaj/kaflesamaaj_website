import {getTranslations} from "next-intl/server";
import {ArrowUpRight} from "lucide-react";
import type {Locale} from "@/i18n/routing";
import type {FamilyFeedData, FamilyUpdate} from "@/lib/content";
import {mukta, notoSerif} from "@/lib/fonts";
import {nepaliDigits} from "@/lib/digits";
import {type FamilyGroup, FamilyTabs} from "@/components/family/carousel";

/*
 * Beside the notice board: recent deaths (condolences) and births
 * (congratulations) from the Digital Banshabali, in two tabs, each an
 * auto-advancing carousel. Opening a slide paints the Banshabali's printable
 * card in the browser to zoom and save (components/family).
 */
export async function FamilyFeed({data, locale}: {data: FamilyFeedData; locale: Locale}) {
    const t = await getTranslations("home.family");
    const digits = (n: number) => (locale === "ne" ? nepaliDigits(String(n)) : String(n));
    const rite = (u: FamilyUpdate) => {
        if (!u.rite) return null;
        return u.kind === "death" ? t("mourning_day", {day: digits(u.rite.day), span: digits(u.rite.span)}) : t("days_old", {day: digits(u.rite.day)});
    };
    const group = (kind: FamilyUpdate["kind"], label: string): FamilyGroup => {
        const items = data.items.filter((u) => u.kind === kind);
        return {
            kind,
            label,
            count: digits(items.length),
            items,
            rites: items.map(rite),
            counters: items.map((_, i) => t("counter", {current: digits(i + 1), total: digits(items.length)})),
        };
    };
    const groups = [group("death", t("condolences")), group("birth", t("congratulations"))].filter((g) => g.items.length);

    return (
        <section aria-label={t("title")} className={`${notoSerif.variable} flex flex-col gap-4 lg:col-span-5`}>
            <FamilyTabs
                    groups={groups}
                    brand={data.brand}
                    faces={{serif: notoSerif.style.fontFamily, sans: mukta.style.fontFamily}}
                    labels={{
                        tabs: t("title"),
                        previous: t("previous"),
                        next: t("next"),
                        open: t("open_image"),
                        slide: t("slide"),
                        born: t("born"),
                        naming: t("naming"),
                        close: t("close"),
                        zoomIn: t("zoom_in"),
                        zoomOut: t("zoom_out"),
                        fit: t("fit"),
                        save: t("save"),
                        share: t("share"),
                        preparing: t("preparing"),
                        failed: t("failed"),
                    }}
                />
            {data.feedUrl && (
                <a href={data.feedUrl} target="_blank" rel="noopener" className="inline-flex w-fit items-center gap-1.5 px-1 text-small font-semibold text-primary hover:underline hover:underline-offset-4">
                    {t("view_all")} <ArrowUpRight className="size-4" aria-hidden/>
                </a>
            )}
        </section>
    );
}
