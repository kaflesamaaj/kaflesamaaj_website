/*
 * Paints a family card as an A4 portrait JPEG, in the visitor's browser.
 *
 * A port of the Banshabali print (banshabali_web/static/js/condolence.js):
 * same page, same ornaments, same type, at the print's own body sizes. It is
 * loaded only when a card is opened (dynamic import), draws on one canvas in
 * a few hundred milliseconds, and costs the server nothing: every image it
 * reads is same-origin (public/assets, or Banshabali photos through
 * /_next/image), so the canvas stays exportable.
 */
import type {FamilyBrand, FamilyUpdate} from "@/lib/content";
import {AVATAR, DIYO, GARLAND, LABELS, MEMORIAL, PAGE, PALETTE, type Palette, optimized} from "@/components/family/art";
import {CORNER_DOTS, lotusPetals, MANDALA, sparkles} from "@/components/family/geometry";

const DPI = 200;
const JPEG_QUALITY = 0.92;
const BODY = {max: 5.6, min: 4.2, step: 0.2, leading: 1.85};
const PORTRAIT_SCALES = [1, 0.92, 0.84, 0.76];
const SIGN_OFF = 16;

export interface Faces {
    serif: string;
    sans: string;
}

type Ctx = CanvasRenderingContext2D;
type Run = {t: string; b: boolean};
type Art = {photo: ImageBitmap | null; garland: ImageBitmap | null; diyo: ImageBitmap | null; logo: ImageBitmap | null};

const font = (weight: number, size: number, family: string) => `${weight} ${Math.round(size)}px ${family}`;

/* ------------------------------- typesetting ------------------------------- */

/** Words split on ordinary spaces only; NBSP keeps a name on one line. */
function words(runs: Run[]) {
    const out: Run[][] = [[]];
    for (const run of runs) {
        for (const piece of run.t.split(/( +)/)) {
            if (!piece) continue;
            if (/^ +$/.test(piece)) {
                if (out[out.length - 1].length) out.push([]);
                continue;
            }
            out[out.length - 1].push({t: piece, b: run.b});
        }
    }
    return out.filter((w) => w.length);
}

type Fonts = {regular: string; bold: string};
type Line = {words: {pieces: Run[]; width: number}[]; width: number};

function wrap(ctx: Ctx, runs: Run[], width: number, fonts: Fonts) {
    ctx.font = fonts.regular;
    const space = ctx.measureText(" ").width;
    const lines: Line[] = [];
    let line: Line = {words: [], width: 0};
    for (const word of words(runs)) {
        const w = word.reduce((sum, piece) => {
            ctx.font = piece.b ? fonts.bold : fonts.regular;
            return sum + ctx.measureText(piece.t).width;
        }, 0);
        let next = line.words.length ? line.width + space + w : w;
        if (line.words.length && next > width) {
            lines.push(line);
            line = {words: [], width: 0};
            next = w;
        }
        line.words.push({pieces: word, width: w});
        line.width = next;
    }
    if (line.words.length) lines.push(line);
    return {lines, space};
}

function drawWrapped(ctx: Ctx, layout: ReturnType<typeof wrap>, cx: number, top: number, lh: number, fonts: Fonts, colors: {regular: string; bold: string}) {
    ctx.textAlign = "left";
    layout.lines.forEach((line, i) => {
        let x = cx - line.width / 2;
        const y = top + lh * (i + 0.72);
        for (const word of line.words) {
            for (const piece of word.pieces) {
                ctx.font = piece.b ? fonts.bold : fonts.regular;
                ctx.fillStyle = piece.b ? colors.bold : colors.regular;
                ctx.fillText(piece.t, x, y);
                x += ctx.measureText(piece.t).width;
            }
            x += layout.space;
        }
    });
    return layout.lines.length * lh;
}

function fittedLine(ctx: Ctx, text: string, weight: number, size: number, floor: number, width: number, cx: number, y: number, family: string) {
    ctx.font = font(weight, size, family);
    while (ctx.measureText(text).width > width && size > floor) {
        size = Math.max(floor, size * 0.96);
        ctx.font = font(weight, size, family);
    }
    ctx.textAlign = "center";
    ctx.fillText(text, cx, y);
}

/* --------------------------------- shapes ---------------------------------- */

/** Runs `draw` with the origin at (cx, cy) and one unit = `unit` px, for paths written in mm or u. */
function inUnits(ctx: Ctx, cx: number, cy: number, unit: number, draw: () => void) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(unit, unit);
    draw();
    ctx.restore();
}

function fillPath(ctx: Ctx, d: string, cx: number, cy: number, unit: number, style: string, alpha = 1) {
    inUnits(ctx, cx, cy, unit, () => {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = style;
        ctx.fill(new Path2D(d));
    });
}

/** `width` is in the same units as the path. */
function strokePath(ctx: Ctx, d: string, cx: number, cy: number, unit: number, style: string, width: number) {
    inUnits(ctx, cx, cy, unit, () => {
        ctx.strokeStyle = style;
        ctx.lineWidth = width;
        ctx.lineJoin = "round";
        ctx.stroke(new Path2D(d));
    });
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function ring(ctx: Ctx, cx: number, cy: number, r: number, width: number, color: string, from = 0, to = Math.PI * 2) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, from, to);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
}

function divider(ctx: Ctx, p: Palette, cx: number, y: number, half: number, mm: number) {
    strokePath(ctx, `M${-half / mm} 0H-2.5M2.5 0H${half / mm}`, cx, y, mm, p.gold, 0.3);
    fillPath(ctx, "M0 -1.3L1.3 0L0 1.3L-1.3 0Z", cx, y, mm, p.gold);
}

function frame(ctx: Ctx, p: Palette, W: number, H: number, mm: number) {
    const inset = 11 * mm;
    ctx.strokeStyle = p.gold;
    ctx.lineWidth = 0.45 * mm;
    roundRect(ctx, inset, inset, W - inset * 2, H - inset * 2, 5 * mm);
    ctx.stroke();
    const inner = inset + 2.2 * mm;
    ctx.strokeStyle = p.goldSoft;
    ctx.lineWidth = 0.22 * mm;
    roundRect(ctx, inner, inner, W - inner * 2, H - inner * 2, 3.5 * mm);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(W / 2 - 13 * mm, inset - 3 * mm, 26 * mm, 6.5 * mm);
    for (const [d, o] of lotusPetals(7)) fillPath(ctx, d, W / 2, inset + 2.4 * mm, mm, p.gold, o);
    fillPath(ctx, CORNER_DOTS, 0, 0, mm, p.gold);
}

/* -------------------------------- memorial --------------------------------- */

function coverImage(ctx: Ctx, img: ImageBitmap, x: number, y: number, w: number, h: number) {
    const scale = Math.max(w / img.width, h / img.height);
    const sw = w / scale;
    const sh = h / scale;
    // Faces sit high in a portrait; bias the crop upwards.
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * 0.3, sw, sh, x, y, w, h);
}

function silhouette(ctx: Ctx, p: Palette, cx: number, cy: number, r: number, gender: "M" | "F") {
    const palette = AVATAR.color[gender];
    ctx.fillStyle = p.placeholder;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.save();
    ctx.translate(cx - r, cy - r);
    ctx.scale((r * 2) / 64, (r * 2) / 64);
    for (const shape of AVATAR.shapes[gender]) {
        const [bx, by, bw, bh] = shape.box;
        const colors = palette[shape.fill as "form" | "hair"];
        const offsets = colors.length === 3 ? [0, 0.6, 1] : [0, 1];
        ctx.save();
        ctx.clip(new Path2D(shape.d));
        ctx.translate(bx, by);
        ctx.scale(bw, bh);
        const g = shape.fill === "form" ? ctx.createRadialGradient(0.36, 0.28, 0, 0.36, 0.28, 0.85) : ctx.createLinearGradient(0, 0, 0, 1);
        colors.forEach((c, i) => g.addColorStop(offsets[i], c));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 1, 1);
        ctx.restore();
    }
    ctx.restore();
}

function mandala(ctx: Ctx, p: Palette, cx: number, cy: number, u: number) {
    const {r, lotusIn} = MEMORIAL;
    fillPath(ctx, MANDALA.innerPetals, cx, cy, u, p.petalInner);
    strokePath(ctx, MANDALA.innerPetals, cx, cy, u, p.goldSoft, 0.28);
    fillPath(ctx, MANDALA.outerPetals, cx, cy, u, "#ffffff");
    fillPath(ctx, MANDALA.outerPetals, cx, cy, u, p.petalFill);
    strokePath(ctx, MANDALA.outerPetals, cx, cy, u, p.goldSoft, 0.28);
    strokePath(ctx, MANDALA.veins, cx, cy, u, p.goldSoft, 0.28);
    fillPath(ctx, MANDALA.tips, cx, cy, u, p.gold, 0.5);
    fillPath(ctx, MANDALA.tipsBetween, cx, cy, u, p.gold, 0.5);
    ring(ctx, cx, cy, lotusIn * u, 0.28 * u, p.goldSoft);
    fillPath(ctx, MANDALA.beads, cx, cy, u, p.goldSoft);
    strokePath(ctx, MANDALA.scallops, cx, cy, u, p.goldSoft, 0.28);
    ring(ctx, cx, cy, (r + 4.6) * u, 0.28 * u, p.goldSoft);
}

function portrait(ctx: Ctx, p: Palette, cx: number, cy: number, u: number, art: Art, update: FamilyUpdate) {
    const r = MEMORIAL.r * u;
    const frameR = MEMORIAL.frameR * u;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, r + 3.9 * u, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    if (art.photo) coverImage(ctx, art.photo, cx - r, cy - r, r * 2, r * 2);
    else silhouette(ctx, p, cx, cy, r, update.gender);
    ctx.restore();

    ring(ctx, cx, cy, r + 3.4 * u, 0.25 * u, p.gold);
    ring(ctx, cx, cy, frameR, 1.1 * u, p.gold);

    if (update.kind === "death" && art.garland) {
        const gw = r * 2 * MEMORIAL.garlandScale;
        const gx = cx - gw / 2;
        const gy = cy - r;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r - 0.2 * u, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(art.garland, gx, gy, gw, gw);
        ctx.restore();

        // Outside the photo the strands fade in from behind the frame, not from a hard cut.
        const strands = document.createElement("canvas");
        strands.width = Math.round(gw);
        strands.height = Math.round(gw);
        const sctx = strands.getContext("2d")!;
        sctx.drawImage(art.garland, 0, 0, gw, gw);
        sctx.globalCompositeOperation = "destination-in";
        const fade = sctx.createLinearGradient(0, r * 0.55, 0, r * 1.05);
        fade.addColorStop(0, "rgba(0, 0, 0, 0)");
        fade.addColorStop(1, "rgba(0, 0, 0, 1)");
        sctx.fillStyle = fade;
        sctx.fillRect(0, 0, gw, gw);
        ctx.save();
        ctx.beginPath();
        ctx.rect(gx, gy, gw, gw);
        ctx.arc(cx, cy, r - 0.2 * u, 0, Math.PI * 2);
        ctx.clip("evenodd");
        ctx.drawImage(strands, gx, gy);
        ctx.restore();

        ring(ctx, cx, cy, frameR, 1.1 * u, p.gold, Math.PI, Math.PI * 2);
        ring(ctx, cx, cy, r + 3.4 * u, 0.25 * u, p.gold, Math.PI, Math.PI * 2);
    }
}

function memorial(ctx: Ctx, p: Palette, cx: number, cy: number, u: number, update: FamilyUpdate, art: Art, faces: Faces) {
    mandala(ctx, p, cx, cy, u);
    portrait(ctx, p, cx, cy, u, art, update);

    const size = MEMORIAL.ornament * u;
    const dTop = cy + (MEMORIAL.r + 2) * u;
    const glow = ctx.createRadialGradient(cx, dTop + size * 0.45, 0, cx, dTop + size * 0.45, size * 0.75);
    glow.addColorStop(0, `rgba(${p.glow}, ${update.kind === "death" ? 0.42 : 0.32})`);
    glow.addColorStop(1, `rgba(${p.glow}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(cx - size, dTop - size * 0.3, size * 2, size * 1.5);
    if (update.kind === "death") {
        if (art.diyo) ctx.drawImage(art.diyo, cx - size / 2, dTop, size, size);
    } else {
        for (const [d, o] of sparkles(-MEMORIAL.ornament / 2, MEMORIAL.r + 2, MEMORIAL.ornament)) fillPath(ctx, d, cx, cy, u, p.gold, o);
    }

    const dateBase = dTop + size * 0.78;
    const right = update.kind === "death" ? [LABELS.death, update.death] : [LABELS.naming, update.naming ?? ""];
    for (const [label, value, align, x] of [
        [LABELS.birth, update.birth, "right", cx - size / 2 - 3 * u],
        [right[0], right[1], "left", cx + size / 2 + 3 * u],
    ] as const) {
        ctx.textAlign = align;
        ctx.fillStyle = p.gold;
        ctx.font = font(600, 3.4 * u, faces.sans);
        ctx.fillText(label, x, dateBase - 6.2 * u);
        ctx.fillStyle = p.ink;
        ctx.font = font(600, 5.2 * u, faces.serif);
        ctx.fillText(value || "—", x, dateBase);
    }
}

/* ---------------------------------- page ----------------------------------- */

function setBody(ctx: Ctx, update: FamilyUpdate, width: number, room: number, mm: number, force: boolean, faces: Faces) {
    for (let size = BODY.max; ; size -= BODY.step) {
        const last = size - BODY.step < BODY.min - 1e-6;
        const px = size * mm;
        const fonts = {regular: font(400, px, faces.serif), bold: font(700, px, faces.serif)};
        const first = wrap(ctx, update.tribute, width, fonts);
        const second = wrap(ctx, update.closing, width, fonts);
        const lh = px * BODY.leading;
        const height = (first.lines.length + second.lines.length) * lh + px * 0.6 + SIGN_OFF * mm;
        if (height <= room || (last && force)) return {fonts, first, second, lh, size: px, height};
        if (last) return null;
    }
}

function footer(ctx: Ctx, p: Palette, cx: number, middle: number, mm: number, brand: FamilyBrand | null, logo: ImageBitmap | null, faces: Faces) {
    divider(ctx, p, cx, middle - 10.5 * mm, 26 * mm, mm);
    if (!brand) return;
    const labelFont = font(600, 4.4 * mm, faces.serif);
    const domainFont = font(400, 3 * mm, faces.sans);
    const gap = 1.8 * mm;
    ctx.font = labelFont;
    const lm = ctx.measureText(brand.label);
    ctx.font = domainFont;
    const dm = ctx.measureText(brand.domain);
    const labelH = lm.actualBoundingBoxAscent + lm.actualBoundingBoxDescent;
    const textH = labelH + gap + dm.actualBoundingBoxAscent + dm.actualBoundingBoxDescent;
    const top = middle - textH / 2;
    let x = cx;
    ctx.textAlign = "center";
    if (logo) {
        const box = 10 * mm;
        const space = 3 * mm;
        const start = cx - (box + space * 2 + Math.max(lm.width, dm.width)) / 2;
        const s = Math.min(box / logo.width, box / logo.height);
        ctx.drawImage(logo, start + (box - logo.width * s) / 2, middle - box / 2 + (box - logo.height * s) / 2, logo.width * s, logo.height * s);
        ctx.fillStyle = p.goldSoft;
        ctx.fillRect(start + box + space, middle - box * 0.4, 0.3 * mm, box * 0.8);
        x = start + box + space * 2;
        ctx.textAlign = "left";
    }
    ctx.fillStyle = p.ink;
    ctx.font = labelFont;
    ctx.fillText(brand.label, x, top + lm.actualBoundingBoxAscent);
    ctx.fillStyle = p.muted;
    ctx.font = domainFont;
    ctx.fillText(brand.domain, x, top + labelH + gap + dm.actualBoundingBoxAscent);
}

function paint(ctx: Ctx, W: number, H: number, update: FamilyUpdate, brand: FamilyBrand | null, art: Art, faces: Faces) {
    const p = PALETTE[update.kind];
    const mm = W / PAGE.w;
    const cx = W / 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = "alphabetic";
    ctx.imageSmoothingQuality = "high";
    frame(ctx, p, W, H, mm);

    // The footer is pinned; the message shrinks to its floor first, then the memorial steps down.
    const footerTop = H - 40 * mm;
    let u = mm;
    let cy = 0;
    let nameY = 0;
    let top = 0;
    let body: ReturnType<typeof setBody> = null;
    for (let i = 0; i < PORTRAIT_SCALES.length && !body; i++) {
        u = mm * PORTRAIT_SCALES[i];
        cy = 47 * mm + MEMORIAL.above * u;
        nameY = cy + 73 * u;
        top = nameY + 10 * u;
        body = setBody(ctx, update, 150 * mm, footerTop - top, mm, i === PORTRAIT_SCALES.length - 1, faces);
    }

    ctx.fillStyle = p.accent;
    fittedLine(ctx, update.heading, 700, 12.5 * mm, 9 * mm, 170 * mm, cx, 34 * mm, faces.serif);
    divider(ctx, p, cx, 40.5 * mm, 22 * mm, mm);
    memorial(ctx, p, cx, cy, u, update, art, faces);
    ctx.fillStyle = p.ink;
    fittedLine(ctx, update.name, 700, 11 * u, 11 * u * 0.65, 160 * mm, cx, nameY, faces.serif);

    if (body) {
        let y = top + Math.max(0, (footerTop - top - body.height) / 2);
        y += drawWrapped(ctx, body.first, cx, y, body.lh, body.fonts, {regular: p.ink, bold: p.accent}) + body.size * 0.6;
        y += drawWrapped(ctx, body.second, cx, y, body.lh, body.fonts, {regular: p.ink, bold: p.ink});
        ctx.textAlign = "center";
        y += 9 * mm;
        ctx.fillStyle = p.muted;
        ctx.font = font(400, 3.8 * mm, faces.sans);
        ctx.fillText(update.signOffLabel, cx, y);
        ctx.fillStyle = p.ink;
        ctx.font = font(600, 5 * mm, faces.serif);
        ctx.fillText(update.signOff, cx, y + 7 * mm);
    }
    footer(ctx, p, cx, H - 24 * mm, mm, brand, art.logo, faces);
}

/* -------------------------------- resources -------------------------------- */

async function bitmap(url: string | null) {
    if (!url) return null;
    try {
        const res = await fetch(url);
        if (!res.ok) return null;
        return await createImageBitmap(await res.blob());
    } catch {
        return null;
    }
}

async function loadFaces(faces: Faces) {
    if (!document.fonts) return;
    await Promise.all([
        ...[400, 600, 700].map((w) => document.fonts.load(`${w} 20px ${faces.serif}`, "क")),
        ...[400, 600].map((w) => document.fonts.load(`${w} 20px ${faces.sans}`, "क")),
    ]).catch(() => undefined);
}

/** One JPEG per card per visit: a second open reuses it. */
const cache = new Map<string, Promise<Blob>>();

export function renderCard(update: FamilyUpdate, brand: FamilyBrand | null, faces: Faces): Promise<Blob> {
    const hit = cache.get(update.id);
    if (hit) return hit;
    const job = (async () => {
        const [, photo, garland, diyo, logo] = await Promise.all([
            loadFaces(faces),
            bitmap(optimized(update.photoFull ?? update.photo, 828, 90)),
            update.kind === "death" ? bitmap(GARLAND) : null,
            update.kind === "death" ? bitmap(DIYO) : null,
            bitmap(optimized(brand?.icon, 128, 90)),
        ]);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round((PAGE.w / 25.4) * DPI);
        canvas.height = Math.round((PAGE.h / 25.4) * DPI);
        paint(canvas.getContext("2d")!, canvas.width, canvas.height, update, brand, {photo, garland, diyo, logo}, faces);
        return new Promise<Blob>((resolve, reject) =>
            canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/jpeg", JPEG_QUALITY),
        );
    })();
    cache.set(update.id, job);
    job.catch(() => cache.delete(update.id));
    return job;
}
