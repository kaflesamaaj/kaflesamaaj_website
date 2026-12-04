/*
 * Backdrop tone for text laid over a photo (the home hero), computed in the
 * browser from the image itself. Automatic: nothing for editors to enter.
 *
 * Fast by construction:
 *   • Source: the image's LQIP, a ~20×15 px base64 preview that already ships
 *     with the post, so there is no request at all. Without one, a 16 px
 *     thumbnail is requested from the Sanity CDN (a few hundred bytes).
 *   • Work: it is drawn into a 16×16 canvas → 256 pixels → one pass into a
 *     4096-bin histogram. Well under a millisecond.
 *   • Cache: one result per image URL for the life of the page.
 *
 * Smart choice:
 *   1. Pixels near the left and bottom edges weigh more: that is where the
 *      gradient and the text sit, so the tone must match *that* part.
 *   2. Bins are scored by weighted coverage, preferring calm (low-chroma)
 *      colours: a backdrop should recede, not glow. Near-white highlights are
 *      ignored, they never make good backdrops.
 *   3. The winner (the mean of its pixels, not the bin centre) is darkened in
 *      linear light, hue preserved, until white text on it reaches WCAG AAA
 *      (≥ 7:1). Already-dark tones are left as they are.
 */

/** Used until the tone is known, and when an image cannot be read: the brand's deep brown. */
export const FALLBACK_TONE = "#1a0f06";

/** White text needs (1.05) / (L + 0.05) ≥ 7 ⇒ L ≤ 0.1. Set far below (≈ 18:1): near-black carrying a tint of the photo's hue (scaling keeps the channel ratios, so the hue survives). */
const MAX_LUMINANCE = 0.007;
const SIZE = 16;

type RGB = [number, number, number];

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function toHex(rgb: RGB) {
    return `#${rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** Pick and tune a tone from RGBA pixels laid out as a `width`-wide image. Pure: exported for tests. */
export function toneFromPixels(data: Uint8ClampedArray, width: number): string {
    const height = data.length / 4 / width;
    const count = new Float32Array(4096);
    const sum = new Float32Array(4096 * 3);

    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
        if (data[i + 3] < 128) continue; // transparent
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 235 && g > 235 && b > 235) continue; // blown-out highlight
        const x = (p % width) / (width - 1); // 0 = left edge
        const y = Math.floor(p / width) / (height - 1); // 1 = bottom edge
        const w = 1 + 1.5 * (1 - x) + 1.5 * y;
        const bin = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        count[bin] += w;
        sum[bin * 3] += r * w;
        sum[bin * 3 + 1] += g * w;
        sum[bin * 3 + 2] += b * w;
    }

    let best = -1;
    let bestScore = 0;
    for (let bin = 0; bin < 4096; bin++) {
        if (!count[bin]) continue;
        const r = (bin >> 8) / 15, g = ((bin >> 4) & 15) / 15, b = (bin & 15) / 15;
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        const score = count[bin] * (1 - 0.3 * chroma) * (chroma < 0.08 ? 0.7 : 1); // calm, but not grey
        if (score > bestScore) {
            bestScore = score;
            best = bin;
        }
    }
    if (best < 0) return FALLBACK_TONE;

    const n = count[best] * 255;
    const linear = [sum[best * 3] / n, sum[best * 3 + 1] / n, sum[best * 3 + 2] / n].map(toLinear) as RGB;
    const l = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    const k = l > MAX_LUMINANCE ? MAX_LUMINANCE / l : 1;
    return toHex(linear.map((c) => toSrgb(c * k)) as RGB);
}

const cache = new Map<string, Promise<string>>();

/** A 16 px thumbnail from the Sanity image CDN (which sends CORS headers, so the canvas stays readable). */
const thumbnail = (url: string) => `${url}${url.includes("?") ? "&" : "?"}w=${SIZE}&h=${SIZE}&fit=crop&fm=png`;

/**
 * Tone for an image, computed once per URL. Prefers the inline LQIP (no
 * request); otherwise loads a tiny thumbnail. Resolves to FALLBACK_TONE if
 * the image cannot be read. Browser only.
 */
export function imageTone(url: string, lqip?: string | null): Promise<string> {
    const key = url;
    const hit = cache.get(key);
    if (hit) return hit;

    const job = new Promise<string>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.decoding = "async";
        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                canvas.width = SIZE;
                canvas.height = SIZE;
                const ctx = canvas.getContext("2d", {willReadFrequently: true});
                if (!ctx) return resolve(FALLBACK_TONE);
                ctx.drawImage(img, 0, 0, SIZE, SIZE);
                resolve(toneFromPixels(ctx.getImageData(0, 0, SIZE, SIZE).data, SIZE));
            } catch {
                resolve(FALLBACK_TONE); // tainted canvas or decode failure
            }
        };
        img.onerror = () => resolve(FALLBACK_TONE);
        img.src = lqip || thumbnail(url);
    });
    cache.set(key, job);
    return job;
}
