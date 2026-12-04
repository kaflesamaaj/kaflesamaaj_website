"use client";

import {useTranslations} from "next-intl";
import {ChevronDown, FileDown} from "lucide-react";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";

export interface DownloadVersion {
    id: string;
    title: string;
    description?: string | null;
    /** Already formatted for the current locale. */
    date: string;
    size?: string;
    href: string;
}

const pill = "inline-flex h-12 items-center gap-2 text-small font-semibold text-foreground hover:bg-background/60";

/**
 * Split button: the main part downloads the latest Banshawali, the chevron
 * opens every available version (newest first).
 */
export function BanshawaliDownloads({versions}: {versions: DownloadVersion[]}) {
    const t = useTranslations("home");
    const [latest] = versions;
    if (!latest) return null;

    const main = (
        <a href={latest.href} title={`${latest.title} · ${latest.date}`} className={`${pill} ${versions.length > 1 ? "rounded-l-full pr-3 pl-5" : "rounded-full px-5"}`}>
            <FileDown className="size-4" aria-hidden/> {t("download_banshabali")}
        </a>
    );
    if (versions.length === 1) return main;

    return (
        <span className="inline-flex">
            {main}
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger aria-label={t("banshabali_versions")} className={`${pill} rounded-r-full pr-4 pl-1.5 outline-none data-[state=open]:bg-background/60`}>
                    <ChevronDown className="size-4" aria-hidden/>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" sideOffset={6} className="w-[min(22rem,calc(100vw-2rem))] rounded-xl p-1.5">
                    <DropdownMenuLabel className="px-3 pt-2 pb-1 text-meta font-semibold text-muted-foreground">{t("banshabali_versions")}</DropdownMenuLabel>
                    {versions.map((v, i) => (
                        <DropdownMenuItem key={v.id} asChild className="items-start rounded-lg px-3 py-2.5">
                            <a href={v.href} className="flex gap-3">
                                <FileDown className="mt-1 size-4 shrink-0 text-primary" aria-hidden/>
                                <span className="flex min-w-0 flex-col gap-0.5">
                                    <span className="flex flex-wrap items-center gap-2 font-semibold">
                                        {v.title}
                                        {i === 0 && <span className="rounded-full bg-primary-soft px-2 py-0.5 text-meta leading-none font-semibold text-primary-soft-foreground">{t("latest_version")}</span>}
                                    </span>
                                    <span className="text-meta text-muted-foreground">{[v.date, v.size].filter(Boolean).join(" · ")}</span>
                                    {v.description && <span className="line-clamp-2 text-meta text-foreground/75">{v.description}</span>}
                                </span>
                            </a>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </span>
    );
}
