"use client";

import Image from "next/image";
import {flushSync} from "react-dom";
import {useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type TransitionEvent} from "react";
import {useLocale, useTranslations} from "next-intl";
import {ArrowRight, ChevronLeft, ChevronRight} from "lucide-react";
import {Link} from "@/i18n/navigation";
import {FALLBACK_TONE, imageTone} from "@/lib/colors";
import {cn} from "@/lib/utils";
import {useCarouselHold} from "@/lib/use-carousel-hold";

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
 * contrast. Only the current and neighbouring slides load their full image.
 *
 * It advances on its own: the current progress bar fills live over SLIDE_MS
 * and moves on when full, holding while hovered, focused, dragged or off
 * screen (lib/use-carousel-hold.ts). A finger or a mouse drags the slide, the
 * next one following beside it; let go past a third of a hand and it glides
 * on, short of that it springs back. Arrows, keys and bars navigate too.
 */
const SLIDE_MS = 8000;
const GLIDE = "transform 360ms cubic-bezier(0.22, 0.61, 0.36, 1)";
export function NewsHero({slides, viewAllHref, viewAllLabel}: {slides: NewsSlide[]; viewAllHref: string; viewAllLabel: string}) {
    const t = useTranslations();
    const locale = useLocale();
    const n = slides.length;
    const [index, setIndex] = useState(0);
    const [tones, setTones] = useState<string[]>(() => slides.map(() => FALLBACK_TONE));
    // Slides whose full image may load: the current one and its neighbours, kept once loaded.
    const [mounted, setMounted] = useState<Set<number>>(() => new Set([0, 1 % n, (n - 1) % n]));
    const swiped = useRef(false);
    const {held, bind, setDragging} = useCarouselHold<HTMLElement>();
    // Which neighbour is beside the current slide while it moves (1 next, -1 previous), and whether it is gliding.
    const [beside, setBeside] = useState<0 | 1 | -1>(0);
    const [gliding, setGliding] = useState(false);
    const drag = useRef<{id: number; x: number; y: number; dx: number; locked: boolean} | null>(null);
    const pending = useRef<0 | 1 | -1>(0);
    const fallback = useRef<number | undefined>(undefined);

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

    /** The drag offset lives in a CSS variable, so following the pointer never re-renders. */
    const offset = (px: number) => bind.ref.current?.style.setProperty("--drag", `${px}px`);

    /** Glide to the next (1) or previous (-1) slide; with reduced motion, switch at once. */
    const slide = useCallback(
        (step: 1 | -1) => {
            if (gliding || n < 2) return;
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                go(index + step);
                return;
            }
            setBeside(step);
            pending.current = step;
            glideTo(-step * (bind.ref.current?.clientWidth ?? 0));
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps -- bind.ref and glideTo only touch refs and setters
        [gliding, n, go, index],
    );

    /**
     * Move to `px` with the glide on. The transition is switched on first and the
     * move made two frames later, once it is applied (same tick, and nothing
     * would animate or end); a timer finishes it if `transitionend` never comes.
     */
    function glideTo(px: number) {
        setGliding(true);
        requestAnimationFrame(() => requestAnimationFrame(() => offset(px)));
        window.clearTimeout(fallback.current);
        fallback.current = window.setTimeout(finish, 700);
    }

    /** The current slide finished moving: commit the switch, or settle back after a short drag. */
    function finish() {
        window.clearTimeout(fallback.current);
        const step = pending.current;
        pending.current = 0;
        // Commit the switch (glide off, neighbour now current) before zeroing the offset, in one task, so no frame shows them out of step.
        flushSync(() => {
            setGliding(false);
            setBeside(0);
            if (step) go(index + step);
        });
        offset(0);
        setDragging(false);
    }
    const onGlideEnd = (e: TransitionEvent) => {
        if (e.target === e.currentTarget && e.propertyName === "transform") finish();
    };

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "ArrowRight") slide(1);
        else if (e.key === "ArrowLeft") slide(-1);
    };
    const onPointerDown = (e: PointerEvent) => {
        swiped.current = false;
        if (gliding || n < 2 || (e.pointerType === "mouse" && e.button !== 0)) return;
        drag.current = {id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, locked: false};
    };
    const onPointerMove = (e: PointerEvent) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        if (!d.locked) {
            // Decide once: sideways is ours, up and down is the page scrolling.
            if (Math.abs(e.clientY - d.y) > 8 && Math.abs(e.clientY - d.y) > Math.abs(dx)) {
                drag.current = null;
                return;
            }
            if (Math.abs(dx) < 6) return;
            d.locked = true;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            setDragging(true);
        }
        d.dx = dx;
        swiped.current = Math.abs(dx) > 8; // the click that ends a drag must not open a link
        const side = dx < 0 ? 1 : -1;
        if (side !== beside) setBeside(side);
        offset(dx);
    };
    const onPointerUp = (e: PointerEvent) => {
        const d = drag.current;
        drag.current = null;
        if (!d || d.id !== e.pointerId || !d.locked) return;
        if (d.dx === 0) {
            finish(); // back where it started: nothing to glide
            return;
        }
        const width = bind.ref.current?.clientWidth ?? 1;
        const step: 1 | -1 = d.dx < 0 ? 1 : -1;
        pending.current = Math.abs(d.dx) > Math.min(140, width / 3) ? step : 0;
        glideTo(pending.current ? -step * width : 0);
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

    const neighbour = beside ? (index + beside + n) % n : -1;

    return (
        <section
            {...bind}
            aria-roledescription="carousel"
            aria-label={t("home.featured")}
            data-header-dark
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="dark relative isolate grid w-full cursor-grab touch-pan-y overflow-hidden text-white select-none active:cursor-grabbing md:block md:h-svh md:max-h-272 md:min-h-152"
            style={{backgroundColor: tones[index]}}
        >
            {slides.map((s, i) => {
                const active = i === index;
                const shown = active || i === neighbour;
                return (
                    <article
                        key={s.href}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={t("home.slide_label", {current: i + 1, total: n})}
                        aria-hidden={!active}
                        inert={!active}
                        onTransitionEnd={active ? onGlideEnd : undefined}
                        data-motion
                        className={cn("relative col-start-1 row-start-1 flex flex-col pt-16 md:absolute md:inset-0 md:block md:pt-0", !shown && "invisible")}
                        style={{
                            "--tone": tones[i],
                            backgroundColor: tones[i],
                            transform: active ? "translateX(var(--drag, 0px))" : i === neighbour ? `translateX(calc(${beside * 100}% + var(--drag, 0px)))` : undefined,
                            transition: gliding && shown ? GLIDE : "none",
                        } as CSSProperties}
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
                            {mounted.has(i) && <Image draggable={false} src={s.image.url} alt={s.image.alt ?? ""} fill priority={i === 0} sizes="100vw" className="object-contain md:object-cover"/>}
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
                                    <button type="button" onClick={() => go(i)} aria-label={t("home.go_to_slide", {n: i + 1})} aria-current={i === index} className="group block w-full cursor-pointer py-3">
                                        <span className="relative block h-1 overflow-hidden rounded-full bg-white/30 group-hover:bg-white/50">
                                            <span
                                                key={i === index ? `run-${index}` : "idle"}
                                                data-state={i === index ? "run" : i < index ? "done" : undefined}
                                                onAnimationEnd={() => slide(1)}
                                                data-motion
                                                className="carousel-fill absolute inset-0 rounded-full bg-white"
                                                style={{"--slide": `${SLIDE_MS}ms`, animationPlayState: held || gliding ? "paused" : "running"} as CSSProperties}
                                            />
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                        <div className="flex shrink-0 gap-2">
                            <button type="button" onClick={() => slide(-1)} aria-label={t("home.previous_slide")} className="grid size-11 cursor-pointer place-items-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25">
                                <ChevronLeft className="size-5" aria-hidden/>
                            </button>
                            <button type="button" onClick={() => slide(1)} aria-label={t("home.next_slide")} className="grid size-11 cursor-pointer place-items-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25">
                                <ChevronRight className="size-5" aria-hidden/>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
