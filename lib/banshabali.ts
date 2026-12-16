import "server-only";

/*
 * Client for the Banshabali public API (apps/Position/public_api on the
 * Banshabali side). It is the source of truth for people (name, photo),
 * committees, posts and who holds them, and for the family feed (deaths and
 * births). Sanity only adds website extras on top (see personProfile and
 * siteSettings.people in sanity/schemaTypes).
 *
 *   BANSHABALI_API_URL  e.g. http://localhost:1020/api/public/v1 (dev),
 *                       https://kafle.banshabali.com/api/public/v1 (prod)
 *   BANSHABALI_CAST_ID  the cast this site belongs to (Kafle: 175). Every path
 *                       is /<cast id>/…, and the API only answers its own cast.
 *   BANSHABALI_API_KEY  the key issued for that cast (PUBLIC_API_KEYS on the
 *                       Banshabali side, as "<cast id>:<key>"). Always required;
 *                       it is sent from the server only, never the browser.
 *
 * Responses are cached for BANSHABALI_CACHE_SECONDS (default 300; nothing is
 * cached in development) under the "banshabali" tag. Any failure returns the
 * fallback, so the site renders empty states instead of erroring.
 */

export const BANSHABALI_API_URL = (process.env.BANSHABALI_API_URL || "").replace(/\/+$/, "");
const API_KEY = process.env.BANSHABALI_API_KEY || "";
/** Required: a positive integer, else the API is treated as not configured. */
export const BANSHABALI_CAST_ID = /^[1-9]\d*$/.test(process.env.BANSHABALI_CAST_ID ?? "") ? process.env.BANSHABALI_CAST_ID! : "";
/** Base of every request: the API root plus this site's cast. */
export const BANSHABALI_CAST_URL = BANSHABALI_API_URL && BANSHABALI_CAST_ID ? `${BANSHABALI_API_URL}/${BANSHABALI_CAST_ID}` : "";
const CACHE_SECONDS = process.env.NODE_ENV === "development" ? 0 : Number(process.env.BANSHABALI_CACHE_SECONDS) || 300;

export type Text = {ne: string; en: string};
export type Status = "current" | "upcoming" | "past";
export type Level = "central" | "provincial" | "district" | "local";

export interface ApiPerson {
    id: number;
    name: string;
    first_name: string;
    middle_name: string;
    last_name: string;
    gender: "M" | "F";
    is_deceased: boolean;
    /** Ticked in Banshabali; every committee member is a lifetime member. */
    is_founder: boolean;
    is_lifetime_member: boolean;
    photo: string | null;
    profile_url: string;
}

export interface ApiPost {
    id: number;
    slug: string;
    title: Text;
    rank: number;
    is_leadership: boolean;
    max_holders: number | null;
}

export interface ApiCommitteeRef {
    id: number;
    slug: string;
    title: Text;
    area: Text | null;
    level: {value: Level; label: Text};
    /** Where the committee sits, broadest first; null above its level. */
    address?: {province: Text | null; district: Text | null; municipality: Text | null};
}

export interface ApiCommittee extends ApiCommitteeRef {
    description: string | null;
    order: number;
    member_count?: number;
}

export interface ApiDate {
    bs: string | null;
    ad: string | null;
    display: string | null;
}

export interface ApiAssignment {
    id: number;
    /** The label to show: the post title, or "पूर्व …" / "Former …" once the tenure is over. */
    title: Text;
    post: ApiPost;
    committee: ApiCommitteeRef | null;
    start: ApiDate | null;
    end: ApiDate | null;
    starts_on: string | null;
    ends_on: string | null;
    status: Status;
    status_label: Text;
    is_current: boolean;
    remarks: string | null;
    order: number;
    /** Set only when the tenure was ended by a handover. */
    successor: {assignment_id: number; person: Pick<ApiPerson, "id" | "name" | "profile_url">} | null;
    person?: ApiPerson;
}

/** roster/: the whole committee page in one call, grouped by level ("none" = posts outside committees). */
export interface ApiRoster {
    status: Status;
    as_of: string;
    groups: {level: {value: Level | "none"; label: Text}; committees: {committee: ApiCommittee | null; members: ApiAssignment[]}[]}[];
}

export interface ApiPersonWithRoles extends ApiPerson {
    roles: ApiAssignment[];
}

export interface ApiPage<T> {
    count: number;
    pages: number;
    results: T[];
}

export const isBanshabaliConfigured = Boolean(BANSHABALI_CAST_URL && API_KEY);

type Params = Record<string, string | number | boolean | undefined | null>;

function url(path: string, params: Params = {}) {
    const u = new URL(`${BANSHABALI_CAST_URL}/${path.replace(/^\/+/, "")}`);
    for (const [k, v] of Object.entries(params)) if (v != null && v !== "") u.searchParams.set(k, String(v));
    return u;
}

/** One GET. `null` on 404, `fallback` on any other failure. */
export async function banshabaliGet<T>(path: string, params: Params = {}): Promise<T | null> {
    if (!isBanshabaliConfigured) return null;
    try {
        const res = await fetch(url(path, params), {
            headers: {Accept: "application/json", "X-Api-Key": API_KEY},
            next: {revalidate: CACHE_SECONDS, tags: ["banshabali"]},
            // A stalled API must not hang a page (or a build past its 60 s limit): fall back instead.
            signal: AbortSignal.timeout(10_000),
        });
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
        return (await res.json()) as T;
    } catch (error) {
        console.error(`[banshabali] GET ${path} failed`, error);
        return null;
    }
}

/**
 * Every page of a paged list endpoint (100 per request), as the first page's
 * envelope (e.g. posts/<slug>/people/ also carries `post`) with all results.
 * `null` on 404 or failure.
 */
export async function banshabaliPaged<T, E extends object = object>(path: string, params: Params = {}): Promise<(ApiPage<T> & E) | null> {
    const first = await banshabaliGet<ApiPage<T> & E>(path, {...params, page_size: 100});
    if (!first) return null;
    const rest = await Promise.all(
        Array.from({length: first.pages - 1}, (_, i) => banshabaliGet<ApiPage<T>>(path, {...params, page_size: 100, page: i + 2})),
    );
    return {...first, results: [first, ...rest].flatMap((p) => p?.results ?? [])};
}

/** Every page of a paged list endpoint (100 per request). */
export async function banshabaliAll<T>(path: string, params: Params = {}): Promise<T[]> {
    return (await banshabaliPaged<T>(path, params))?.results ?? [];
}

/** One run of the condolence / congratulation wording; `b` is bold (names). */
export interface ApiRun {
    t: string;
    b: boolean;
}

/** updates/: a recent death (condolence) or birth (congratulations). */
export interface ApiUpdate {
    id: string;
    kind: "death" | "birth";
    title: Text;
    /** `birth` / `death`: BS dates in words (२०१५ असार १२), '' when unknown. */
    person: ApiPerson & {photo_full: string | null; birth: string; death: string};
    date: ApiDate;
    /** Births only: the न्वारान day (the 11th), in BS words. */
    naming: string | null;
    age: string | null;
    /** District only: the public side of Banshabali's address privacy rule. */
    address: string | null;
    text: {tribute?: ApiRun[]; closing?: ApiRun[]; sign_off_label?: ApiRun[]; sign_off?: ApiRun[]};
    /** While the 13 days of mourning / 11 days to the naming are still running. */
    rite: {day: number; span: number} | null;
    /** The mourning or birth page in the Banshabali. */
    url: string;
}

/** updates/ envelope: the brand the cards are signed with, and the Banshabali's own feed page. */
export interface ApiUpdates {
    results: ApiUpdate[];
    feed_url: string;
    brand: {name: string; domain: string; icon: string | null};
}

/** Banshabali's full_name can carry a double space after a middle name. */
export const tidyName = (name: string) => name.replace(/\s+/g, " ").trim();
