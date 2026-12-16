import "server-only";
import {cache} from "react";
import type {Locale} from "@/i18n/routing";
import {sanityFetch} from "@/sanity/lib/client";
import * as q from "@/sanity/lib/queries";
import type {CommitteeLevel, DocumentCategory, PostType, PTBlock} from "@/content/types";
import {formatDate} from "@/lib/dates";
import {
    type ApiAssignment,
    type ApiCommittee,
    type ApiDate,
    type ApiPerson,
    type ApiPersonWithRoles,
    type ApiPost,
    type ApiRoster,
    type ApiRun,
    type ApiUpdates,
    banshabaliAll,
    banshabaliGet,
    banshabaliPaged,
    type Status,
    type Text,
    tidyName,
} from "@/lib/banshabali";

/*
 * Single content API for the site.
 *
 * What lives where:
 *   • Banshabali API (lib/banshabali.ts): people (name, photo), committees,
 *     posts and who holds them, with tenure. Edited in Banshabali, never here.
 *   • Sanity (editable without a deploy): site settings (incl. which committee
 *     and posts feed which page), website extras per person (English name, bio,
 *     public contact), pages, news/notices/articles, publications, albums.
 *   • Code (messages/*.json + public/): UI labels, the home page hero and
 *     section copy, navigation, icons and decorative images.
 *
 * Every function resolves one language: English when it has been written in
 * the CMS, Nepali otherwise. Results are cached and refreshed by the Sanity
 * webhook (see sanity/lib/client.ts). If Sanity is unreachable the site
 * renders empty states instead of failing.
 */

// ─── Resolved (single-language) shapes used by the UI ──────────────────

export interface Img {
    url: string;
    alt?: string | null;
    width?: number | null;
    height?: number | null;
    /** Tiny base64 blur placeholder (posts only). The home hero derives its overlay tone from it (lib/colors.ts). */
    lqip?: string | null;
}

/** Portable Text whose images carry a resolved `url` and single-language alt. */
export type Body = (PTBlock | {_type: "image"; _key: string; url: string; alt?: string | null})[];

export interface Settings {
    title: string;
    description: string;
    email?: string | null;
    phones: string[];
    address?: string | null;
    mapUrl?: string | null;
    facebookUrl?: string | null;
    donationNote?: string | null;
    bank?: {bankName?: string | null; branch?: string | null; accountName?: string | null; accountNumber?: string | null} | null;
}

export interface Page {
    slug: string;
    title: string;
    excerpt?: string | null;
    signature?: string | null;
    mainImage?: Img | null;
    body: Body;
    bodyLocale: Locale;
}

export interface PostSummary {
    slug: string;
    postType: PostType;
    publishedAt: string;
    author?: string | null;
    title: string;
    excerpt?: string | null;
    mainImage?: Img | null;
    attachmentCount: number;
}

export interface Post extends PostSummary {
    seoDescription?: string | null;
    body: Body;
    bodyLocale: Locale;
    attachments: {title: string; url: string; mimeType?: string | null}[];
}

/** A person as the Banshabali API serves them; `slug` is their Banshabali id. */
export interface Person {
    slug: string;
    name: string;
    photo?: Img | null;
    isDeceased?: boolean;
}

/**
 * A tenure as Banshabali stores it: BS first, possibly only a year or month.
 * `start` / `end` are already formatted for the page's language.
 */
export interface Tenure {
    start?: string | null;
    end?: string | null;
}

/** One post a person holds or held (a Banshabali assignment). */
export interface Role {
    id: number;
    /** What to show: the post, or "पूर्व अध्यक्ष" / "Former President" once the tenure is over. */
    title: string;
    post: string;
    postSlug: string;
    /** Smaller = more senior (अध्यक्ष before सदस्य). */
    rank: number;
    isLeadership: boolean;
    /** Seats on one committee at one time; null = any number. A limited seat has a history of holders. */
    maxHolders: number | null;
    committee?: string | null;
    committeeSlug?: string | null;
    level?: CommitteeLevel | null;
    levelLabel?: string | null;
    status: Status;
    statusLabel: string;
    tenure?: Tenure | null;
    remarks?: string | null;
    /** Set when the tenure ended through a handover in Banshabali. */
    successor?: {slug: string; name: string} | null;
}

export interface PersonDetail extends Person {
    firstName: string;
    middleName?: string | null;
    lastName: string;
    gender: "M" | "F";
    /** Website extras from Sanity (personProfile), when an editor added them. */
    phone?: string | null;
    email?: string | null;
    bio?: string | null;
    profileUrl: string;
    isFounder: boolean;
    isLifetimeMember: boolean;
    roles: Role[];
}

/** A post in the catalogue (अध्यक्ष, सचिव …), with how many hold it today. */
export interface PostInfo {
    slug: string;
    title: string;
    isLeadership: boolean;
    /** Seats on one committee at one time; null = any number. */
    maxHolders: number | null;
    currentHolders: number;
}

export interface CommitteeSummary {
    slug: string;
    level: CommitteeLevel;
    levelLabel: string;
    title: string;
    area?: string | null;
    /** The committee's place in the address chain, for grouping by area. */
    province?: string | null;
    district?: string | null;
    description?: string | null;
    memberCount: number;
}

/** A seat on a committee: the role plus who sits in it. */
export interface CommitteeMember extends Role {
    /** Kept for existing callers (home page cards): same as `title`. */
    role: string;
    person: Person;
}

export interface Committee extends CommitteeSummary {
    members: CommitteeMember[];
}

export interface RosterGroup {
    level: CommitteeLevel;
    label: string;
    committees: Committee[];
}

/** Which tenures a committee list shows. */
export type RosterStatus = "current" | "past";

/** siteSettings.people: which Banshabali committee / posts feed which page. */
export interface PeopleSettings {
    featuredCommittee?: string | null;
    homeCount: number;
}

export interface Publication {
    slug: string;
    category: DocumentCategory;
    title: string;
    description?: string | null;
    edition?: string | null;
    publishedAt?: string | null;
    cover?: Img | null;
    fileUrl: string;
    mimeType?: string | null;
}

export interface BanshawaliVersion {
    id: string;
    title: string;
    description?: string | null;
    publishedAt: string;
    fileUrl: string;
    size?: number | null;
}

export interface AlbumSummary {
    slug: string;
    title: string;
    date?: string | null;
    cover?: Img | null;
    photoCount: number;
}

export interface Album extends AlbumSummary {
    description?: string | null;
    images: Img[];
}

// ─── Public API ────────────────────────────────────────────────────────

const EMPTY_SETTINGS: Settings = {title: "", description: "", phones: []};

export const getSettings = cache(async (locale: Locale): Promise<Settings> => {
    const s = await sanityFetch<Settings | null>({query: q.siteSettingsQuery, params: {locale}, tags: ["siteSettings"], fallback: null});
    return s ? {...s, phones: s.phones ?? []} : EMPTY_SETTINGS;
});

export const getPage = cache(async (slug: string, locale: Locale): Promise<Page | null> => {
    const p = await sanityFetch<Page | null>({query: q.pageQuery, params: {slug, locale}, tags: ["page"], fallback: null});
    return p ? {...p, body: p.body ?? []} : null;
});

export const getPosts = cache(async (locale: Locale, postType: PostType | null = null, limit = 100): Promise<PostSummary[]> =>
    sanityFetch<PostSummary[]>({query: q.postListQuery, params: {locale, postType, limit}, tags: ["post"], fallback: []}),
);

export const getPost = cache(async (postType: PostType, slug: string, locale: Locale): Promise<Post | null> => {
    const post = await sanityFetch<Post | null>({query: q.postQuery, params: {postType, slug, locale}, tags: ["post"], fallback: null});
    return post ? {...post, attachments: post.attachments ?? [], body: post.body ?? []} : null;
});

// ─── People & committees: Banshabali API + Sanity extras ────────────────

const DEFAULT_PEOPLE_SETTINGS: PeopleSettings = {homeCount: 5};

export const getPeopleSettings = cache(async (): Promise<PeopleSettings> => {
    const s = await sanityFetch<Partial<PeopleSettings> | null>({query: q.peopleSettingsQuery, tags: ["siteSettings"], fallback: null});
    return {
        featuredCommittee: s?.featuredCommittee || null,
        homeCount: s?.homeCount || DEFAULT_PEOPLE_SETTINGS.homeCount,
    };
});

interface ProfileExtras {
    personId: number;
    nameEn?: string | null;
    bio?: string | null;
    phone?: string | null;
    email?: string | null;
}

/** Website extras keyed by Banshabali person id (one small query, shared by every page). */
const getProfileExtras = cache(async (locale: Locale): Promise<Map<number, ProfileExtras>> => {
    const rows = await sanityFetch<ProfileExtras[]>({query: q.profileExtrasQuery, params: {locale}, tags: ["personProfile"], fallback: []});
    return new Map(rows.map((r) => [r.personId, r]));
});

const pick = (t: Text | null | undefined, locale: Locale) => (t ? t[locale] || t.ne : null);

/** Nepali: Banshabali's own Devanagari display. English: the AD date when known, else the BS value. */
function showDate(d: ApiDate | null, locale: Locale): string | null {
    if (!d) return null;
    if (locale === "ne") return d.display || d.bs;
    return d.ad ? formatDate(d.ad, "en") : d.bs ? `${d.bs} BS` : null;
}

const toTenure = (a: ApiAssignment, locale: Locale): Tenure | null => {
    const start = showDate(a.start, locale);
    const end = showDate(a.end, locale);
    return start || end ? {start, end} : null;
};

function toPerson(p: ApiPerson, extras: Map<number, ProfileExtras>, locale: Locale): Person {
    const name = tidyName(p.name);
    return {
        slug: String(p.id),
        name: (locale === "en" && extras.get(p.id)?.nameEn) || name,
        photo: p.photo ? {url: p.photo, alt: name} : null,
        isDeceased: p.is_deceased,
    };
}

function toRole(a: ApiAssignment, locale: Locale): Role {
    return {
        id: a.id,
        title: pick(a.title, locale) || pick(a.post.title, locale)!,
        post: pick(a.post.title, locale)!,
        postSlug: a.post.slug,
        rank: a.post.rank,
        isLeadership: a.post.is_leadership,
        maxHolders: a.post.max_holders,
        committee: a.committee ? [pick(a.committee.area, locale), pick(a.committee.title, locale)].filter(Boolean).join(" ") : null,
        committeeSlug: a.committee?.slug ?? null,
        level: a.committee?.level.value ?? null,
        levelLabel: a.committee ? pick(a.committee.level.label, locale) : null,
        status: a.status,
        statusLabel: pick(a.status_label, locale)!,
        tenure: toTenure(a, locale),
        remarks: a.remarks,
        successor: a.successor ? {slug: String(a.successor.person.id), name: tidyName(a.successor.person.name)} : null,
    };
}

function toSummary(c: ApiCommittee, locale: Locale): CommitteeSummary {
    return {
        slug: c.slug,
        level: c.level.value,
        levelLabel: pick(c.level.label, locale)!,
        title: pick(c.title, locale)!,
        area: pick(c.area, locale),
        province: pick(c.address?.province, locale),
        district: pick(c.address?.district, locale),
        description: c.description,
        memberCount: c.member_count ?? 0,
    };
}

function toMember(a: ApiAssignment, extras: Map<number, ProfileExtras>, locale: Locale): CommitteeMember {
    const role = toRole(a, locale);
    return {...role, role: role.title, person: toPerson(a.person!, extras, locale)};
}

/** A recent death or birth from the Banshabali, worded as the Banshabali words it (Nepali). */
export interface FamilyUpdate {
    id: string;
    kind: "death" | "birth";
    /** हार्दिक श्रद्धाञ्जली / शुभ जन्म: the card's heading, always Nepali like the message. */
    heading: string;
    /** The same, in the visitor's language, for labels. */
    title: string;
    name: string;
    gender: "M" | "F";
    /** Card size (thumbnail) and image size (original) photos; null when Banshabali has none. */
    photo: string | null;
    photoFull: string | null;
    birth: string;
    death: string;
    naming: string | null;
    /** Nepali: the BS date in words (२०८३ कात्तिक २४). English: the AD date. */
    date: string;
    dateTime: string | null;
    address: string | null;
    tribute: ApiRun[];
    closing: ApiRun[];
    signOffLabel: string;
    signOff: string;
    rite: {day: number; span: number} | null;
    url: string;
}

/** Who signs the cards: "डिजिटल काफ्ले वंशावली", its domain and icon. */
export interface FamilyBrand {
    label: string;
    domain: string;
    icon: string | null;
}

export interface FamilyFeedData {
    items: FamilyUpdate[];
    brand: FamilyBrand | null;
    feedUrl: string | null;
}

const plain = (runs: ApiRun[] | undefined) => (runs ?? []).map((r) => r.t).join("");

/**
 * The family feed: condolences and congratulations, newest first, with the
 * brand that signs them and the Banshabali's own feed page. Empty when
 * Banshabali is unreachable.
 */
export const getFamilyUpdates = cache(async (locale: Locale, days = 60, limit = 8): Promise<FamilyFeedData> => {
    const data = await banshabaliGet<ApiUpdates>("updates/", {days, limit});
    if (!data) return {items: [], brand: null, feedUrl: null};
    const items = data.results.map((u) => ({
        id: u.id,
        kind: u.kind,
        heading: u.title.ne,
        title: pick(u.title, locale)!,
        name: tidyName(u.person.name),
        gender: u.person.gender,
        photo: u.person.photo,
        photoFull: u.person.photo_full,
        birth: u.person.birth,
        death: u.person.death,
        naming: u.naming,
        date: showDate(u.date, locale) ?? "",
        dateTime: u.date?.ad ?? null,
        address: u.address,
        tribute: u.text.tribute ?? [],
        closing: u.text.closing ?? [],
        signOffLabel: plain(u.text.sign_off_label),
        signOff: plain(u.text.sign_off),
        rite: u.rite,
        url: u.url,
    }));
    const brand = {label: `डिजिटल ${data.brand.name ? `${data.brand.name} ` : ""}वंशावली`, domain: data.brand.domain, icon: data.brand.icon};
    return {items, brand, feedUrl: data.feed_url};
});

/** Today in Banshabali's calendar, for labels like "वर्तमान २०८३". */
export const getBanshabaliToday = cache(async (): Promise<{ad: string; bsYear: string} | null> => {
    const meta = await banshabaliGet<{today: {ad: string; bs: string}}>("meta/");
    return meta ? {ad: meta.today.ad, bsYear: meta.today.bs.slice(0, 4)} : null;
});

/**
 * Every committee with its members, grouped central → local, in the order
 * editors set by dragging in Banshabali (don't re-sort). Posts outside any
 * committee (life members, founders) have their own pages and are left out.
 */
export const getRoster = cache(async (locale: Locale, status: RosterStatus = "current"): Promise<RosterGroup[]> => {
    const [roster, extras] = await Promise.all([
        banshabaliGet<ApiRoster>("roster/", {status, level: "central,provincial,district,local"}),
        getProfileExtras(locale),
    ]);
    return (roster?.groups ?? [])
        .filter((g) => g.level.value !== "none")
        .map((g) => ({
            level: g.level.value as CommitteeLevel,
            label: pick(g.level.label, locale)!,
            committees: g.committees
                .filter((c) => c.committee)
                .map((c) => ({...toSummary(c.committee!, locale), members: c.members.filter((m) => m.person).map((m) => toMember(m, extras, locale))})),
        }));
});

/**
 * Lifetime members or founders: people ticked so in Banshabali (every
 * committee member is a lifetime member), whether or not they hold a post.
 */
export const getMembers = cache(async (locale: Locale, kind: "members" | "founders" = "members"): Promise<Person[]> => {
    const flag = kind === "founders" ? {founder: true} : {lifetime_member: true};
    const [people, extras] = await Promise.all([
        banshabaliAll<ApiPersonWithRoles>("people/", {...flag, status: "all", ordering: "name"}),
        getProfileExtras(locale),
    ]);
    const order = (p: ApiPersonWithRoles) => Math.min(...p.roles.map((r) => r.order), Number.MAX_SAFE_INTEGER);
    return people.sort((a, b) => order(a) - order(b)).map((p) => toPerson(p, extras, locale));
});

export const getPerson = cache(async (id: string, locale: Locale): Promise<PersonDetail | null> => {
    if (!/^\d+$/.test(id)) return null;
    const [p, extras] = await Promise.all([banshabaliGet<ApiPersonWithRoles>(`people/${id}/`), getProfileExtras(locale)]);
    if (!p) return null;
    const extra = extras.get(p.id);
    return {
        ...toPerson(p, extras, locale),
        firstName: p.first_name,
        middleName: p.middle_name || null,
        lastName: p.last_name,
        gender: p.gender,
        phone: extra?.phone,
        email: extra?.email,
        bio: extra?.bio,
        profileUrl: p.profile_url,
        isFounder: p.is_founder,
        isLifetimeMember: p.is_lifetime_member,
        roles: p.roles.map((r) => toRole(r, locale)),
    };
});

/**
 * Everyone who has held one seat (a post on a committee), newest first: the
 * current holder, then each predecessor by end date. Used for the "post history"
 * timeline on a person's page.
 */
export const getSeatHistory = cache(async (committeeSlug: string, postSlug: string, locale: Locale): Promise<CommitteeMember[]> => {
    const [rows, extras] = await Promise.all([
        banshabaliAll<ApiAssignment>("assignments/", {committee: committeeSlug, post: postSlug, status: "all"}),
        getProfileExtras(locale),
    ]);
    // The API puts open-ended tenures last when ordering by end date; the current holder belongs on top.
    return rows.filter((r) => r.person).sort(newestFirst).map((r) => toMember(r, extras, locale));
});

/** Newest first: upcoming, then current, then former by end date (open-ended tenures on top). */
const newestFirst = (a: ApiAssignment, b: ApiAssignment) => {
    const rank = {upcoming: 0, current: 1, past: 2} as const;
    return rank[a.status] - rank[b.status] || (b.ends_on ?? "9999").localeCompare(a.ends_on ?? "9999") || (b.starts_on ?? "").localeCompare(a.starts_on ?? "");
};

function toPostInfo(p: ApiPost & {current_holders?: number}, locale: Locale): PostInfo {
    return {
        slug: p.slug,
        title: pick(p.title, locale)!,
        isLeadership: p.is_leadership,
        maxHolders: p.max_holders,
        currentHolders: p.current_holders ?? 0,
    };
}

/** The post catalogue, most senior first, each with a few of its current holders (for /positions). */
export const getPostOverview = cache(async (locale: Locale): Promise<(PostInfo & {holders: Person[]})[]> => {
    const [posts, byPost, extras] = await Promise.all([
        banshabaliAll<ApiPost & {current_holders: number}>("posts/"),
        banshabaliGet<{groups: {post: ApiPost; people: ApiAssignment[]}[]}>("people/by-post/", {per_post: 6}),
        getProfileExtras(locale),
    ]);
    const holders = new Map((byPost?.groups ?? []).map((g) => [g.post.slug, g.people.filter((a) => a.person).map((a) => toPerson(a.person!, extras, locale))]));
    return posts.map((p) => ({...toPostInfo(p, locale), holders: holders.get(p.slug) ?? []}));
});

/**
 * One post and everyone who has ever held it, on any committee: grouped by
 * committee in Banshabali's order (central → local, then posts outside
 * committees), newest first within each. The page filters this list.
 */
export const getPostHolders = cache(async (slug: string, locale: Locale): Promise<{post: PostInfo; holders: CommitteeMember[]} | null> => {
    if (!/^[\w-]+$/.test(slug)) return null;
    const [page, extras] = await Promise.all([
        banshabaliPaged<ApiAssignment, {post: ApiPost}>(`posts/${slug}/people/`, {status: "all"}),
        getProfileExtras(locale),
    ]);
    if (!page) return null;
    const rows = page.results.filter((r) => r.person);
    const committeeOrder = new Map<string, number>();
    for (const r of rows) if (!committeeOrder.has(r.committee?.slug ?? "")) committeeOrder.set(r.committee?.slug ?? "", committeeOrder.size);
    const at = (r: ApiAssignment) => committeeOrder.get(r.committee?.slug ?? "")!;
    rows.sort((a, b) => at(a) - at(b) || newestFirst(a, b));
    const current = rows.filter((r) => r.status === "current").length;
    return {post: {...toPostInfo(page.post, locale), currentHolders: current}, holders: rows.map((r) => toMember(r, extras, locale))};
});

/** Committees with at least one current office bearer, central first. */
export const getCommittees = cache(async (locale: Locale): Promise<CommitteeSummary[]> =>
    (await banshabaliAll<ApiCommittee>("committees/", {has_members: true})).map((c) => toSummary(c, locale)),
);

/** One committee and its office bearers (current, or former with status "past"), in the dragged order. */
export const getCommittee = cache(async (slug: string, locale: Locale, status: RosterStatus = "current"): Promise<Committee | null> => {
    const [c, extras] = await Promise.all([
        banshabaliGet<ApiCommittee & {members: ApiAssignment[]}>(`committees/${encodeURIComponent(slug)}/`, {status}),
        getProfileExtras(locale),
    ]);
    if (!c) return null;
    return {...toSummary(c, locale), members: c.members.filter((m) => m.person).map((m) => toMember(m, extras, locale))};
});

/** The committee shown on the home page (Site settings → Committees & members). */
export const getFeaturedCommittee = cache(async (locale: Locale) => {
    const {featuredCommittee} = await getPeopleSettings();
    const slug = featuredCommittee || (await getCommittees(locale)).find((c) => c.level === "central")?.slug;
    return slug ? getCommittee(slug, locale) : null;
});

export const getPublications = cache(async (locale: Locale): Promise<Publication[]> =>
    sanityFetch<Publication[]>({query: q.publicationsQuery, params: {locale}, tags: ["publication"], fallback: []}),
);

/** Downloadable Banshawali editions, newest (the "latest") first. */
export const getBanshawaliVersions = cache(async (locale: Locale): Promise<BanshawaliVersion[]> =>
    sanityFetch<BanshawaliVersion[]>({query: q.banshawaliVersionsQuery, params: {locale}, tags: ["banshawaliVersion"], fallback: []}),
);

export const getAlbums = cache(async (locale: Locale): Promise<AlbumSummary[]> =>
    sanityFetch<AlbumSummary[]>({query: q.albumsQuery, params: {locale}, tags: ["album"], fallback: []}),
);

export const getAlbum = cache(async (slug: string, locale: Locale): Promise<Album | null> => {
    const a = await sanityFetch<Album | null>({query: q.albumQuery, params: {slug, locale}, tags: ["album"], fallback: null});
    return a ? {...a, images: a.images ?? []} : null;
});

type SlugEntry = {slug: string; _updatedAt?: string};

/** Every dynamic URL, for the sitemap and generateStaticParams. */
export const getAllSlugs = cache(async (): Promise<{posts: (SlugEntry & {postType: PostType})[]; committees: SlugEntry[]; people: SlugEntry[]; albums: SlugEntry[]}> => {
    const [cms, committees, people] = await Promise.all([
        sanityFetch<{posts: (SlugEntry & {postType: PostType})[]; albums: SlugEntry[]}>({query: q.slugsQuery, tags: ["post", "album"], fallback: {posts: [], albums: []}}),
        banshabaliAll<ApiCommittee>("committees/", {has_members: true}),
        banshabaliAll<ApiPerson>("people/", {status: "all"}),
    ]);
    return {...cms, committees: committees.map((c) => ({slug: c.slug})), people: people.map((p) => ({slug: String(p.id)}))};
});
