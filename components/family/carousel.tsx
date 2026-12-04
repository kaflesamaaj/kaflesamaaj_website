"use client";

import {type CSSProperties, useCallback, useEffect, useRef, useState} from "react";
import dynamic from "next/dynamic";
import useEmblaCarousel from "embla-carousel-react";
import {ChevronLeft, ChevronRight, Expand} from "lucide-react";
import type {FamilyBrand, FamilyUpdate} from "@/lib/content";
import type {Faces} from "@/components/family/paint";
import type {ViewerLabels} from "@/components/family/viewer";
import {BirthSlide, MourningSlide} from "@/components/family/slides";
import {cn} from "@/lib/utils";
import {useCarouselHold} from "@/lib/use-carousel-hold";

/** Loaded on the first open only: the viewer and, through it, the canvas painter. */
const FamilyViewer = dynamic(() => import("@/components/family/viewer").then((m) => m.FamilyViewer), {ssr: false});

/** How long each slide stays before the carousel moves on. */
const SLIDE_MS = 7000;

export interface FamilyGroup {
    kind: FamilyUpdate["kind"];
    label: string;
    count: string;
    items: FamilyUpdate[];
    /** Per item: "शोकको १३ मध्ये ३ औँ दिन" / "२ दिनको", or null once the rite is over. */
    rites: (string | null)[];
    /** Per item: "३ मध्ये १" for the story segments. */
    counters: string[];
}

export interface FamilyLabels extends ViewerLabels {
    tabs: string;
    previous: string;
    next: string;
    open: string;
    slide: string;
    born: string;
    naming: string;
}

interface Props {
    groups: FamilyGroup[];
    brand: FamilyBrand | null;
    faces: Faces;
    labels: FamilyLabels;
}

/**
 * Two tabs, condolences and congratulations, each its own carousel. Only the
 * open tab is mounted. The viewer is shared and loads on the first open.
 */
export function FamilyTabs({groups, brand, faces, labels}: Props) {
    const [tab, setTab] = useState(0);
    const [open, setOpen] = useState<FamilyUpdate | null>(null);
    const [viewerWanted, setViewerWanted] = useState(false);
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const group = groups[tab];

    const select = (i: number) => {
        setTab(i);
        tabs.current[i]?.focus();
    };

    return (
        <div className="flex flex-col gap-5">
            <div role="tablist" aria-label={labels.tabs} className="inline-flex w-fit items-center gap-1 rounded-full bg-surface p-1">
                {groups.map((g, i) => (
                    <button
                        key={g.kind}
                        ref={(el) => {
                            tabs.current[i] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`family-tab-${g.kind}`}
                        aria-selected={tab === i}
                        aria-controls={`family-panel-${g.kind}`}
                        tabIndex={tab === i ? 0 : -1}
                        onClick={() => setTab(i)}
                        onKeyDown={(e) => {
                            if (e.key === "ArrowRight") select((i + 1) % groups.length);
                            if (e.key === "ArrowLeft") select((i - 1 + groups.length) % groups.length);
                        }}
                        className={cn(
                            "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full pr-1.5 pl-3.5 text-small font-semibold outline-none focus-visible:ring-2 focus-visible:ring-primary",
                            tab === i ? "bg-background text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.08)]" : "text-muted-foreground hover:text-foreground",
                        )}
                    >
                        {g.label}
                        <span
                            className={cn(
                                "grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-meta leading-none font-semibold tabular-nums",
                                tab === i ? (g.kind === "birth" ? "tone-marigold bg-tone-soft text-tone-ink" : "bg-surface-strong text-foreground/80") : "bg-foreground/5",
                            )}
                        >
                            {g.count}
                        </span>
                    </button>
                ))}
            </div>

            <div role="tabpanel" id={`family-panel-${group.kind}`} aria-labelledby={`family-tab-${group.kind}`}>
                <StoryCarousel
                    key={group.kind}
                    group={group}
                    labels={labels}
                    paused={Boolean(open)}
                    onOpen={(u) => {
                        setViewerWanted(true);
                        setOpen(u);
                    }}
                />
            </div>

            {viewerWanted && <FamilyViewer update={open} brand={brand} faces={faces} labels={labels} onClose={() => setOpen(null)}/>}
        </div>
    );
}

function StoryCarousel({group, labels, paused, onOpen}: {group: FamilyGroup; labels: FamilyLabels; paused: boolean; onOpen: (u: FamilyUpdate) => void}) {
    const many = group.items.length > 1;
    const [viewport, api] = useEmblaCarousel({loop: many, duration: 28});
    const [selected, setSelected] = useState(0);
    const {held, bind, setDragging} = useCarouselHold<HTMLDivElement>();
    const stopped = paused || held;

    const onSelect = useCallback(() => api && setSelected(api.selectedScrollSnap()), [api]);
    useEffect(() => {
        if (!api) return;
        api.on("select", onSelect).on("reInit", onSelect);
        return () => {
            api.off("select", onSelect).off("reInit", onSelect);
        };
    }, [api, onSelect]);

    // Holding a slide (finger or mouse) freezes its bar; it carries on once the carousel settles.
    useEffect(() => {
        if (!api) return;
        const down = () => setDragging(true);
        const settle = () => setDragging(false);
        api.on("pointerDown", down).on("pointerUp", settle).on("settle", settle);
        return () => {
            api.off("pointerDown", down).off("pointerUp", settle).off("settle", settle);
        };
    }, [api, setDragging]);

    const mourning = group.kind === "death";
    const control = "grid size-10 cursor-pointer place-items-center rounded-full bg-background/75 text-foreground backdrop-blur-md hover:bg-background";

    return (
        <div
            {...bind}
            className="group/carousel relative mx-auto w-full max-w-md select-none lg:max-w-none"
            role="region"
            aria-roledescription="carousel"
            aria-label={group.label}
            onKeyDownCapture={(e) => {
                if (e.key === "ArrowLeft") api?.scrollPrev();
                if (e.key === "ArrowRight") api?.scrollNext();
            }}
        >
            <div ref={viewport} className="overflow-hidden rounded-[1.75rem]">
                <ul className="flex touch-pan-y">
                    {group.items.map((u, i) => (
                        <li key={u.id} className="min-w-0 shrink-0 grow-0 basis-full" role="group" aria-roledescription={labels.slide} aria-label={group.counters[i]}>
                            {/* The container the slide's own padding (in cqw) is measured against. */}
                            <button
                                type="button"
                                onClick={() => onOpen(u)}
                                className="@container block w-full cursor-grab rounded-[1.75rem] active:cursor-grabbing text-left outline-none focus-visible:ring-3 focus-visible:ring-primary focus-visible:ring-inset"
                                aria-label={`${u.name}. ${labels.open}`}
                            >
                                {mourning ? (
                                    <MourningSlide update={u} riteLabel={group.rites[i]} priority={i === 0}/>
                                ) : (
                                    <BirthSlide update={u} riteLabel={group.rites[i]} labels={labels} priority={i === 0}/>
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Overlay: story segments across the top (they also drive autoplay), arrows at the sides, the open hint. */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-3 p-3.5">
                {many && (
                    <div className="pointer-events-auto flex flex-1 gap-1.5 rounded-full bg-background/55 px-3 py-2 backdrop-blur-md">
                        {group.items.map((u, i) => (
                            <button
                                key={u.id}
                                type="button"
                                onClick={() => api?.scrollTo(i)}
                                aria-label={group.counters[i]}
                                aria-current={selected === i ? "true" : undefined}
                                className="relative h-1 flex-1 cursor-pointer overflow-hidden rounded-full bg-foreground/20 before:absolute before:-inset-y-2 before:inset-x-0"
                            >
                                <span
                                    key={selected === i ? `run-${selected}` : "idle"}
                                    data-state={selected === i ? "run" : i < selected ? "done" : undefined}
                                    data-motion
                                    className="carousel-fill absolute inset-0 rounded-full bg-foreground"
                                    style={{"--slide": `${SLIDE_MS}ms`, animationPlayState: stopped ? "paused" : "running"} as CSSProperties}
                                    onAnimationEnd={() => api?.scrollNext()}
                                />
                            </button>
                        ))}
                    </div>
                )}
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-background/55 text-foreground backdrop-blur-md", !many && "ml-auto")} aria-hidden>
                    <Expand className="size-4"/>
                </span>
            </div>

            {many && (
                <>
                    <button type="button" onClick={() => api?.scrollPrev()} aria-label={labels.previous} className={cn(control, "absolute top-1/2 left-3 -translate-y-1/2 opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 pointer-coarse:hidden")}>
                        <ChevronLeft className="size-5"/>
                    </button>
                    <button type="button" onClick={() => api?.scrollNext()} aria-label={labels.next} className={cn(control, "absolute top-1/2 right-3 -translate-y-1/2 opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 pointer-coarse:hidden")}>
                        <ChevronRight className="size-5"/>
                    </button>
                </>
            )}
        </div>
    );
}
