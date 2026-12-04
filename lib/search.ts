/**
 * Fold spelling variants that commonly differ in Nepali names so that e.g.
 * "प्रशाद" finds "प्रसाद" and "दामाेदर" (typed with ा+े) finds "दामोदर".
 */
export const normalize = (s: string) =>
    s
        .toLowerCase()
        .normalize("NFC")
        .replace(/ाे/g, "ो")
        .replace(/ाै/g, "ौ")
        .replace(/ी/g, "ि")
        .replace(/ू/g, "ु")
        .replace(/[शष]/g, "स")
        .replace(/[‌‍]/g, "")
        .replace(/\s+/g, " ")
        .trim();

/** Every word of the query appears somewhere in the haystack (already normalized). */
export const matchesAll = (haystack: string, query: string) => normalize(query).split(" ").every((w) => !w || haystack.includes(w));
