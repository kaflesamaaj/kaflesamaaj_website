"use client";

import {useCallback, useEffect, useState} from "react";
import Image from "next/image";
import {useTranslations} from "next-intl";
import {ChevronLeft, ChevronRight, X} from "lucide-react";
import type {Img} from "@/lib/content";
import {Dialog, DialogContent, DialogTitle} from "@/components/ui/dialog";

/**
 * Photo grid with a full-screen viewer. The viewer opens and changes photos
 * instantly (no transitions); ← / → keys and on-screen buttons navigate.
 */
export function PhotoGrid({photos, title}: {photos: Img[]; title: string}) {
    const t = useTranslations("gallery");
    const [index, setIndex] = useState<number | null>(null);
    const open = index !== null;

    const go = useCallback((delta: number) => setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length)), [photos.length]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, go]);

    const current = index !== null ? photos[index] : null;

    return (
        <>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {photos.map((p, i) => (
                    <li key={p.url}>
                        <button type="button" onClick={() => setIndex(i)} className="relative block aspect-square w-full overflow-hidden rounded-xl bg-surface hover:opacity-90">
                            <Image src={p.url} alt={p.alt ?? `${title} ${i + 1}`} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-cover"/>
                        </button>
                    </li>
                ))}
            </ul>

            <Dialog open={open} onOpenChange={(o) => !o && setIndex(null)}>
                <DialogContent showCloseButton={false} className="flex h-dvh max-h-none w-screen max-w-none flex-col gap-0 rounded-none bg-black p-0 text-white sm:max-w-none">
                    <DialogTitle className="sr-only">{title}</DialogTitle>
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                        <span className="text-meta text-white/80">{index !== null && t("photo_of", {current: index + 1, total: photos.length})}</span>
                        <button type="button" onClick={() => setIndex(null)} aria-label={t("close")} className="grid size-11 place-items-center rounded-full hover:bg-white/15">
                            <X className="size-6"/>
                        </button>
                    </div>
                    <div className="relative flex-1">
                        {current && <Image key={current.url} src={current.url} alt={current.alt ?? title} fill sizes="100vw" className="object-contain" priority/>}
                        {photos.length > 1 && (
                            <>
                                <button type="button" onClick={() => go(-1)} aria-label={t("previous")} className="absolute top-1/2 left-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/50 hover:bg-white/20 md:left-4">
                                    <ChevronLeft className="size-7"/>
                                </button>
                                <button type="button" onClick={() => go(1)} aria-label={t("next")} className="absolute top-1/2 right-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/50 hover:bg-white/20 md:right-4">
                                    <ChevronRight className="size-7"/>
                                </button>
                            </>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
