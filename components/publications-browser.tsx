"use client";

import {useState} from "react";
import Image from "next/image";
import {useTranslations} from "next-intl";
import {ExternalLink, FileText, ImageIcon} from "lucide-react";
import type {DocumentCategory} from "@/content/types";
import {cn} from "@/lib/utils";

export interface PublicationItem {
    slug: string;
    category: DocumentCategory;
    title: string;
    description?: string | null;
    date?: string | null;
    coverUrl?: string | null;
    fileUrl: string;
    isImage: boolean;
}

/** Category chips + document cards. Only categories that have documents get a chip. */
export function PublicationsBrowser({items, categories}: {items: PublicationItem[]; categories: DocumentCategory[]}) {
    const t = useTranslations("publications");
    const [active, setActive] = useState<DocumentCategory | "all">("all");
    const shown = active === "all" ? items : items.filter((i) => i.category === active);

    return (
        <div className="flex flex-col gap-8">
            <div role="tablist" aria-label={t("all")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
                {(["all", ...categories] as const).map((c) => (
                    <button
                        key={c}
                        role="tab"
                        type="button"
                        aria-selected={active === c}
                        onClick={() => setActive(c)}
                        className={cn(
                            "h-10 shrink-0 rounded-full px-4 font-medium whitespace-nowrap",
                            active === c ? "bg-foreground text-background" : "text-foreground/75 hover:bg-surface hover:text-foreground",
                        )}
                    >
                        {c === "all" ? t("all") : t(`categories.${c}`)}
                        <span className="ml-1.5 opacity-70">{c === "all" ? items.length : items.filter((i) => i.category === c).length}</span>
                    </button>
                ))}
            </div>

            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" role="tabpanel">
                {shown.map((d) => {
                    const Icon = d.isImage ? ImageIcon : FileText;
                    return (
                        <li key={d.slug}>
                            <a href={d.fileUrl} target="_blank" rel="noopener" className="group flex h-full flex-col gap-4">
                                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-icon">
                                    {d.coverUrl ? (
                                        <Image src={d.coverUrl} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover"/>
                                    ) : (
                                        <Icon className="absolute inset-0 m-auto size-12 text-primary/50" aria-hidden/>
                                    )}
                                </div>
                                <div className="flex flex-1 flex-col gap-2">
                                    <p className="eyebrow">{t(`categories.${d.category}`)}</p>
                                    <h3 className="text-title group-hover:text-primary">{d.title}</h3>
                                    {d.date && <p className="text-meta text-muted-foreground">{d.date}</p>}
                                    {d.description && <p className="line-clamp-3 text-small text-muted-foreground">{d.description}</p>}
                                    <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-small font-semibold text-primary">
                                        <Icon className="size-4" aria-hidden/> {d.isImage ? t("open_image") : t("open_pdf")} <ExternalLink className="size-3.5" aria-hidden/>
                                    </span>
                                </div>
                            </a>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
