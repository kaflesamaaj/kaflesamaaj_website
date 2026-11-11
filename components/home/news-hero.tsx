"use client";

import Image from "next/image";
import {useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent} from "react";
import {useLocale, useTranslations} from "next-intl";
import {ArrowRight, ChevronLeft, ChevronRight} from "lucide-react";
import {Link} from "@/i18n/navigation";
import {FALLBACK_TONE, imageTone} from "@/lib/colors";
import {cn} from "@/lib/utils";

export interface NewsSlide {
    href: string;
    title: string;
    excerpt?: string | null;
    /** Already formatted for the current locale. */
    date: string;
    dateTime: string;
    /** "News", "Notice", … */
    kind: string;
    image: {url: string; alt?: string | null; lqip?: string | null};
}

/**
 * Full-screen showcase of the latest news and updates.
 *
 * Each slide is the photo with a gradient in a tone taken from that photo
 * (lib/colors.ts, computed in the browser from the inline blur preview), so
 * the overlay feels part of the image while keeping white text at AAA
 * contrast. Slides switch instantly (the site has no motion); swipe, arrow
 * keys, the arrows and the progress bars all navigate. Only the current and
 * neighbouring slides load their full image.
 */
export function NewsHero({slides, viewAllHref, viewAllLabel}: {slides: NewsSlide[]; viewAllHref: string; viewAllLabel: string}) {
    const t = useTranslations();
    const locale = useLocale();
    const n = slides.length;
    const [index, setIndex] = useState(0);
    const [tones, setTones] = useState<string[]>(() => slides.map(() => FALLBACK_TONE));
    // Slides whose full image may load: the current one and its neighbours, kept once loaded.
    const [mounted, setMounted] = useState<Set<number>>(() => new Set([0, 1 % n, (n - 1) % n]));
    const swipeX = useRef<number | null>(null);
    const swiped = useRef(false);

    useEffect(() => {
        let alive = true;
        slides.forEach((s, i) =>
            imageTone(s.image.url, s.image.lqip).then((tone) => {
                if (alive) setTones((prev) => (prev[i] === tone ? prev : prev.map((p, j) => (j === i ? tone : p))));
            }),
        );
        return () => {
            alive = false;
        };
    }, [slides]);

    const go = useCallback(
        (to: number) => {
            const i = (to + n) % n;
            setIndex(i);
            setMounted((prev) => {
                const next = new Set(prev);
                [i, (i + 1) % n, (i - 1 + n) % n].forEach((k) => next.add(k));
                return next.size === prev.size ? prev : next;
            });
        },
        [n],
    );

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "ArrowRight") go(index + 1);
        else if (e.key === "ArrowLeft") go(index - 1);
    };
    const onPointerDown = (e: PointerEvent) => {
        swiped.current = false;
        if (e.pointerType !== "mouse") swipeX.current = e.clientX;
    };
    const onPointerUp = (e: PointerEvent) => {
        if (swipeX.current === null) return;
        const dx = e.clientX - swipeX.current;
        swipeX.current = null;
        if (Math.abs(dx) > 50) {
            swiped.current = true; // the click that follows a swipe must not open a link
            go(index + (dx < 0 ? 1 : -1));
        }
    };

    // A swipe that starts on the title or summary must not also open the post.
    const openUnlessSwiped = (e: MouseEvent) => {
        if (swiped.current) e.preventDefault();
    };

    if (!n) return null;
    // Not Intl: Node and browsers disagree on Nepali digits, which breaks hydration.
    const num = (v: number) => {
        const s = String(v).padStart(2, "0");
        return locale === "ne" ? s.replace(/\d/g, (d) => "०१२३४५६७८९"[+d]) : s;
    };

    return (
        <section
            aria-roledescription="carousel"
            aria-label={t("home.featured")}
            data-header-dark
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            className="dark relative isolate grid w-full touch-pan-y overflow-hidden text-white md:block md:h-svh md:max-h-272 md:min-h-152"
            style={{backgroundColor: tones[index]}}
        >
            {slides.map((s, i) => {
                const active = i === index;
                return (
                    <article
                        key={s.href}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={t("home.slide_label", {current: i + 1, total: n})}
                        aria-hidden={!active}
                        inert={!active}
                        className={cn("relative col-start-1 row-start-1 flex flex-col pt-16 md:absolute md:inset-0 md:block md:pt-0", !active && "invisible")}
                        style={{"--tone": tones[i], backgroundColor: tones[i]} as CSSProperties}
                    >
                        {/*
                          * Small screens: the whole photo, full width at its own aspect ratio, just
                          * below the header, fading into the tone where the text starts. The blur
                          * preview sits in flow and gives the box the photo's shape before it loads.
                          * All slides share one grid cell, so the hero is as tall as its tallest
                          * slide (no empty band, no jump between slides).
                          * md and up: the photo covers the whole slide behind the text.
                          */}
                        {s.image.lqip && (
                            // Soft glow of the photo spilling into the tone behind the text (small screens)
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={s.image.lqip} alt="" aria-hidden className="absolute inset-0 size-full scale-125 object-cover opacity-45 blur-3xl md:hidden" style={{maskImage: "linear-gradient(to bottom, black 30%, transparent 85%)"}}/>
                        )}
                        <div className="hero-photo relative w-full shrink-0 overflow-hidden md:absolute md:inset-0">
                            {s.image.lqip ? (
                                // Instant, request-free preview while the photo loads
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={s.image.lqip} alt="" aria-hidden className="block h-auto max-h-[60svh] w-full scale-110 object-cover blur-2xl md:absolute md:inset-0 md:size-full md:max-h-none"/>
                            ) : (
                                <div aria-hidden className="aspect-video md:hidden"/>
                            )}
                            {mounted.has(i) && <Image src={s.image.url} alt={s.image.alt ?? ""} fill priority={i === 0} sizes="100vw" className="object-contain md:object-cover"/>}
                            <div className="hero-scrim absolute inset-0" aria-hidden/>
                        </div>
                        {/*
                          * Compact text block in the lower-left third so the photo stays the hero:
                          * meta (14px) → title (h2, or h3 when long) → one-line-ish summary (body) → actions (small).
                          * The photo itself is not a link (a tap there only swipes); the title, the
                          * summary and "Read more" open the post.
                          */}
                        <div className="pointer-events-none relative -mt-10 mx-auto flex w-full max-w-7xl flex-col justify-end px-4 pb-28 md:mt-0 md:h-full md:px-6 md:pb-32">
                            <div className="flex max-w-xl flex-col lg:max-w-2xl [&_a]:pointer-events-auto">
                                <p className="flex flex-wrap items-center gap-2.5 text-meta text-white/75">
                                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-white backdrop-blur-md">{s.kind}</span>
                                    <time dateTime={s.dateTime}>{s.date}</time>
                                </p>
                                <h2 className={cn("mt-4 line-clamp-3", s.title.length > 60 ? "text-h3" : "text-h2")}>
                                    <Link href={s.href} draggable={false} onClick={openUnlessSwiped} className="decoration-2 underline-offset-4 hover:underline">
                                        {s.title}
                                    </Link>
                                </h2>
                                {s.excerpt && (
                                    // Same destination as the title: kept out of the tab order and from assistive tech.
                                    <Link href={s.href} aria-hidden tabIndex={-1} draggable={false} onClick={openUnlessSwiped} className="mt-3 block max-w-xl text-body text-white/75 hover:text-white">
                                        <span className="line-clamp-2">{s.excerpt}</span>
                                    </Link>
                                )}
                                <div className="mt-6 flex flex-wrap gap-2.5">
                                    <Link href={s.href} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-small font-semibold text-(--tone) hover:bg-white/90">
                                        {t("common.read_more")} <ArrowRight className="size-4" aria-hidden/>
                                    </Link>
                                    <Link href={viewAllHref} className="inline-flex h-11 items-center rounded-full bg-white/15 px-5 text-small font-semibold text-white backdrop-blur-md hover:bg-white/25">
                                        {viewAllLabel}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </article>
                );
            })}

            {n > 1 && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0">
                    <div className="mx-auto flex max-w-7xl items-center gap-5 px-4 pb-8 md:gap-8 md:px-6 md:pb-10 [&_button]:pointer-events-auto">
                        <p className="shrink-0 text-small font-semibold tabular-nums" aria-hidden>
                            {num(index + 1)} <span className="text-white/50">/ {num(n)}</span>
                        </p>
                        <ol className="flex flex-1 gap-2">
                            {slides.map((s, i) => (
                                <li key={s.href} className="max-w-20 flex-1">
                                    <button type="button" onClick={() => go(i)} aria-label={t("home.go_to_slide", {n: i + 1})} aria-current={i === index} className="group block w-full py-3">
                                        <span className={cn("block h-1 rounded-full", i === index ? "bg-white" : "bg-white/30 group-hover:bg-white/60")}/>
                                    </button>
                                </li>
                            ))}
                        </ol>
                        <div className="flex shrink-0 gap-2">
                            <button type="button" onClick={() => go(index - 1)} aria-label={t("home.previous_slide")} className="grid size-11 place-items-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25">
                                <ChevronLeft className="size-5" aria-hidden/>
                            </button>
                            <button type="button" onClick={() => go(index + 1)} aria-label={t("home.next_slide")} className="grid size-11 place-items-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25">
                                <ChevronRight className="size-5" aria-hidden/>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
