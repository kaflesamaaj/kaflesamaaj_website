import Image from "next/image";
import {Baby, MapPin, UserRound} from "lucide-react";
import type {FamilyUpdate} from "@/lib/content";
import {DIYO, GARLAND, LABELS} from "@/components/family/art";
import {cn} from "@/lib/utils";

/*
 * The two web slides. They share nothing on purpose: a death is quiet (the
 * Banshabali's own memorial: garlanded round portrait over the जन्म | diyo |
 * निधन plaque, then the words set like an obituary), a birth is bright (a
 * sunny tone, the baby in a circle, the naming countdown).
 * Both follow the site theme through its tokens, so light and dark each get
 * their own feel; the printable image (paint.ts) keeps the Banshabali print.
 *
 * Type is sized in container units of the slide, clamped to stay readable.
 */

function Message({update, className}: {update: FamilyUpdate; className?: string}) {
    return (
        <p lang="ne" className={cn("text-[clamp(0.8rem,3.6cqw,1rem)] leading-[1.75]", className)}>
            {update.tribute.map((run, i) => (run.b ? <strong key={i} className="font-semibold text-foreground">{run.t}</strong> : <span key={i}>{run.t}</span>))}
        </p>
    );
}

/** The rite's days as a row of ticks; `marks` are highlighted milestones (छैटी, न्वारान). */
function Days({rite, marks = [], className}: {rite: FamilyUpdate["rite"]; marks?: number[]; className?: string}) {
    if (!rite) return null;
    return (
        <span aria-hidden className={cn("flex gap-1", className)}>
            {Array.from({length: rite.span}, (_, i) => (
                <span key={i} className={cn("h-1 flex-1 rounded-full", i < rite.day ? "bg-current" : "bg-current/20", marks.includes(i + 1) && "h-1.5 -mt-0.25")}/>
            ))}
        </span>
    );
}

/*
 * The memorial exactly as the Banshabali draws it (templates/features/rituals/
 * partials/memorial_portrait.html, .memorial-* in static/main.css), in slide
 * units: a round photo; the garland 1.3× its width, centred on it, masked so
 * that above the photo's middle it shows only inside the circle (the strands
 * tuck in behind the round frame) and below it hangs freely, loop at the chin;
 * then the plaque overlapping the loop: birth date, the glowing diyo, death date.
 */
const PHOTO = 42;
const GARLAND_SCALE = 1.3;

function Memorial({update, priority}: {update: FamilyUpdate; priority?: boolean}) {
    const photo = `${PHOTO}cqw`;
    const garland = `${PHOTO * GARLAND_SCALE}cqw`;
    const mask =
        `radial-gradient(circle calc(${photo} / 2 - 3px) at 50% calc(${photo} / 2), #000 99%, transparent 100%) no-repeat, ` +
        `linear-gradient(to bottom, transparent calc(${photo} / 2), #000 calc(${photo} / 2)) no-repeat`;
    const date = (label: string, value: string, side: "birth" | "death") => (
        <span className={cn("flex flex-col gap-[0.8cqw] pb-[3cqw] leading-[1.2]", side === "birth" ? "items-end text-right" : "items-start text-left")}>
            <span className="text-[clamp(0.68rem,3.1cqw,0.85rem)] font-semibold tracking-[0.06em] text-muted-foreground">{label}</span>
            <span className="text-[clamp(0.82rem,4.2cqw,1.15rem)] font-bold whitespace-nowrap text-foreground">{value || "—"}</span>
        </span>
    );
    return (
        <div className="flex flex-col items-center">
            <span className="relative block" style={{width: photo, height: photo}}>
                <span className="relative grid size-full place-items-center overflow-hidden rounded-full bg-surface-strong text-muted-foreground">
                    {update.photo ? (
                        <Image draggable={false} src={update.photo} alt="" fill priority={priority} sizes="(min-width: 1024px) 14vw, 40vw" className="object-cover"/>
                    ) : (
                        <UserRound className="size-[40%]" strokeWidth={1.5} aria-hidden/>
                    )}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element -- the Banshabali's garland, masked as it masks it */}
                <img
                    draggable={false}
                    src={GARLAND}
                    alt=""
                    aria-hidden
                    className="pointer-events-none absolute top-0 z-[2] block max-w-none"
                    style={{left: `calc((${photo} - ${garland}) / 2)`, width: garland, height: garland, WebkitMask: mask, mask}}
                />
            </span>
            <span className="relative z-[3] -mt-[1.6cqw] grid w-full max-w-[86cqw] grid-cols-[1fr_auto_1fr] items-end gap-x-[5cqw]">
                {date(LABELS.birth, update.birth, "birth")}
                <span className="relative block size-[21cqw]">
                    <span aria-hidden data-motion className="absolute -inset-x-[15%] -top-[15%] bottom-[20%] rounded-full bg-[radial-gradient(circle_at_50%_40%,rgb(255_180_70/0.55),rgb(255_180_70/0)_65%)] motion-safe:animate-[memorial-glow_3.2s_ease-in-out_infinite]"/>
                    {/* eslint-disable-next-line @next/next/no-img-element -- the Banshabali's diyo */}
                    <img src={DIYO} alt="" draggable={false} className="relative block size-full object-contain"/>
                </span>
                {date(LABELS.death, update.death, "death")}
            </span>
        </div>
    );
}

export function MourningSlide({update, riteLabel, priority}: {update: FamilyUpdate; riteLabel: string | null; priority?: boolean}) {
    return (
        <article className="@container relative isolate flex aspect-[210/297] flex-col overflow-hidden rounded-[1.75rem] bg-surface px-[9cqw] pt-[17cqw] pb-[9cqw]">
            {/* A warm hush behind the memorial, from the diyo. */}
            <span aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_38%_at_50%_30%,color-mix(in_oklab,var(--marigold)_14%,transparent),transparent)] dark:bg-[radial-gradient(ellipse_80%_38%_at_50%_30%,color-mix(in_oklab,var(--marigold)_10%,transparent),transparent)]"/>

            <Memorial update={update} priority={priority}/>

            <div className="mt-[5cqw] flex flex-1 flex-col justify-center gap-[3cqw]">
                <div className="flex flex-col gap-[1.4cqw]">
                    {update.address && (
                        <span className="inline-flex items-center gap-1.5 text-[clamp(0.7rem,3cqw,0.85rem)] font-medium text-muted-foreground">
                            <MapPin className="size-[1em] shrink-0" aria-hidden/> {update.address}
                        </span>
                    )}
                    <h3 lang="ne" className="font-serif-deva text-[clamp(1.25rem,6.8cqw,2rem)] leading-[1.25] font-semibold text-balance">{update.name}</h3>
                </div>
                <Message update={update} className="line-clamp-4 text-foreground/75"/>
                {update.rite && (
                    <span className="mt-[1cqw] flex flex-col gap-2 text-muted-foreground">
                        <Days rite={update.rite} className="text-foreground/60"/>
                        <span className="text-[clamp(0.7rem,2.9cqw,0.8rem)]">{riteLabel}</span>
                    </span>
                )}
            </div>
        </article>
    );
}

/** Flat confetti for the birth slide: [x%, y%, size cqw, colour token, shape]. */
const CONFETTI: [number, number, number, string, "dot" | "bar"][] = [
    [12, 9, 2.2, "--sky", "dot"],
    [84, 12, 1.6, "--berry", "dot"],
    [74, 6, 3.4, "--jade", "bar"],
    [22, 28, 3, "--vermilion", "bar"],
    [90, 34, 2, "--sky", "dot"],
    [8, 44, 1.4, "--berry", "dot"],
    [62, 18, 1.2, "--vermilion", "dot"],
];

export function BirthSlide({update, riteLabel, labels, priority}: {update: FamilyUpdate; riteLabel: string | null; labels: {born: string; naming: string}; priority?: boolean}) {
    return (
        <article className="@container tone-marigold relative isolate flex aspect-[210/297] flex-col items-center overflow-hidden rounded-[1.75rem] bg-tone-soft px-[9cqw] pt-[17cqw] pb-[9cqw] text-center">
            <span aria-hidden className="absolute -top-[18cqw] -right-[16cqw] -z-10 size-[58cqw] rounded-full bg-tone/25"/>
            <span aria-hidden className="absolute -bottom-[22cqw] -left-[20cqw] -z-10 size-[64cqw] rounded-full bg-background/45"/>
            {CONFETTI.map(([x, y, s, color, shape], i) => (
                <span
                    key={i}
                    aria-hidden
                    className={cn("absolute -z-10", shape === "dot" ? "rounded-full" : "rotate-[28deg] rounded-sm")}
                    style={{left: `${x}%`, top: `${y}%`, width: `${s}cqw`, height: `${shape === "dot" ? s : s * 0.36}cqw`, background: `var(${color})`}}
                />
            ))}

            <div className="flex flex-1 flex-col items-center justify-center">
                <span className="relative grid size-[46cqw] shrink-0 place-items-center overflow-hidden rounded-full bg-background ring-[2.4cqw] ring-background/60">
                    {update.photo ? (
                        <>
                            <Image draggable={false} src={update.photo} alt="" aria-hidden fill sizes="(min-width: 1024px) 15vw, 40vw" className="scale-125 object-cover opacity-60 blur-[3cqw]"/>
                            <Image draggable={false} src={update.photo} alt="" fill priority={priority} sizes="(min-width: 1024px) 15vw, 40vw" className="object-contain"/>
                        </>
                    ) : (
                        <Baby className="size-[46%] text-tone-ink" strokeWidth={1.4} aria-hidden/>
                    )}
                </span>

                <h3 lang="ne" className="mt-[6cqw] font-serif-deva text-[clamp(1.35rem,7.6cqw,2.25rem)] leading-[1.25] font-semibold text-balance text-tone-ink">{update.name}</h3>

                <dl className="mt-[3cqw] flex items-stretch justify-center gap-[2cqw] text-[clamp(0.7rem,3cqw,0.85rem)]">
                    {[[labels.born, update.birth], [labels.naming, update.naming]].filter(([, v]) => v).map(([label, value]) => (
                        <div key={label} className="flex flex-col rounded-2xl bg-background/70 px-[3.4cqw] py-[1.6cqw]">
                            <dt className="font-medium text-muted-foreground">{label}</dt>
                            <dd className="font-semibold text-foreground">{value}</dd>
                        </div>
                    ))}
                </dl>

                <Message update={update} className="mt-[5cqw] line-clamp-4 text-[clamp(0.85rem,4cqw,1.05rem)] text-foreground/80"/>
            </div>

            {update.rite && (
                <span className="flex w-full flex-col gap-2 pt-[5cqw] text-tone-ink">
                    <Days rite={update.rite} marks={[6, 11]}/>
                    <span className="text-[clamp(0.7rem,2.9cqw,0.8rem)] font-medium">{riteLabel}</span>
                </span>
            )}
        </article>
    );
}
