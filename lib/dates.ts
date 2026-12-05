import NepaliDate from "nepali-date-converter";
import type {Locale} from "@/i18n/routing";

const NEPAL_TZ = "Asia/Kathmandu";

/** Calendar date in Nepal for an ISO timestamp (so a 00:00 NPT post never shows the previous day). */
function nepalCalendarDate(iso: string) {
    const parts = new Intl.DateTimeFormat("en-CA", {timeZone: NEPAL_TZ, year: "numeric", month: "2-digit", day: "2-digit"}).format(new Date(iso));
    const [y, m, d] = parts.split("-").map(Number);
    return new Date(y, m - 1, d);
}

/**
 * Human date for the site.
 *  ne → Bikram Sambat in Devanagari, e.g. "२०८३ जेठ २४"
 *  en → Gregorian, e.g. "7 June 2026"
 */
export function formatDate(iso: string | undefined | null, locale: Locale, style: "long" | "short" = "long"): string {
    if (!iso) return "";
    const local = nepalCalendarDate(iso);
    if (Number.isNaN(local.getTime())) return "";

    if (locale === "ne") {
        try {
            return new NepaliDate(local).format(style === "long" ? "YYYY MMMM DD" : "YYYY/MM/DD", "np");
        } catch {
            // outside the converter's supported range — fall through to Gregorian
        }
    }
    return new Intl.DateTimeFormat(locale === "ne" ? "ne-NP" : "en-GB", {
        timeZone: NEPAL_TZ,
        day: "numeric",
        month: style === "long" ? "long" : "short",
        year: "numeric",
    }).format(new Date(iso));
}

/** Year only: Bikram Sambat in Devanagari for ne (e.g. "२०८३"), Gregorian for en. */
export function formatYear(iso: string | undefined | null, locale: Locale): string {
    if (!iso) return "";
    const local = nepalCalendarDate(iso);
    if (Number.isNaN(local.getTime())) return "";
    if (locale === "ne") {
        try {
            return new NepaliDate(local).format("YYYY", "np");
        } catch {
            // outside the converter's supported range — fall through to Gregorian
        }
    }
    return new Intl.NumberFormat(locale === "ne" ? "ne-NP" : "en-GB", {useGrouping: false}).format(local.getFullYear());
}

/** Day + short month parts for compact date badges. */
export function dateParts(iso: string, locale: Locale): {day: string; month: string; year: string} {
    const local = nepalCalendarDate(iso);
    if (locale === "ne") {
        try {
            const nd = new NepaliDate(local);
            return {day: nd.format("DD", "np"), month: nd.format("MMMM", "np"), year: nd.format("YYYY", "np")};
        } catch {
            /* fall through */
        }
    }
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", {timeZone: NEPAL_TZ, ...o}).format(new Date(iso));
    return {day: f({day: "numeric"}), month: f({month: "short"}), year: f({year: "numeric"})};
}
