import {MEMORIAL, PAGE, petalPath, sparklePath, SPARKLES} from "@/components/family/art";

/*
 * The fixed ornaments as single SVG path strings, built once per module:
 * the mandala's ~240 petals, beads and scallops come out as eight paths,
 * so a card costs a handful of DOM nodes instead of hundreds.
 */

const f = (n: number) => +n.toFixed(3);

function rotate(x: number, y: number, a: number): [number, number] {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [f(x * c - y * s), f(x * s + y * c)];
}

/** Rotates every coordinate pair of a path made only of M, C and Z commands. */
function rotatePath(d: string, a: number) {
    return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => rotate(+x, +y, a).join(" "));
}

function around(n: number, offset: number, piece: (a: number) => string) {
    let d = "";
    for (let i = 0; i < n; i++) d += piece(((i + offset) / n) * Math.PI * 2);
    return d;
}

function dotAt(cx: number, cy: number, r: number) {
    return `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${f(r * 2)} 0a${r} ${r} 0 1 0 ${f(-r * 2)} 0Z`;
}

function ringOfDots(n: number, radius: number, r: number, offset = 0) {
    return around(n, offset, (a) => {
        const [x, y] = rotate(0, -radius, a);
        return dotAt(x, y, r);
    });
}

const {r, lotusIn, lotusOut} = MEMORIAL;

export const MANDALA = {
    innerPetals: around(24, 0.5, (a) => rotatePath(petalPath(lotusIn - 0.5, lotusOut - 3.2, 2.6), a)),
    outerPetals: around(24, 0, (a) => rotatePath(petalPath(lotusIn, lotusOut, 3.4), a)),
    veins: around(24, 0, (a) => rotatePath(petalPath(lotusIn + 2, lotusOut - 3, 1.5), a)),
    tips: ringOfDots(24, lotusOut + 1.6, 0.5),
    tipsBetween: ringOfDots(24, lotusOut - 1.4, 0.32, 0.5),
    beads: ringOfDots(96, r + 7, 0.3),
    // 48 little arches standing on the r + 4.6 circle.
    scallops: around(48, 0, (a) => {
        const [x1, y1] = rotate(-0.95, -(r + 4.6), a);
        const [x2, y2] = rotate(0.95, -(r + 4.6), a);
        return `M${x1} ${y1}A0.95 0.95 0 0 1 ${x2} ${y2}`;
    }),
};

/** Five lotus petals fanned upwards from (0, 0), as [path, opacity] (print: lotus()). */
export function lotusPetals(size: number): [string, number][] {
    return [-2, -1, 0, 1, 2].map((i) => {
        const len = size * (i === 0 ? 1 : i % 2 ? 0.86 : 0.66);
        const d = `M0 0C${f(len * 0.36)} ${f(-len * 0.3)} ${f(len * 0.2)} ${f(-len * 0.8)} 0 ${f(-len)}` +
            `C${f(-len * 0.2)} ${f(-len * 0.8)} ${f(-len * 0.36)} ${f(-len * 0.3)} 0 0Z`;
        return [rotatePath(d, i * 0.42), i === 0 ? 1 : i % 2 ? 0.75 : 0.5];
    });
}

/** The page frame's corner dots (print: frame()). */
export const CORNER_DOTS = (() => {
    const inset = 11;
    let d = "";
    for (const [px, py] of [[inset, inset], [PAGE.w - inset, inset], [inset, PAGE.h - inset], [PAGE.w - inset, PAGE.h - inset]]) {
        const dx = px < PAGE.w / 2 ? 1 : -1;
        const dy = py < PAGE.h / 2 ? 1 : -1;
        for (const [ox, oy, rr] of [[5, 5, 0.9], [9, 4, 0.55], [4, 9, 0.55]]) d += dotAt(px + dx * ox, py + dy * oy, rr);
    }
    return d;
})();

/** The birth card's sparkle cluster inside a `size` box at (x, y), as [path, opacity]. */
export function sparkles(x: number, y: number, size: number): [string, number][] {
    return SPARKLES.map(([sx, sy, sr, opacity]) => [translatePath(sparklePath(sr * size), x + sx * size, y + sy * size), opacity]);
}

function translatePath(d: string, dx: number, dy: number) {
    return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, px, py) => `${f(+px + dx)} ${f(+py + dy)}`);
}
