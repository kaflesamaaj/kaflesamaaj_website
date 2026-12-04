/*
 * The printable family card's design: the image painted in the browser
 * (paint.ts) when a slide is opened. The web slides (slides.tsx) have their
 * own, theme-adaptive layout; this is the page people save and share.
 *
 * Ported from the Banshabali's A4 print (banshabali_web/static/js/condolence.js):
 * an A4 portrait page measured in millimetres, a gold frame, a padma mandala
 * around a round portrait, the message, and the brand lockup. A birth uses
 * the same page in saffron, without the garland, with a sparkle in place of
 * the diyo and the naming (न्वारान) day beside the birth date.
 */

export type Kind = "death" | "birth";

export const PAGE = {w: 210, h: 297} as const;

export interface Palette {
    ink: string;
    muted: string;
    accent: string;
    gold: string;
    goldSoft: string;
    petalFill: string;
    petalInner: string;
    glow: string;
    placeholder: string;
}

export const PALETTE: Record<Kind, Palette> = {
    death: {
        ink: "#1f1a17",
        muted: "#7a6f64",
        accent: "#7a2e2e",
        gold: "#b8893b",
        goldSoft: "#ead9b5",
        petalFill: "rgba(234, 217, 181, 0.3)",
        petalInner: "rgba(234, 217, 181, 0.18)",
        glow: "255, 176, 64",
        placeholder: "#f4efe8",
    },
    birth: {
        ink: "#1f1a17",
        muted: "#7a6f64",
        accent: "#9a4210",
        gold: "#d58a26",
        goldSoft: "#f5dcb2",
        petalFill: "rgba(245, 220, 178, 0.38)",
        petalInner: "rgba(245, 220, 178, 0.22)",
        glow: "255, 198, 92",
        placeholder: "#fdf3e6",
    },
};

export const LABELS = {birth: "जन्म", death: "निधन", naming: "न्वारान"} as const;

/** The gendered avatar of the Banshabali's person cards, in a 64-unit box. */
export const AVATAR = {
    color: {
        M: {form: ["#f8fbff", "#c5d5ea", "#a2b8d6"], hair: ["#adbfd8", "#98abc9"]},
        F: {form: ["#fff9fb", "#f0cad6", "#dea8ba"], hair: ["#e0b3c3", "#cf9fb0"]},
    },
    shapes: {
        M: [
            {fill: "form", box: [9, 42.5, 46, 21.5], d: "M9 64c0-13.3 10.3-21.5 23-21.5S55 50.7 55 64z"},
            {fill: "form", box: [20.5, 14, 23, 23], d: "M20.5 25.5a11.5 11.5 0 1 0 23 0a11.5 11.5 0 1 0-23 0z"},
            {fill: "hair", box: [20.6, 13.5, 22.8, 10.3], d: "M20.6 23.8c.8-6.5 5.6-10.3 11.4-10.3s10.6 3.8 11.4 10.3c-2.9-2.8-6.9-4.1-11.4-4.1s-8.5 1.3-11.4 4.1z"},
        ],
        F: [
            {fill: "hair", box: [19.5, 13, 25, 33], d: "M19.5 27.5c0-8.3 5.6-14.5 12.5-14.5s12.5 6.2 12.5 14.5v13c0 3-2.2 5.5-5 5.5h-15c-2.8 0-5-2.5-5-5.5z"},
            {fill: "form", box: [11, 44, 42, 20], d: "M11 64c0-12.4 9.4-20 21-20s21 7.6 21 20z"},
            {fill: "form", box: [21.5, 16, 21, 21], d: "M21.5 26.5a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0-21 0z"},
            {fill: "hair", box: [21.6, 14.5, 20.8, 11.1], d: "M21.6 25.6c.6-6.9 5-11.1 10.4-11.1 5.8 0 10 4.4 10.4 11.1-3.6-4.2-8.6-6-14-4.6-2.6.7-4.9 2.4-6.8 4.6z"},
        ],
    },
} as const;

/*
 * The memorial block in units `u` (1u = 1mm at full size): mandala and
 * portrait centred on (0, 0), the diyo / sparkle and the date plaque below.
 * It spans 51u above the centre and 60u below.
 */
export const MEMORIAL = {
    r: 31,
    above: 51,
    below: 60,
    lotusIn: 31 + 8.5,
    lotusOut: 31 + 18,
    frameR: 31 + 1.7,
    garlandScale: 1.3,
    ornament: 27,
} as const;

/** A pointed lotus petal from radius r0 out to r1, pointing up (negative y). */
export function petalPath(r0: number, r1: number, w: number) {
    const len = r1 - r0;
    const f = (n: number) => +n.toFixed(3);
    return `M0 ${f(-r0)}C${f(w)} ${f(-r0 - len * 0.3)} ${f(w * 0.6)} ${f(-r1 + len * 0.22)} 0 ${f(-r1)}` +
        `C${f(-w * 0.6)} ${f(-r1 + len * 0.22)} ${f(-w)} ${f(-r0 - len * 0.3)} 0 ${f(-r0)}Z`;
}

/** A four-pointed star centred on (0, 0) with outer radius `r`. */
export function sparklePath(r: number) {
    const k = r * 0.22;
    return `M0 ${-r}Q${k} ${-k} ${r} 0Q${k} ${k} 0 ${r}Q${-k} ${k} ${-r} 0Q${-k} ${-k} 0 ${-r}Z`;
}

/** The sparkle cluster that stands in for the diyo on a birth card: [x, y, r, opacity] in units of the ornament box. */
export const SPARKLES: [number, number, number, number][] = [
    [0.5, 0.48, 0.3, 1],
    [0.2, 0.3, 0.12, 0.75],
    [0.82, 0.26, 0.14, 0.85],
    [0.78, 0.72, 0.1, 0.6],
    [0.24, 0.74, 0.08, 0.55],
];

/** A same-origin, resized copy (widths and qualities must be ones next.config allows) of a Banshabali photo through Next's image optimizer (also keeps the canvas untainted). */
export function optimized(url: string | null | undefined, width: number, quality: 75 | 90 = 75) {
    return url ? `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=${quality}` : null;
}

export const GARLAND = "/assets/family/garland.webp";
export const DIYO = "/assets/family/diyo.webp";
